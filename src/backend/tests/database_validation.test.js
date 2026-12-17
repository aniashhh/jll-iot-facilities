import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { openDatabase } from "../src/db/connection.js";
import { PropertyRepository } from "../src/repositories/propertyRepository.js";
import { TelemetryRepository } from "../src/repositories/telemetryRepository.js";

const TEST_PASS = "BancoTeste@2026";

function createTempDbPath() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "g05-sqlite-val-"));
  return { dir, dbPath: path.join(dir, "iot_jll.sqlite") };
}

test("valida 100% do banco SQLite em disco: modo WAL, foreign_keys, busy_timeout, integridade, 14 tabelas e índices", () => {
  const { dir, dbPath } = createTempDbPath();
  try {
    const db = openDatabase(dbPath, { seed: true, seedDefaultPassword: TEST_PASS });
    const repo = new TelemetryRepository(db);
    const summary = repo.getDatabaseIntegritySummary();

    assert.equal(summary.journal_mode.toLowerCase(), "wal");
    assert.equal(summary.foreign_keys_enabled, true);
    assert.equal(summary.busy_timeout_ms, 5000);
    assert.equal(summary.integrity_check, "ok");
    assert.equal(summary.foreign_key_violations, 0);
    assert.equal(summary.healthy, true);

    assert.equal(Object.keys(summary.tables).length, 14);
    assert.equal(summary.tables.propriedades, 1);
    assert.equal(summary.tables.propriedade_perfis, 0);
    assert.equal(summary.tables.ativos, 1);
    assert.equal(summary.tables.dispositivos, 1);
    assert.equal(summary.tables.sensores, 10);
    assert.equal(summary.tables.regras_alerta, 6);
    assert.equal(summary.tables.usuarios, 4);
    assert.equal(summary.tables.sessoes, 0);

    // Confirma que nenhuma senha ficou em texto puro nem placeholder no seed (RNF16)
    const hashes = db.prepare("SELECT senha_hash FROM usuarios").all().map((r) => r.senha_hash);
    assert.equal(hashes.length, 4);
    for (const h of hashes) {
      assert.match(h, /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
    }

    const indexes = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND name LIKE 'idx_%'")
      .all()
      .map((row) => row.name);

    for (const expectedIndex of [
      "idx_leituras_dedup",
      "idx_leituras_serie_temporal",
      "idx_leituras_sensor_tempo",
      "idx_leituras_recebido",
      "idx_mensagens_rejeitadas_tempo",
      "idx_alertas_status_tempo",
      "idx_alertas_tecnico",
      "idx_comandos_device_tempo",
      "idx_eventos_tipo_tempo",
      "idx_sessoes_user",
    ]) {
      assert.ok(indexes.includes(expectedIndex), `Índice esperado ausente: ${expectedIndex}`);
    }

    db.close();
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("valida constraints diretas no nível SQL (FK, CHECK da RN12, faixa de intervalo RF030 e UNIQUE de deduplicação)", () => {
  const { dir, dbPath } = createTempDbPath();
  try {
    const db = openDatabase(dbPath, { seed: true, seedDefaultPassword: TEST_PASS });

    // 1. FK impede inserir sensor para dispositivo inexistente (RN01)
    assert.throws(() => {
      db.prepare(
        "INSERT INTO sensores (device_id, sensor_id, grandeza, unidade) VALUES ('NAO-EXISTE', 'S9', 'pressao', 'Pa')"
      ).run();
    }, /FOREIGN KEY/);

    // 2. CHECK impede gravar valor = 0 em leitura indisponível (RN12)
    const sensor = db
      .prepare("SELECT id FROM sensores WHERE device_id = 'ESP32-T26-G05' AND grandeza = 'tensao'")
      .get();
    assert.throws(() => {
      db.prepare(`
        INSERT INTO leituras (device_id, sensor_pk, sensor_id, grandeza, valor, unidade, timestamp_coleta, ts_confiavel, qualidade, origem, reenviada)
        VALUES ('ESP32-T26-G05', ?, 'S5', 'tensao', 0, 'V', '2026-11-25T12:00:00Z', 1, 'indisponivel', 'bancada_fisica', 0)
      `).run(sensor.id);
    }, /CHECK/);

    // 3. CHECK impede intervalo de publicação fora de 1..60 s (RF030)
    assert.throws(() => {
      db.prepare("UPDATE dispositivos SET intervalo_publicacao_s = 0 WHERE device_id = 'ESP32-T26-G05'").run();
    }, /CHECK/);
    assert.throws(() => {
      db.prepare("UPDATE dispositivos SET intervalo_publicacao_s = 61 WHERE device_id = 'ESP32-T26-G05'").run();
    }, /CHECK/);

    // 4. UNIQUE parcial bloqueia duplicação direta no mesmo timestamp (RF024)
    const insertStmt = db.prepare(`
      INSERT INTO leituras (device_id, sensor_pk, sensor_id, grandeza, valor, unidade, timestamp_coleta, ts_confiavel, qualidade, origem, reenviada)
      VALUES ('ESP32-T26-G05', ?, 'S5', 'tensao', 220.5, 'V', '2026-11-25T12:01:00Z', 1, 'valida', 'bancada_fisica', 0)
    `);
    insertStmt.run(sensor.id);
    assert.throws(() => insertStmt.run(sensor.id), /UNIQUE/);

    db.close();
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("valida durabilidade em disco após fechar/reabrir e leitura concorrente em modo WAL", () => {
  const { dir, dbPath } = createTempDbPath();
  try {
    // Sessão 1: grava leitura e fecha o arquivo
    const db1 = openDatabase(dbPath, { seed: true, seedDefaultPassword: TEST_PASS });
    const repo1 = new TelemetryRepository(db1);
    const res = repo1.ingestReading({
      device_id: "ESP32-T26-G05",
      sensor_id: "S1",
      grandeza: "temperatura",
      valor: 24.7,
      unidade: "°C",
      timestamp: "2026-11-25T13:00:00Z",
      ts_confiavel: true,
      qualidade: "valida",
      origem: "bancada_fisica",
      reenviada: false,
    });
    assert.equal(res.accepted, true);

    // Leitor concorrente em modo WAL enquanto db1 ainda está aberto
    const readerDb = new DatabaseSync(dbPath, { readOnly: true });
    const rowWhileOpen = readerDb
      .prepare("SELECT valor, unidade FROM leituras WHERE grandeza = 'temperatura'")
      .get();
    assert.equal(rowWhileOpen.valor, 24.7);
    assert.equal(rowWhileOpen.unidade, "°C");
    readerDb.close();
    db1.close();

    // Sessão 2: reabre do disco e confirma persistência intacta + integridade
    const db2 = openDatabase(dbPath, { seed: true, seedDefaultPassword: TEST_PASS });
    const repo2 = new TelemetryRepository(db2);
    const latest = repo2.getLatestReadingsByDevice("ESP32-T26-G05");
    assert.equal(latest.length, 1);
    assert.equal(latest[0].grandeza, "temperatura");
    assert.equal(latest[0].valor, 24.7);
    assert.equal(repo2.getDatabaseIntegritySummary().healthy, true);

    // Durabilidade do perfil/planta de andares entre reinícios do servidor (#227)
    const propRepo2 = new PropertyRepository(db2);
    const initial = propRepo2.getPropertyProfile(1);
    const edited = {
      ...initial.profile,
      propriedade: { ...initial.profile.propriedade, nome: "Bancada Persistida", ocupantes: 140 },
    };
    const saved = propRepo2.savePropertyProfile(1, edited, "beatriz.nogueira");
    assert.equal(saved.ok, true);
    db2.close();

    const db3 = openDatabase(dbPath, { seed: true, seedDefaultPassword: TEST_PASS });
    const propRepo3 = new PropertyRepository(db3);
    const persisted = propRepo3.getPropertyProfile(1);
    assert.equal(persisted.persisted, true);
    assert.equal(persisted.profile.propriedade.nome, "Bancada Persistida");
    assert.equal(persisted.profile.propriedade.ocupantes, 140);
    db3.close();
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
