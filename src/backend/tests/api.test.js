import test from "node:test";
import assert from "node:assert/strict";
import { openDatabase } from "../src/db/connection.js";
import { createAppServer } from "../src/server.js";

const TEST_SEED_PASSWORD = "TestPassword@2026";
const TEST_INGEST_KEY = "ingest-secret-test-key";

async function startTestServer(options = {}) {
  const db = openDatabase(":memory:", {
    seed: true,
    seedDefaultPassword: TEST_SEED_PASSWORD,
  });
  const dispatchedCommands = [];

  const app = createAppServer({
    db,
    config: {
      port: 0,
      host: "127.0.0.1",
      corsOrigin: "*",
      sqlitePath: ":memory:",
      security: {
        sessionIdleTimeoutMin: 30,
        ingestApiKey: TEST_INGEST_KEY,
        seedDefaultPassword: TEST_SEED_PASSWORD,
      },
      rateLimit: {
        windowMs: 60_000,
        readMax: 500,
        writeMax: 500,
        authMax: 100,
      },
      sse: {
        maxClients: 50,
        heartbeatMs: 0,
      },
      mqtt: { brokerUrl: "", username: "", password: "", topicFilter: "jll/#" },
    },
    commandDispatcher: options.withDispatcher
      ? async (deviceId, mqttPayload) => {
          dispatchedCommands.push({ deviceId, mqttPayload });
          return true;
        }
      : null,
  });

  await new Promise((resolve) => app.server.listen(0, "127.0.0.1", resolve));
  const { port } = app.server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  async function loginAs(userId, password = TEST_SEED_PASSWORD) {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId, senha: password }),
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    return body.access_token;
  }

  async function stop() {
    app.realtimeHub.closeAll();
    await new Promise((resolve) => app.server.close(resolve));
    db.close();
  }

  return { baseUrl, app, dispatchedCommands, loginAs, stop };
}

test("GET /api/db/status, /api/devices e /api/devices/:id retornam metadados, sensores e 404 para inexistente", async () => {
  const { baseUrl, loginAs, stop } = await startTestServer();
  try {
    const adminToken = await loginAs("admin.g05");
    const authHeaders = { Authorization: `Bearer ${adminToken}` };

    const dbRes = await fetch(`${baseUrl}/api/db/status`, { headers: authHeaders });
    assert.equal(dbRes.status, 200);
    const dbBody = await dbRes.json();
    assert.equal(dbBody.healthy, true);
    assert.equal(dbBody.tables.sensores, 10);

    const listRes = await fetch(`${baseUrl}/api/devices`, { headers: authHeaders });
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.equal(listBody.count, 1);
    assert.equal(listBody.devices[0].device_id, "ESP32-T26-G05");

    const detailRes = await fetch(`${baseUrl}/api/devices/ESP32-T26-G05`, { headers: authHeaders });
    assert.equal(detailRes.status, 200);
    const detailBody = await detailRes.json();
    assert.equal(detailBody.device.sensores.length, 10);

    const notFound = await fetch(`${baseUrl}/api/devices/ESP32-INEXISTENTE`, { headers: authHeaders });
    assert.equal(notFound.status, 404);
  } finally {
    await stop();
  }
});

test("POST /api/telemetry + GET /latest + GET /readings com filtros (RF008, RF009, RF014, RF015, RN02, RN12)", async () => {
  const { baseUrl, loginAs, stop } = await startTestServer();
  try {
    const adminToken = await loginAs("admin.g05");
    const authHeaders = { Authorization: `Bearer ${adminToken}` };
    const ingestHeaders = { "Content-Type": "application/json", "X-Ingest-Key": TEST_INGEST_KEY };

    const samples = [
      {
        device_id: "ESP32-T26-G05",
        sensor_id: "S1",
        grandeza: "temperatura",
        valor: 23.5,
        unidade: "°C",
        timestamp: "2026-11-25T10:00:00Z",
        ts_confiavel: true,
        qualidade: "valida",
        origem: "bancada_fisica",
      },
      {
        device_id: "ESP32-T26-G05",
        sensor_id: "S1",
        grandeza: "temperatura",
        valor: 24.1,
        unidade: "°C",
        timestamp: "2026-11-25T10:05:00Z",
        ts_confiavel: true,
        qualidade: "valida",
        origem: "bancada_fisica",
      },
      {
        device_id: "ESP32-T26-G05",
        sensor_id: "S1",
        grandeza: "temperatura",
        valor: 25.0,
        unidade: "°C",
        timestamp: null,
        ts_confiavel: false,
        qualidade: "valida",
        origem: "bancada_fisica",
      },
      {
        device_id: "ESP32-T26-G05",
        sensor_id: "S4",
        grandeza: "vibracao",
        valor: null,
        unidade: "pulsos/s",
        timestamp: "2026-11-25T10:05:00Z",
        ts_confiavel: true,
        qualidade: "indisponivel",
        origem: "bancada_fisica",
      },
    ];

    for (const sample of samples) {
      const res = await fetch(`${baseUrl}/api/telemetry`, {
        method: "POST",
        headers: ingestHeaders,
        body: JSON.stringify(sample),
      });
      assert.equal(res.status, 201);
    }

    const dupRes = await fetch(`${baseUrl}/api/telemetry`, {
      method: "POST",
      headers: ingestHeaders,
      body: JSON.stringify(samples[0]),
    });
    assert.equal(dupRes.status, 200);
    assert.equal((await dupRes.json()).duplicate, true);

    const badRes = await fetch(`${baseUrl}/api/telemetry`, {
      method: "POST",
      headers: ingestHeaders,
      body: JSON.stringify({ device_id: "ESP32-T26-G05", grandeza: "temperatura" }),
    });
    assert.equal(badRes.status, 422);

    const rejRes = await fetch(`${baseUrl}/api/rejected-messages`, { headers: authHeaders });
    assert.equal(rejRes.status, 200);
    assert.equal((await rejRes.json()).count, 1);

    const latestRes = await fetch(`${baseUrl}/api/devices/ESP32-T26-G05/latest`, { headers: authHeaders });
    assert.equal(latestRes.status, 200);
    assert.equal((await latestRes.json()).readings.length, 2);

    const histRes = await fetch(
      `${baseUrl}/api/devices/ESP32-T26-G05/readings?grandeza=temperatura&from=2026-11-25T09:59:00Z&to=2026-11-25T10:10:00Z`,
      { headers: authHeaders }
    );
    assert.equal(histRes.status, 200);
    const histBody = await histRes.json();
    assert.equal(histBody.count, 2);
    assert.deepEqual(
      histBody.readings.map((r) => r.valor),
      [23.5, 24.1]
    );

    const badQuery = await fetch(`${baseUrl}/api/devices/ESP32-T26-G05/readings?limit=99999`, {
      headers: authHeaders,
    });
    assert.equal(badQuery.status, 400);
  } finally {
    await stop();
  }
});

test("motor de regras ignora vazão normal (3..18 L/min), abre atenção em vazamento lento (0,2..3 L/min após 3 leituras), crítico acima de 18 L/min na 1ª e encerra após 3 normais", async () => {
  const { baseUrl, loginAs, stop } = await startTestServer();
  try {
    const techToken = await loginAs("hank.almeida");
    const ingestHeaders = { "Content-Type": "application/json", "X-Ingest-Key": TEST_INGEST_KEY };

    async function postFlow(val, ts) {
      const res = await fetch(`${baseUrl}/api/telemetry`, {
        method: "POST",
        headers: ingestHeaders,
        body: JSON.stringify({
          device_id: "ESP32-T26-G05",
          sensor_id: "S3",
          grandeza: "vazao",
          valor: val,
          unidade: "L/min",
          timestamp: ts,
          ts_confiavel: true,
          qualidade: "valida",
          origem: "bancada_fisica",
        }),
      });
      return res.json();
    }

    // Faixa de uso normal (3,0 a 18,0 L/min — verde na placa física) NÃO deve disparar alerta
    const n1 = await postFlow(8.0, "2026-11-25T10:59:00Z");
    const n2 = await postFlow(12.5, "2026-11-25T10:59:05Z");
    const n3 = await postFlow(18.0, "2026-11-25T10:59:10Z");
    assert.equal(n1.alerts_triggered.length, 0);
    assert.equal(n2.alerts_triggered.length, 0);
    assert.equal(n3.alerts_triggered.length, 0);

    // Vazamento lento: 0,2 <= vazão < 3,0 L/min -> atenção após 3 leituras consecutivas
    const r1 = await postFlow(1.5, "2026-11-25T11:00:00Z");
    const r2 = await postFlow(1.6, "2026-11-25T11:00:05Z");
    assert.equal(r1.alerts_triggered.length, 0);
    assert.equal(r2.alerts_triggered.length, 0);

    const r3 = await postFlow(1.7, "2026-11-25T11:00:10Z");
    assert.equal(r3.alerts_triggered.length, 1);
    assert.equal(r3.alerts_triggered[0].severidade, "atencao");
    const attentionAlertId = r3.alerts_triggered[0].id;

    // 4ª leitura na faixa lenta não duplica alerta já aberto (RN15)
    const r4 = await postFlow(1.8, "2026-11-25T11:00:15Z");
    assert.equal(r4.alerts_triggered.length, 0);

    // Vazão crítica > 18,0 L/min dispara na 1ª leitura
    const r5 = await postFlow(21.0, "2026-11-25T11:00:20Z");
    assert.equal(r5.alerts_triggered.length, 1);
    assert.equal(r5.alerts_triggered[0].severidade, "critico");

    const ackRes = await fetch(`${baseUrl}/api/alerts/${attentionAlertId}/ack`, {
      method: "POST",
      headers: { Authorization: `Bearer ${techToken}` },
    });
    assert.equal(ackRes.status, 200);
    const ackBody = await ackRes.json();
    assert.equal(ackBody.user_id, "hank.almeida");

    // 3 leituras fora da violação encerram ambos os alertas:
    // - Regra 1 ('entre' 0,2..3,0): 21.0 + 0.0 + 0.0 (3 consecutivas fora de [0,2; 3,0)) encerra na 2ª leitura 0.0
    // - Regra 2 ('acima' 18,0): 0.0 + 0.0 + 0.0 encerra na 3ª leitura 0.0
    const r6 = await postFlow(0.0, "2026-11-25T11:00:25Z");
    const r7 = await postFlow(0.0, "2026-11-25T11:00:30Z");
    const r8 = await postFlow(0.0, "2026-11-25T11:00:35Z");
    const totalClosed = r6.alerts_closed.length + r7.alerts_closed.length + r8.alerts_closed.length;
    assert.equal(totalClosed, 2);

    const histAlerts = await (
      await fetch(`${baseUrl}/api/alerts?status=encerrado`, {
        headers: { Authorization: `Bearer ${techToken}` },
      })
    ).json();
    assert.equal(histAlerts.count, 2);
  } finally {
    await stop();
  }
});

test("POST/GET /api/devices/:id/commands e PATCH /status validam faixa (1..60 s), RBAC, persistem e disparam dispatcher", async () => {
  const { baseUrl, dispatchedCommands, loginAs, stop } = await startTestServer({ withDispatcher: true });
  try {
    const managerToken = await loginAs("beatriz.nogueira");
    const techToken = await loginAs("hank.almeida");

    const invalidCmd = await fetch(`${baseUrl}/api/devices/ESP32-T26-G05/commands`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${managerToken}` },
      body: JSON.stringify({ comando: "intervalo_publicacao", valor: 90 }),
    });
    assert.equal(invalidCmd.status, 422);

    const validCmd = await fetch(`${baseUrl}/api/devices/ESP32-T26-G05/commands`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${managerToken}` },
      body: JSON.stringify({ comando: "intervalo_publicacao", valor: 15 }),
    });
    assert.equal(validCmd.status, 201);
    const validBody = await validCmd.json();
    assert.equal(validBody.command.status, "publicado");
    assert.deepEqual(validBody.mqtt_payload, { comando: "intervalo_publicacao", valor: 15 });
    assert.equal(dispatchedCommands.length, 1);

    const devBody = await (
      await fetch(`${baseUrl}/api/devices/ESP32-T26-G05`, {
        headers: { Authorization: `Bearer ${managerToken}` },
      })
    ).json();
    assert.equal(devBody.device.intervalo_publicacao_s, 15);

    // Abre um alerta crítico para atribuir o chamado ao técnico hank.almeida antes de enviar ciência
    await fetch(`${baseUrl}/api/telemetry`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Ingest-Key": TEST_INGEST_KEY },
      body: JSON.stringify({
        device_id: "ESP32-T26-G05",
        sensor_id: "S3",
        grandeza: "vazao",
        valor: 22.0,
        unidade: "L/min",
        timestamp: "2026-11-25T12:00:00Z",
        ts_confiavel: true,
        qualidade: "valida",
        origem: "bancada_fisica",
      }),
    });

    const ackCmd = await fetch(`${baseUrl}/api/devices/ESP32-T26-G05/commands`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${techToken}` },
      body: JSON.stringify({ comando: "ciencia_alerta" }),
    });
    assert.equal(ackCmd.status, 201);

    const listCmds = await (
      await fetch(`${baseUrl}/api/devices/ESP32-T26-G05/commands`, {
        headers: { Authorization: `Bearer ${managerToken}` },
      })
    ).json();
    assert.equal(listCmds.count, 2);

    const patchRes = await fetch(`${baseUrl}/api/devices/ESP32-T26-G05/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "X-Ingest-Key": TEST_INGEST_KEY },
      body: JSON.stringify({ status: "offline" }),
    });
    assert.equal(patchRes.status, 200);
  } finally {
    await stop();
  }
});

test("GET /api/stream (SSE autenticado via ?token=) entrega eventos de telemetria em tempo real (RF014)", async () => {
  const { baseUrl, loginAs, stop } = await startTestServer();
  const controller = new AbortController();

  try {
    const techToken = await loginAs("hank.almeida");
    const streamRes = await fetch(`${baseUrl}/api/stream?token=${encodeURIComponent(techToken)}`, {
      signal: controller.signal,
    });
    assert.equal(streamRes.status, 200);
    assert.match(streamRes.headers.get("content-type"), /text\/event-stream/);

    const reader = streamRes.body.getReader();
    const decoder = new TextDecoder();

    const firstChunk = await reader.read();
    assert.match(decoder.decode(firstChunk.value), /event: connected/);

    const postPromise = fetch(`${baseUrl}/api/telemetry`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Ingest-Key": TEST_INGEST_KEY },
      body: JSON.stringify({
        device_id: "ESP32-T26-G05",
        sensor_id: "S4",
        grandeza: "vibracao",
        valor: 2.35,
        unidade: "pulsos/s",
        timestamp: "2026-11-25T14:00:00Z",
        ts_confiavel: true,
        qualidade: "valida",
        origem: "bancada_fisica",
      }),
    });

    const nextChunk = await reader.read();
    await postPromise;
    const nextText = decoder.decode(nextChunk.value);
    assert.match(nextText, /event: telemetry/);
    assert.match(nextText, /"grandeza":"vibracao"/);
  } finally {
    controller.abort();
    await stop();
  }
});
