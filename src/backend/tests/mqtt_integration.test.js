import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import tls from "node:tls";
import { openDatabase } from "../src/db/connection.js";
import { createAppServer } from "../src/server.js";
import {
  decodeRemainingLength,
  encodeMqttString,
  encodeRemainingLength,
  isConfiguredBrokerUrl,
  MqttClient,
} from "../src/services/mqttClient.js";

const TEST_PASS = "MqttTest@2026";
const TEST_INGEST_KEY = "ingest-key-mqtt-test";
const SILENT_LOGGER = { log() {}, warn() {}, error() {} };

/**
 * Mini broker MQTT 3.1.1 local (TCP ou TLS) em memória para validar 100% do protocolo
 * em nível de socket (CONNECT, auth, CONNACK, SUBSCRIBE/SUBACK, PUBLISH QoS 0/1, PUBACK, reconexão).
 */
async function startMockMqttBroker(options = {}) {
  const {
    expectedUser = "backend-g5",
    expectedPassword = "segredo-backend-rn19",
    tlsOptions = null,
  } = options;

  const connections = new Set();
  const receivedConnects = [];
  const receivedSubscribes = [];
  const receivedPublishes = [];

  function parseMqttString(buf, offset) {
    const len = buf.readUInt16BE(offset);
    return {
      value: buf.subarray(offset + 2, offset + 2 + len).toString("utf8"),
      nextOffset: offset + 2 + len,
    };
  }

  function handleSocket(socket) {
    connections.add(socket);
    let rx = Buffer.alloc(0);

    socket.on("close", () => connections.delete(socket));
    socket.on("error", () => {});

    socket.on("data", (chunk) => {
      rx = Buffer.concat([rx, chunk]);
      while (rx.length >= 2) {
        const lenInfo = decodeRemainingLength(rx, 1);
        if (!lenInfo) return;
        const headerLen = 1 + lenInfo.bytesUsed;
        const total = headerLen + lenInfo.value;
        if (rx.length < total) return;

        const firstByte = rx[0];
        const type = firstByte >> 4;
        const flags = firstByte & 0x0f;
        const body = rx.subarray(headerLen, total);
        rx = rx.subarray(total);

        if (type === 1) {
          // CONNECT
          const proto = parseMqttString(body, 0);
          const level = body[proto.nextOffset];
          const connectFlags = body[proto.nextOffset + 1];
          const keepAlive = body.readUInt16BE(proto.nextOffset + 2);
          let cursor = proto.nextOffset + 4;
          const clientId = parseMqttString(body, cursor);
          cursor = clientId.nextOffset;
          let username = "";
          let password = "";
          if (connectFlags & 0x80) {
            const u = parseMqttString(body, cursor);
            username = u.value;
            cursor = u.nextOffset;
          }
          if (connectFlags & 0x40) {
            const p = parseMqttString(body, cursor);
            password = p.value;
          }
          receivedConnects.push({ proto: proto.value, level, keepAlive, clientId: clientId.value, username, password });

          const authOk =
            (!expectedUser || username === expectedUser) &&
            (!expectedPassword || password === expectedPassword);
          socket.write(Buffer.from([0x20, 0x02, 0x00, authOk ? 0x00 : 0x04]));
          if (!authOk) socket.end();
        } else if (type === 8) {
          // SUBSCRIBE
          const packetId = body.readUInt16BE(0);
          const filter = parseMqttString(body, 2);
          const qos = body[filter.nextOffset];
          receivedSubscribes.push({ packetId, topicFilter: filter.value, qos });
          const suback = Buffer.from([0x90, 0x03, (packetId >> 8) & 0xff, packetId & 0xff, qos]);
          socket.write(suback);
        } else if (type === 3) {
          // PUBLISH do cliente (ex.: comando remoto para .../cmd)
          const qos = (flags >> 1) & 0x03;
          const retain = (flags & 0x01) === 1;
          const topic = parseMqttString(body, 0);
          let payloadOffset = topic.nextOffset;
          if (qos > 0) {
            const packetId = body.readUInt16BE(payloadOffset);
            payloadOffset += 2;
            socket.write(Buffer.from([0x40, 0x02, (packetId >> 8) & 0xff, packetId & 0xff]));
          }
          const payload = body.subarray(payloadOffset).toString("utf8");
          receivedPublishes.push({ topic: topic.value, payload, qos, retain });
        } else if (type === 12) {
          // PINGREQ -> PINGRESP
          socket.write(Buffer.from([0xd0, 0x00]));
        } else if (type === 14) {
          // DISCONNECT
          socket.end();
        }
      }
    });
  }

  const server = tlsOptions
    ? tls.createServer(tlsOptions, handleSocket)
    : net.createServer(handleSocket);

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  function publishToAll(topic, payload, { qos = 0, retain = false } = {}) {
    const flags = ((qos & 0x03) << 1) | (retain ? 0x01 : 0x00);
    const topicBuf = encodeMqttString(topic);
    const payloadBuf = Buffer.isBuffer(payload) ? payload : Buffer.from(String(payload), "utf8");
    const pidBuf = qos > 0 ? Buffer.from([0x00, 0x07]) : Buffer.alloc(0);
    const body = Buffer.concat([topicBuf, pidBuf, payloadBuf]);
    const pkt = Buffer.concat([
      Buffer.from([0x30 | flags]),
      encodeRemainingLength(body.length),
      body,
    ]);
    for (const sock of connections) {
      if (!sock.destroyed) sock.write(pkt);
    }
  }

  function dropAllClients() {
    for (const sock of connections) {
      sock.destroy();
    }
  }

  async function stop() {
    dropAllClients();
    await new Promise((resolve) => server.close(resolve));
  }

  return {
    port,
    brokerUrl: `${tlsOptions ? "mqtts" : "mqtt"}://127.0.0.1:${port}`,
    receivedConnects,
    receivedSubscribes,
    receivedPublishes,
    publishToAll,
    dropAllClients,
    stop,
  };
}

async function waitFor(predicate, timeoutMs = 3000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (predicate()) return;
    await new Promise((r) => setTimeout(r, 20));
  }
  throw new Error(`Timeout aguardando condição em ${timeoutMs} ms`);
}

test("codec MQTT 3.1.1 (Remaining Length) e validação de URL do broker funcionam corretamente", () => {
  for (const sample of [0, 127, 128, 384, 16383, 16384, 2097151]) {
    const encoded = encodeRemainingLength(sample);
    const packet = Buffer.concat([Buffer.from([0x30]), encoded]);
    const decoded = decodeRemainingLength(packet, 1);
    assert.equal(decoded.value, sample);
    assert.equal(decoded.bytesUsed, encoded.length);
  }

  assert.equal(isConfiguredBrokerUrl(""), false);
  assert.equal(isConfiguredBrokerUrl("mqtts://seu-deployment.emqxsl.com:8883"), false);
  assert.equal(isConfiguredBrokerUrl("http://127.0.0.1:8883"), false);
  assert.equal(isConfiguredBrokerUrl("mqtts://abc123.ala.us-east-1.emqxsl.com:8883"), true);
  assert.equal(isConfiguredBrokerUrl("mqtt://127.0.0.1:1883"), true);
});

test("integração completa MQTT <-> Backend <-> SQLite <-> SSE (telemetria BMP280/HW-072, LWT e comandos QoS 1 — #165)", async () => {
  const broker = await startMockMqttBroker();
  const db = openDatabase(":memory:", { seed: true, seedDefaultPassword: TEST_PASS });
  const app = createAppServer({
    db,
    autoConnectMqtt: true,
    startWatchdog: false,
    logger: SILENT_LOGGER,
    config: {
      port: 0,
      host: "127.0.0.1",
      corsOrigin: "*",
      sqlitePath: ":memory:",
      security: { sessionIdleTimeoutMin: 30, ingestApiKey: TEST_INGEST_KEY, seedDefaultPassword: TEST_PASS },
      rateLimit: { windowMs: 60_000, readMax: 500, writeMax: 500, authMax: 100 },
      sse: { maxClients: 50, heartbeatMs: 0 },
      mqtt: {
        brokerUrl: broker.brokerUrl,
        username: "backend-g5",
        password: "segredo-backend-rn19",
        topicFilter: "jll/#",
        keepAliveSec: 30,
        deviceMaxPerSec: 30,
      },
      watchdog: { intervalMs: 0 },
    },
  });

  await new Promise((resolve) => app.server.listen(0, "127.0.0.1", resolve));
  const { port } = app.server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const sseController = new AbortController();

  try {
    // 1. Aguarda conexão e assinatura ativa de jll/# no broker com credenciais dedicadas (RN19)
    await waitFor(() => app.mqttBridge.subscribed === true);
    assert.equal(broker.receivedConnects.length, 1);
    assert.equal(broker.receivedConnects[0].proto, "MQTT");
    assert.equal(broker.receivedConnects[0].level, 4);
    assert.equal(broker.receivedConnects[0].username, "backend-g5");
    assert.equal(broker.receivedConnects[0].password, "segredo-backend-rn19");
    assert.equal(broker.receivedSubscribes[0].topicFilter, "jll/#");
    assert.equal(broker.receivedSubscribes[0].qos, 1);

    // /health reporta MQTT conectado sem vazar usuário ou senha (RNF12)
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.status, 200);
    const healthBody = await healthRes.json();
    assert.equal(healthBody.mqtt.enabled, true);
    assert.equal(healthBody.mqtt.connected, true);
    assert.equal(healthBody.mqtt.subscribed, true);
    assert.equal(JSON.stringify(healthBody).includes("segredo-backend-rn19"), false);

    // Login de técnico e gestor + abre stream SSE autenticado
    const login = async (user_id) => {
      const r = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id, senha: TEST_PASS }),
      });
      return (await r.json()).access_token;
    };
    const managerToken = await login("beatriz.nogueira");
    const techToken = await login("hank.almeida");

    const sseRes = await fetch(`${baseUrl}/api/stream?token=${encodeURIComponent(managerToken)}`, {
      signal: sseController.signal,
    });
    const reader = sseRes.body.getReader();
    const decoder = new TextDecoder();
    assert.match(decoder.decode((await reader.read()).value), /event: connected/);

    // 2. Broker publica status "online" (LWT/presença — RF014)
    broker.publishToAll("jll/prop-01/ESP32-T26-G05/status", "online", { retain: true });
    const statusChunk = decoder.decode((await reader.read()).value);
    assert.match(statusChunk, /event: device_status/);
    assert.match(statusChunk, /"status":"online"/);

    // 3. Broker publica leituras reais no formato exato do firmware #164 (BMP280 °C + HW-072 pulsos/s + vazão crítica)
    const nowIso = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
    broker.publishToAll(
      "jll/prop-01/ESP32-T26-G05/temperatura",
      JSON.stringify({
        device_id: "ESP32-T26-G05",
        sensor_id: "S1",
        grandeza: "temperatura",
        valor: 27.6,
        unidade: "°C",
        timestamp: nowIso,
        ts_confiavel: true,
        qualidade: "valida",
        origem: "bancada_fisica",
        reenviada: false,
      })
    );
    broker.publishToAll(
      "jll/prop-01/ESP32-T26-G05/vibracao",
      JSON.stringify({
        device_id: "ESP32-T26-G05",
        sensor_id: "S4",
        grandeza: "vibracao",
        valor: 3.2,
        unidade: "pulsos/s",
        timestamp: nowIso,
        ts_confiavel: true,
        qualidade: "valida",
        origem: "bancada_fisica",
        reenviada: false,
      })
    );
    broker.publishToAll(
      "jll/prop-01/ESP32-T26-G05/vazao",
      JSON.stringify({
        device_id: "ESP32-T26-G05",
        sensor_id: "S3",
        grandeza: "vazao",
        valor: 22.5,
        unidade: "L/min",
        timestamp: nowIso,
        ts_confiavel: true,
        qualidade: "valida",
        origem: "bancada_fisica",
        reenviada: false,
      })
    );

    await waitFor(() => app.telemetryRepository.getLatestReadingsByDevice("ESP32-T26-G05").length === 3);
    const latest = app.telemetryRepository.getLatestReadingsByDevice("ESP32-T26-G05");
    assert.equal(latest.find((r) => r.grandeza === "temperatura").valor, 27.6);
    assert.equal(latest.find((r) => r.grandeza === "vibracao").valor, 3.2);
    assert.equal(latest.find((r) => r.grandeza === "vibracao").unidade, "pulsos/s");

    // 4. Comando remoto via endpoint chega em jll/prop-01/ESP32-T26-G05/cmd com QoS 1 (RF030)
    const cmdRes = await fetch(`${baseUrl}/api/devices/ESP32-T26-G05/commands`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${managerToken}` },
      body: JSON.stringify({ comando: "intervalo_publicacao", valor: 15 }),
    });
    assert.equal(cmdRes.status, 201);
    const cmdBody = await cmdRes.json();
    assert.equal(cmdBody.command.status, "publicado");
    assert.equal(broker.receivedPublishes.length, 1);
    assert.equal(broker.receivedPublishes[0].topic, "jll/prop-01/ESP32-T26-G05/cmd");
    assert.equal(broker.receivedPublishes[0].qos, 1);
    assert.deepEqual(JSON.parse(broker.receivedPublishes[0].payload), {
      comando: "intervalo_publicacao",
      valor: 15,
    });

    // 5. Ciência de alerta via POST /api/alerts/:id/ack também despacha ciencia_alerta ao ESP32 (RF031/RN16)
    const activeAlerts = app.alertRepository.listAlerts({ status: "ativo" });
    assert.equal(activeAlerts.length, 1);
    const ackRes = await fetch(`${baseUrl}/api/alerts/${activeAlerts[0].id}/ack`, {
      method: "POST",
      headers: { Authorization: `Bearer ${techToken}` },
    });
    assert.equal(ackRes.status, 200);
    const ackBody = await ackRes.json();
    assert.equal(ackBody.command_dispatched, true);
    assert.equal(broker.receivedPublishes.length, 2);
    assert.equal(broker.receivedPublishes[1].topic, "jll/prop-01/ESP32-T26-G05/cmd");
    assert.deepEqual(JSON.parse(broker.receivedPublishes[1].payload), {
      comando: "ciencia_alerta",
      user_id: "hank.almeida",
    });

    // 6. Last Will "offline" refletido imediatamente no banco (RF014/RN11)
    broker.publishToAll("jll/prop-01/ESP32-T26-G05/status", "offline", { retain: true });
    await waitFor(() => app.telemetryRepository.getDeviceById("ESP32-T26-G05").status_comunicacao === "offline");
  } finally {
    sseController.abort();
    await app.shutdown();
    db.close();
    await broker.stop();
  }
});

test("MQTT audita payloads malformados/divergentes, aplica anti-flood por dispositivo e reconecta automaticamente após queda", async () => {
  const broker = await startMockMqttBroker();
  const db = openDatabase(":memory:", { seed: true, seedDefaultPassword: TEST_PASS });
  const client = new MqttClient({
    brokerUrl: broker.brokerUrl,
    username: "backend-g5",
    password: "segredo-backend-rn19",
    reconnectInitialMs: 40,
    reconnectMaxMs: 100,
    logger: SILENT_LOGGER,
  });

  const app = createAppServer({
    db,
    mqttClient: client,
    autoConnectMqtt: true,
    startWatchdog: false,
    logger: SILENT_LOGGER,
    config: {
      port: 0,
      host: "127.0.0.1",
      corsOrigin: "*",
      sqlitePath: ":memory:",
      security: { sessionIdleTimeoutMin: 30, ingestApiKey: TEST_INGEST_KEY, seedDefaultPassword: TEST_PASS },
      rateLimit: { windowMs: 60_000, readMax: 500, writeMax: 500, authMax: 100 },
      sse: { maxClients: 50, heartbeatMs: 0 },
      mqtt: { brokerUrl: broker.brokerUrl, topicFilter: "jll/#", deviceMaxPerSec: 3 },
      watchdog: { intervalMs: 0 },
    },
  });

  try {
    await waitFor(() => app.mqttBridge.subscribed === true);

    // 1. JSON inválido + divergência tópico/payload são auditados em mensagens_rejeitadas (RF008)
    const rBadJson = app.mqttBridge.handleMessage("jll/prop-01/ESP32-T26-G05/temperatura", "{invalido");
    assert.equal(rBadJson.kind, "invalid_json");

    const rMismatch = app.mqttBridge.handleMessage(
      "jll/prop-01/ESP32-T26-G05/temperatura",
      JSON.stringify({ device_id: "ESP32-T26-G05", grandeza: "vazao" })
    );
    assert.equal(rMismatch.kind, "topic_payload_mismatch");

    const rIgnoredCmd = app.mqttBridge.handleMessage(
      "jll/prop-01/ESP32-T26-G05/cmd",
      JSON.stringify({ comando: "intervalo_publicacao", valor: 5 })
    );
    assert.equal(rIgnoredCmd.kind, "ignored_cmd");

    assert.equal(app.telemetryRepository.listRejectedMessages(10).length, 2);

    // 2. Anti-flood por device_id (limite = 3/s neste teste; já foram 2 acima, a 3ª passa e a 4ª é limitada)
    const r3 = app.mqttBridge.handleMessage(
      "jll/prop-01/ESP32-T26-G05/temperatura",
      JSON.stringify({
        device_id: "ESP32-T26-G05",
        sensor_id: "S1",
        grandeza: "temperatura",
        valor: 24.0,
        unidade: "°C",
        timestamp: "2026-12-01T12:00:00Z",
        ts_confiavel: true,
        qualidade: "valida",
        origem: "bancada_fisica",
      })
    );
    assert.equal(r3.handled, true);

    const r4 = app.mqttBridge.handleMessage(
      "jll/prop-01/ESP32-T26-G05/temperatura",
      JSON.stringify({
        device_id: "ESP32-T26-G05",
        sensor_id: "S1",
        grandeza: "temperatura",
        valor: 24.1,
        unidade: "°C",
        timestamp: "2026-12-01T12:00:01Z",
        ts_confiavel: true,
        qualidade: "valida",
        origem: "bancada_fisica",
      })
    );
    assert.equal(r4.kind, "throttled");
    assert.equal(app.mqttBridge.messagesThrottled, 1);

    // 3. Queda abrupta do broker dispara reconexão automática e re-assinatura de jll/#
    broker.dropAllClients();
    await waitFor(() => broker.receivedConnects.length >= 2 && app.mqttBridge.subscribed === true);
    assert.ok(broker.receivedSubscribes.length >= 2);
  } finally {
    await app.shutdown();
    db.close();
    await broker.stop();
  }
});

test("watchdog ativo detecta sem_comunicacao (> 3x intervalo), abre alerta único (RN11/RN15) e encerra ao voltar leitura", () => {
  let fakeNow = Date.parse("2026-12-01T14:00:00Z");
  const db = openDatabase(":memory:", { seed: true, seedDefaultPassword: TEST_PASS });
  const app = createAppServer({
    db,
    nowFn: () => fakeNow,
    autoConnectMqtt: false,
    startWatchdog: false,
    logger: SILENT_LOGGER,
    config: {
      port: 0,
      host: "127.0.0.1",
      corsOrigin: "*",
      sqlitePath: ":memory:",
      security: { sessionIdleTimeoutMin: 30, ingestApiKey: TEST_INGEST_KEY, seedDefaultPassword: TEST_PASS },
      rateLimit: { windowMs: 60_000, readMax: 500, writeMax: 500, authMax: 100 },
      sse: { maxClients: 50, heartbeatMs: 0 },
      mqtt: { brokerUrl: "" },
      watchdog: { intervalMs: 0 },
    },
  });

  try {
    // Leitura válida coloca dispositivo em 'online' em t = 0
    app.telemetryRepository.ingestReading({
      device_id: "ESP32-T26-G05",
      sensor_id: "S1",
      grandeza: "temperatura",
      valor: 25.0,
      unidade: "°C",
      timestamp: new Date(fakeNow).toISOString().replace(/\.\d{3}Z$/, "Z"),
      ts_confiavel: true,
      qualidade: "valida",
      origem: "bancada_fisica",
    });

    // +10 s (< 15 s = 3x 5 s): ainda online
    fakeNow += 10_000;
    assert.equal(app.watchdog.checkNow().transitioned.length, 0);

    // +20 s (> 15 s): transita para sem_comunicacao e abre 1 alerta
    fakeNow += 10_000;
    const check1 = app.watchdog.checkNow();
    assert.deepEqual(check1.transitioned, ["ESP32-T26-G05"]);
    assert.equal(check1.alertsCreated.length, 1);
    assert.equal(app.telemetryRepository.getDeviceById("ESP32-T26-G05").status_comunicacao, "sem_comunicacao");

    // Nova verificação não duplica alerta (RN15)
    fakeNow += 10_000;
    const check2 = app.watchdog.checkNow();
    assert.equal(check2.alertsCreated.length, 0);

    // Ao encerrar via watchdog.closeOpenCommunicationAlert (chamado na próxima leitura válida), alerta fecha
    const closedId = app.watchdog.closeOpenCommunicationAlert("ESP32-T26-G05");
    assert.equal(closedId, check1.alertsCreated[0]);
    assert.equal(app.alertRepository.listAlerts({ status: "ativo" }).length, 0);
    assert.equal(app.alertRepository.listAlerts({ status: "encerrado" }).length, 1);
  } finally {
    app.watchdog.stop();
    app.realtimeHub.closeAll();
    db.close();
  }
});

test("cliente MQTT suporta transporte criptografado TLS 1.2+ (mqtts://) com validação estrita de CA (RNF15)", async (t) => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "g05-mqtt-tls-"));
  const keyPath = path.join(tmpDir, "broker.key");
  const certPath = path.join(tmpDir, "broker.crt");

  try {
    execFileSync("openssl", [
      "req",
      "-x509",
      "-newkey",
      "rsa:2048",
      "-keyout",
      keyPath,
      "-out",
      certPath,
      "-days",
      "1",
      "-nodes",
      "-subj",
      "/CN=127.0.0.1",
      "-addext",
      "subjectAltName=IP:127.0.0.1,DNS:localhost",
    ], { stdio: "ignore" });
  } catch {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    t.skip("openssl não disponível no ambiente para gerar certificado temporário de teste TLS.");
    return;
  }

  const key = fs.readFileSync(keyPath);
  const cert = fs.readFileSync(certPath);
  const broker = await startMockMqttBroker({ tlsOptions: { key, cert } });

  const client = new MqttClient({
    brokerUrl: broker.brokerUrl, // mqtts://127.0.0.1:<port>
    username: "backend-g5",
    password: "segredo-backend-rn19",
    caCertPath: certPath,
    rejectUnauthorized: true,
    logger: SILENT_LOGGER,
  });

  try {
    await new Promise((resolve, reject) => {
      client.once("connect", resolve);
      client.once("error", reject);
      client.connect();
    });
    assert.equal(client.connected, true);
    assert.equal(client.getStats().protocol, "mqtts");
    const subOk = await client.subscribe("jll/#", 1);
    assert.equal(subOk, true);
    const pubOk = await client.publish(
      "jll/prop-01/ESP32-T26-G05/cmd",
      JSON.stringify({ comando: "intervalo_publicacao", valor: 10 }),
      { qos: 1 }
    );
    assert.equal(pubOk, true);
    assert.equal(broker.receivedPublishes.length, 1);
  } finally {
    client.disconnect();
    await broker.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
