import { VALID_STATUSES, validateTelemetryPayload } from "../validators/telemetryValidator.js";

const STALE_INTERVAL_MULTIPLIER = 3; // RN11: mais de 3 intervalos sem contato -> sem_comunicacao

const EXPECTED_TABLES = [
  "propriedades",
  "propriedade_perfis",
  "ativos",
  "dispositivos",
  "sensores",
  "leituras",
  "mensagens_rejeitadas",
  "regras_alerta",
  "usuarios",
  "usuario_escopos",
  "sessoes",
  "alertas",
  "comandos_dispositivo",
  "eventos_sistema",
];

/**
 * Calcula a situação efetiva de comunicação do dispositivo segundo a RN11.
 *
 * @param {object} device Registro do dispositivo.
 * @param {number} [nowMs=Date.now()] Momento de referência em milissegundos.
 * @returns {object} Dispositivo enriquecido com situacao_efetiva e dados_recentes.
 */
function enrichDeviceCommunication(device, nowMs = Date.now()) {
  if (!device) {
    return null;
  }

  const thresholdMs = (device.intervalo_publicacao_s || 5) * STALE_INTERVAL_MULTIPLIER * 1000;
  const lastContactMs = device.ultimo_contato_em ? Date.parse(device.ultimo_contato_em) : Number.NaN;
  const hasRecentContact = !Number.isNaN(lastContactMs) && nowMs - lastContactMs <= thresholdMs;

  let situacaoEfetiva = device.status_comunicacao;
  if (device.status_comunicacao === "online" && !hasRecentContact) {
    situacaoEfetiva = "sem_comunicacao";
  }

  return {
    ...device,
    situacao_efetiva: situacaoEfetiva,
    dados_recentes: hasRecentContact,
  };
}

/**
 * Repositório de persistência e validação cadastral de telemetria IoT.
 * Implementa RF007, RF008, RF009, RF014, RF015, RF023, RN01, RN02, RN03, RN04, RN11, RN12 e RF024/RN17.
 */
export class TelemetryRepository {
  /**
   * @param {import('node:sqlite').DatabaseSync} db Conexão SQLite inicializada com schema.sql.
   */
  constructor(db) {
    this.db = db;

    this.stmtFindDevice = db.prepare(
      "SELECT device_id, propriedade_id, ativo_id, status_comunicacao, intervalo_publicacao_s FROM dispositivos WHERE device_id = ?"
    );
    this.stmtFindSensor = db.prepare(
      "SELECT id, sensor_id, grandeza, unidade, valor_min_valido, valor_max_valido FROM sensores WHERE device_id = ? AND sensor_id = ? AND grandeza = ? AND ativo = 1"
    );
    this.stmtInsertReading = db.prepare(`
      INSERT OR IGNORE INTO leituras (
        device_id, sensor_pk, sensor_id, grandeza, valor, unidade,
        timestamp_coleta, ts_confiavel, qualidade, origem, reenviada
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    this.stmtTouchDeviceValid = db.prepare(`
      UPDATE dispositivos
      SET status_comunicacao = 'online',
          ultimo_contato_em = strftime('%Y-%m-%dT%H:%M:%SZ', 'now'),
          ultima_leitura_valida_em = COALESCE(?, strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
      WHERE device_id = ?
    `);
    this.stmtTouchDeviceContact = db.prepare(`
      UPDATE dispositivos
      SET status_comunicacao = 'online',
          ultimo_contato_em = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
      WHERE device_id = ?
    `);
    this.stmtUpdateDeviceStatus = db.prepare(`
      UPDATE dispositivos
      SET status_comunicacao = ?,
          ultimo_contato_em = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
      WHERE device_id = ?
    `);
    this.stmtInsertRejected = db.prepare(`
      INSERT INTO mensagens_rejeitadas (topico, device_id_informado, payload_bruto, motivo_rejeicao)
      VALUES (?, ?, ?, ?)
    `);
    this.stmtInsertEvent = db.prepare(`
      INSERT INTO eventos_sistema (tipo, origem, referencia_id, detalhes_json)
      VALUES (?, ?, ?, ?)
    `);
  }

  /**
   * Registra uma mensagem rejeitada e gera evento auditável correspondente (RF008, RF023).
   *
   * @param {{ topic?: string | null, deviceId?: string | null, rawPayload: unknown, reason: string }} params
   * @returns {{ accepted: false, rejectedId: number, reason: string }}
   */
  recordRejectedMessage({ topic = null, deviceId = null, rawPayload, reason }) {
    const serialized = typeof rawPayload === "string" ? rawPayload : JSON.stringify(rawPayload ?? null);
    const result = this.stmtInsertRejected.run(topic, deviceId, serialized, reason);
    const rejectedId = Number(result.lastInsertRowid);

    this.stmtInsertEvent.run(
      "mensagem_rejeitada",
      topic || "ingestao",
      String(rejectedId),
      JSON.stringify({ device_id: deviceId, motivo: reason })
    );

    return { accepted: false, rejectedId, reason };
  }

  /**
   * Valida formato, vínculo cadastral (RN01) e persiste uma leitura sem alterar o valor recebido (RF009).
   * Leituras duplicadas (mesmo device_id, sensor_id, grandeza e timestamp_coleta) são ignoradas de forma idempotente.
   *
   * @param {unknown} rawPayload Payload recebido (objeto JSON ou string JSON).
   * @param {string | null} [topic] Tópico MQTT de origem, quando disponível.
   * @returns {{
   *   accepted: boolean,
   *   duplicate?: boolean,
   *   readingId?: number,
   *   reading?: object,
   *   rejectedId?: number,
   *   reason?: string
   * }}
   */
  ingestReading(rawPayload, topic = null) {
    let parsed = rawPayload;
    if (typeof rawPayload === "string") {
      try {
        parsed = JSON.parse(rawPayload);
      } catch {
        return this.recordRejectedMessage({
          topic,
          rawPayload,
          reason: "JSON malformado na ingestão (RN04).",
        });
      }
    }

    const validation = validateTelemetryPayload(parsed);
    if (!validation.ok) {
      const deviceId = parsed && typeof parsed === "object" && typeof parsed.device_id === "string"
        ? parsed.device_id
        : null;
      return this.recordRejectedMessage({
        topic,
        deviceId,
        rawPayload: parsed,
        reason: validation.reasons.join(" "),
      });
    }

    const { reading } = validation;

    // RN01: dispositivo e sensor devem estar cadastrados e vinculados.
    const device = this.stmtFindDevice.get(reading.device_id);
    if (!device) {
      return this.recordRejectedMessage({
        topic,
        deviceId: reading.device_id,
        rawPayload: parsed,
        reason: `Dispositivo '${reading.device_id}' não cadastrado (RN01).`,
      });
    }

    const sensor = this.stmtFindSensor.get(reading.device_id, reading.sensor_id, reading.grandeza);
    if (!sensor) {
      return this.recordRejectedMessage({
        topic,
        deviceId: reading.device_id,
        rawPayload: parsed,
        reason: `Sensor '${reading.sensor_id}' para grandeza '${reading.grandeza}' não cadastrado no dispositivo '${reading.device_id}' (RN01).`,
      });
    }

    // RN03: unidade deve corresponder ao cadastro do sensor para preservar comparabilidade.
    if (sensor.unidade !== reading.unidade) {
      return this.recordRejectedMessage({
        topic,
        deviceId: reading.device_id,
        rawPayload: parsed,
        reason: `Unidade incompatível para '${reading.grandeza}': recebido '${reading.unidade}', esperado '${sensor.unidade}' (RN03).`,
      });
    }

    const insertResult = this.stmtInsertReading.run(
      reading.device_id,
      sensor.id,
      reading.sensor_id,
      reading.grandeza,
      reading.valor,
      reading.unidade,
      reading.timestamp_coleta,
      reading.ts_confiavel,
      reading.qualidade,
      reading.origem,
      reading.reenviada
    );

    if (reading.qualidade === "valida") {
      this.stmtTouchDeviceValid.run(reading.timestamp_coleta, reading.device_id);
    } else {
      this.stmtTouchDeviceContact.run(reading.device_id);
    }

    if (insertResult.changes === 0) {
      return {
        accepted: true,
        duplicate: true,
        reading: {
          ...reading,
          sensor_pk: sensor.id,
          propriedade_id: device.propriedade_id,
          ativo_id: device.ativo_id,
        },
      };
    }

    return {
      accepted: true,
      duplicate: false,
      readingId: Number(insertResult.lastInsertRowid),
      reading: {
        ...reading,
        sensor_pk: sensor.id,
        propriedade_id: device.propriedade_id,
        ativo_id: device.ativo_id,
      },
    };
  }

  /**
   * Atualiza o estado de comunicação do dispositivo (online/offline via Last Will ou sem_comunicacao).
   *
   * @param {string} deviceId Identificador único do nó.
   * @param {string} status Novo estado ('online', 'offline' ou 'sem_comunicacao').
   * @returns {{ updated: boolean, reason?: string }}
   */
  updateDeviceStatus(deviceId, status) {
    if (!VALID_STATUSES.has(status)) {
      return { updated: false, reason: `Status '${status}' inválido.` };
    }

    const result = this.stmtUpdateDeviceStatus.run(status, deviceId);
    if (result.changes === 0) {
      return { updated: false, reason: `Dispositivo '${deviceId}' não encontrado.` };
    }

    this.stmtInsertEvent.run(
      "status_dispositivo",
      deviceId,
      deviceId,
      JSON.stringify({ status })
    );
    return { updated: true };
  }

  /**
   * Lista dispositivos cadastrados com contexto hierárquico (propriedade + ativo),
   * metadados de instalação/manual e estado RN11. Aceita filtro opcional por propriedade.
   *
   * @param {number | null} [propriedadeId]
   * @returns {Array<object>}
   */
  listDevices(propriedadeId = null) {
    const where = propriedadeId !== null ? "WHERE d.propriedade_id = ?" : "";
    const params = propriedadeId !== null ? [propriedadeId] : [];

    const rows = this.db
      .prepare(`
        SELECT
          d.device_id,
          d.nome,
          d.tipo,
          d.local_instalacao,
          d.instalado_em,
          d.versao_firmware,
          d.url_manual,
          d.status_comunicacao,
          d.intervalo_publicacao_s,
          d.ultimo_contato_em,
          d.ultima_leitura_valida_em,
          p.id AS propriedade_id,
          p.codigo AS propriedade_codigo,
          p.nome AS propriedade_nome,
          a.id AS ativo_id,
          a.nome AS ativo_nome
        FROM dispositivos d
        JOIN propriedades p ON p.id = d.propriedade_id
        JOIN ativos a ON a.id = d.ativo_id
        ${where}
        ORDER BY d.device_id
      `)
      .all(...params);

    return rows.map((row) => enrichDeviceCommunication(row));
  }

  /**
   * Busca um dispositivo específico por device_id com metadados de instalação/manual e sensores cadastrados.
   *
   * @param {string} deviceId Identificador único do nó.
   * @returns {object | null}
   */
  getDeviceById(deviceId) {
    const row = this.db
      .prepare(`
        SELECT
          d.device_id,
          d.nome,
          d.tipo,
          d.local_instalacao,
          d.instalado_em,
          d.versao_firmware,
          d.url_manual,
          d.status_comunicacao,
          d.intervalo_publicacao_s,
          d.ultimo_contato_em,
          d.ultima_leitura_valida_em,
          p.id AS propriedade_id,
          p.codigo AS propriedade_codigo,
          p.nome AS propriedade_nome,
          a.id AS ativo_id,
          a.nome AS ativo_nome
        FROM dispositivos d
        JOIN propriedades p ON p.id = d.propriedade_id
        JOIN ativos a ON a.id = d.ativo_id
        WHERE d.device_id = ?
      `)
      .get(deviceId);

    if (!row) {
      return null;
    }

    return {
      ...enrichDeviceCommunication(row),
      sensores: this.listSensorsByDevice(deviceId),
    };
  }

  /**
   * Lista os sensores/grandezas cadastrados para um dispositivo (RF011).
   *
   * @param {string} deviceId Identificador do dispositivo.
   * @returns {Array<object>}
   */
  listSensorsByDevice(deviceId) {
    return this.db
      .prepare(`
        SELECT id, sensor_id, grandeza, unidade, valor_min_valido, valor_max_valido, ativo
        FROM sensores
        WHERE device_id = ? AND ativo = 1
        ORDER BY grandeza
      `)
      .all(deviceId);
  }

  /**
   * Retorna a última leitura armazenada de cada grandeza de um dispositivo (RF014).
   *
   * @param {string} deviceId Identificador único do dispositivo.
   * @returns {Array<object>}
   */
  getLatestReadingsByDevice(deviceId) {
    return this.db
      .prepare(`
        SELECT l.*
        FROM leituras l
        INNER JOIN (
          SELECT sensor_pk, MAX(id) AS max_id
          FROM leituras
          WHERE device_id = ?
          GROUP BY sensor_pk
        ) latest ON latest.max_id = l.id
        ORDER BY l.grandeza
      `)
      .all(deviceId);
  }

  /**
   * Consulta o histórico de leituras em série temporal de um dispositivo (RF015).
   * Por padrão respeita a RN02 (exclui leituras com ts_confiavel = 0 de gráficos por período).
   *
   * @param {string} deviceId Identificador do dispositivo.
   * @param {{
   *   grandeza?: string | null,
   *   qualidade?: string | null,
   *   origem?: string | null,
   *   from?: string | null,
   *   to?: string | null,
   *   limit?: number,
   *   includeUnreliableTs?: boolean
   * }} [filters]
   * @returns {Array<object>}
   */
  getReadingsHistory(deviceId, filters = {}) {
    const clauses = ["device_id = ?"];
    const params = [deviceId];

    if (!filters.includeUnreliableTs) {
      clauses.push("ts_confiavel = 1");
    }
    if (filters.grandeza) {
      clauses.push("grandeza = ?");
      params.push(filters.grandeza);
    }
    if (filters.qualidade) {
      clauses.push("qualidade = ?");
      params.push(filters.qualidade);
    }
    if (filters.origem) {
      clauses.push("origem = ?");
      params.push(filters.origem);
    }
    if (filters.from) {
      clauses.push("timestamp_coleta >= ?");
      params.push(filters.from);
    }
    if (filters.to) {
      clauses.push("timestamp_coleta <= ?");
      params.push(filters.to);
    }

    const limit = filters.limit || 100;
    params.push(limit);

    // Retorna os N registros mais recentes já ordenados em ordem cronológica para gráficos (RF015).
    const rows = this.db
      .prepare(`
        SELECT *
        FROM (
          SELECT
            id, device_id, sensor_id, grandeza, valor, unidade,
            timestamp_coleta, recebido_em, ts_confiavel, qualidade, origem, reenviada
          FROM leituras
          WHERE ${clauses.join(" AND ")}
          ORDER BY COALESCE(timestamp_coleta, recebido_em) DESC, id DESC
          LIMIT ?
        ) sub
        ORDER BY COALESCE(timestamp_coleta, recebido_em) ASC, id ASC
      `)
      .all(...params);

    return rows;
  }

  /**
   * Lista as mensagens rejeitadas mais recentes para auditoria (RF008, RF023).
   *
   * @param {number} [limit=50] Quantidade máxima de registros.
   * @returns {Array<object>}
   */
  listRejectedMessages(limit = 50) {
    return this.db
      .prepare(`
        SELECT id, topico, device_id_informado, payload_bruto, motivo_rejeicao, recebido_em
        FROM mensagens_rejeitadas
        ORDER BY id DESC
        LIMIT ?
      `)
      .all(limit);
  }

  /**
   * Lista eventos relevantes do sistema (RF023).
   *
   * @param {{ tipo?: string | null, limit?: number }} [filters]
   * @returns {Array<object>}
   */
  listSystemEvents(filters = {}) {
    const limit = filters.limit || 50;
    if (filters.tipo) {
      return this.db
        .prepare(`
          SELECT id, tipo, origem, referencia_id, detalhes_json, ocorrido_em
          FROM eventos_sistema
          WHERE tipo = ?
          ORDER BY id DESC
          LIMIT ?
        `)
        .all(filters.tipo, limit);
    }

    return this.db
      .prepare(`
        SELECT id, tipo, origem, referencia_id, detalhes_json, ocorrido_em
        FROM eventos_sistema
        ORDER BY id DESC
        LIMIT ?
      `)
      .all(limit);
  }

  /**
   * Executa diagnóstico completo de saúde e integridade do banco SQLite WAL.
   *
   * @returns {object} Relatório com PRAGMAs, integridade física/referencial e contagem de todas as tabelas.
   */
  getDatabaseIntegritySummary() {
    const integrity = this.db.prepare("PRAGMA integrity_check").get();
    const fkViolations = this.db.prepare("PRAGMA foreign_key_check").all();
    const journalMode = this.db.prepare("PRAGMA journal_mode").get();
    const foreignKeys = this.db.prepare("PRAGMA foreign_keys").get();
    const busyTimeout = this.db.prepare("PRAGMA busy_timeout").get();

    const tables = {};
    for (const tableName of EXPECTED_TABLES) {
      const row = this.db.prepare(`SELECT COUNT(*) AS total FROM ${tableName}`).get();
      tables[tableName] = row.total;
    }

    return {
      engine: "sqlite",
      journal_mode: Object.values(journalMode)[0],
      foreign_keys_enabled: Boolean(Object.values(foreignKeys)[0]),
      busy_timeout_ms: Number(Object.values(busyTimeout)[0]),
      integrity_check: Object.values(integrity)[0],
      foreign_key_violations: fkViolations.length,
      healthy: Object.values(integrity)[0] === "ok" && fkViolations.length === 0,
      tables,
    };
  }
}
