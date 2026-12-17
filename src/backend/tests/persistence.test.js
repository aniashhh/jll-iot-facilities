import test from "node:test";
import assert from "node:assert/strict";
import { openDatabase } from "../src/db/connection.js";
import { AlertRepository } from "../src/repositories/alertRepository.js";
import { TelemetryRepository } from "../src/repositories/telemetryRepository.js";
import { createAppServer } from "../src/server.js";

const TEST_PASS = "Persistencia@2026";

test("aceita leituras válidas incluindo novos sensores da Sprint 4 (temperatura e vibração)", () => {
  const db = openDatabase(":memory:", { seed: true, seedDefaultPassword: TEST_PASS });
  const repo = new TelemetryRepository(db);

  const payloads = [
    {
      device_id: "ESP32-T26-G05",
      sensor_id: "S3",
      grandeza: "vazao",
      valor: 4.2,
      unidade: "L/min",
      timestamp: "2026-11-24T15:00:00Z",
      ts_confiavel: true,
      qualidade: "valida",
      origem: "bancada_fisica",
      reenviada: false,
    },
    {
      device_id: "ESP32-T26-G05",
      sensor_id: "S1",
      grandeza: "temperatura",
      valor: 26.4,
      unidade: "°C",
      timestamp: "2026-11-24T15:00:00Z",
      ts_confiavel: true,
      qualidade: "valida",
      origem: "bancada_fisica",
      reenviada: false,
    },
    {
      device_id: "ESP32-T26-G05",
      sensor_id: "S4",
      grandeza: "vibracao",
      valor: 1.85,
      unidade: "pulsos/s",
      timestamp: "2026-11-24T15:00:00Z",
      ts_confiavel: true,
      qualidade: "valida",
      origem: "bancada_fisica",
      reenviada: false,
    },
  ];

  for (const payload of payloads) {
    const res = repo.ingestReading(payload, `jll/prop-01/${payload.device_id}/${payload.grandeza}`);
    assert.equal(res.accepted, true);
    assert.equal(res.duplicate, false);
  }

  const latest = repo.getLatestReadingsByDevice("ESP32-T26-G05");
  assert.equal(latest.length, 3);
  assert.deepEqual(
    latest.map((r) => r.grandeza),
    ["temperatura", "vazao", "vibracao"]
  );
  db.close();
});

test("preserva valor null em leituras indisponíveis (RN12) e rejeita zero falso", () => {
  const db = openDatabase(":memory:", { seed: true, seedDefaultPassword: TEST_PASS });
  const repo = new TelemetryRepository(db);

  const okNull = repo.ingestReading({
    device_id: "ESP32-T26-G05",
    sensor_id: "S5",
    grandeza: "tensao",
    valor: null,
    unidade: "V",
    timestamp: "2026-11-24T15:05:00Z",
    ts_confiavel: true,
    qualidade: "indisponivel",
    origem: "bancada_fisica",
    reenviada: false,
  });
  assert.equal(okNull.accepted, true);

  const badZero = repo.ingestReading({
    device_id: "ESP32-T26-G05",
    sensor_id: "S5",
    grandeza: "tensao",
    valor: 0,
    unidade: "V",
    timestamp: "2026-11-24T15:05:05Z",
    ts_confiavel: true,
    qualidade: "indisponivel",
    origem: "bancada_fisica",
    reenviada: false,
  });
  assert.equal(badZero.accepted, false);
  assert.match(badZero.reason, /RN12/);

  const stored = repo.getLatestReadingsByDevice("ESP32-T26-G05");
  assert.equal(stored.length, 1);
  assert.equal(stored[0].valor, null);
  assert.equal(stored[0].qualidade, "indisponivel");
  db.close();
});

test("rejeita e audita mensagens malformadas e dispositivos não cadastrados (RF008, RN01, RN04)", () => {
  const db = openDatabase(":memory:", { seed: true, seedDefaultPassword: TEST_PASS });
  const repo = new TelemetryRepository(db);

  const malformed = repo.ingestReading("{json quebrado", "jll/prop-01/ESP32-T26-G05/vazao");
  assert.equal(malformed.accepted, false);

  const unknownDevice = repo.ingestReading({
    device_id: "ESP32-DESCONHECIDO",
    sensor_id: "S3",
    grandeza: "vazao",
    valor: 2.0,
    unidade: "L/min",
    timestamp: "2026-11-24T15:10:00Z",
    ts_confiavel: true,
    qualidade: "valida",
    origem: "bancada_fisica",
  });
  assert.equal(unknownDevice.accepted, false);
  assert.match(unknownDevice.reason, /RN01/);

  const rejectedCount = db.prepare("SELECT COUNT(*) AS total FROM mensagens_rejeitadas").get().total;
  const eventCount = db
    .prepare("SELECT COUNT(*) AS total FROM eventos_sistema WHERE tipo = 'mensagem_rejeitada'")
    .get().total;
  assert.equal(rejectedCount, 2);
  assert.equal(eventCount, 2);
  db.close();
});

test("descarta duplicatas de forma idempotente no reenvio (RF024, RN17) e atualiza status LWT", () => {
  const db = openDatabase(":memory:", { seed: true, seedDefaultPassword: TEST_PASS });
  const repo = new TelemetryRepository(db);

  const payload = {
    device_id: "ESP32-T26-G05",
    sensor_id: "S2",
    grandeza: "corrente",
    valor: 8.5,
    unidade: "A",
    timestamp: "2026-11-24T15:15:00Z",
    ts_confiavel: true,
    qualidade: "valida",
    origem: "bancada_fisica",
    reenviada: true,
  };

  const first = repo.ingestReading(payload);
  const second = repo.ingestReading(payload);
  assert.equal(first.accepted, true);
  assert.equal(first.duplicate, false);
  assert.equal(second.accepted, true);
  assert.equal(second.duplicate, true);

  const statusUpdate = repo.updateDeviceStatus("ESP32-T26-G05", "offline");
  assert.equal(statusUpdate.updated, true);

  const [device] = repo.listDevices();
  assert.equal(device.status_comunicacao, "offline");
  db.close();
});

test("gerencia ciclo de vida de alertas (ativo -> ciente -> encerrado) preservando histórico (RF020, RF031, RN15, RN16)", () => {
  const db = openDatabase(":memory:", { seed: true, seedDefaultPassword: TEST_PASS });
  const alertRepo = new AlertRepository(db);

  const { id } = alertRepo.createAlert({
    regraId: 2,
    propriedadeId: 1,
    ativoId: 1,
    deviceId: "ESP32-T26-G05",
    tipo: "limite",
    severidade: "critico",
    valorLido: 21.4,
    valorLimite: 18.0,
    mensagem: "Vazão acima do limite crítico (18 L/min).",
  });

  const ack = alertRepo.acknowledgeAlert(id, "hank.almeida");
  assert.equal(ack.updated, true);

  const cientes = alertRepo.listAlerts({ status: "ciente" });
  assert.equal(cientes.length, 1);
  assert.equal(cientes[0].ciente_por_user_id, "hank.almeida");
  assert.ok(cientes[0].ciente_em);

  const closed = alertRepo.closeAlert(id);
  assert.equal(closed.updated, true);

  const historico = alertRepo.listAlerts({ deviceId: "ESP32-T26-G05" });
  assert.equal(historico.length, 1);
  assert.equal(historico[0].status, "encerrado");
  assert.ok(historico[0].encerrado_em);
  db.close();
});

test("servidor HTTP responde /health com status do SQLite WAL e dispositivos cadastrados", async () => {
  const db = openDatabase(":memory:", { seed: true, seedDefaultPassword: TEST_PASS });
  const { server } = createAppServer({
    db,
    config: {
      port: 0,
      host: "127.0.0.1",
      corsOrigin: "*",
      sqlitePath: ":memory:",
      mqtt: { brokerUrl: "", username: "", password: "", topicFilter: "jll/#" },
    },
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  try {
    const res = await fetch(`http://127.0.0.1:${port}/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, "ok");
    assert.equal(body.dbEngine, "sqlite-wal");
    assert.equal(body.devicesRegistered, 1);
    assert.equal(body.activeAlerts, 0);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    db.close();
  }
});
