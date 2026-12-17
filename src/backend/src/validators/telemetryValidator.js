/**
 * Validador de payloads de telemetria IoT conforme RN02, RN03, RN04, RN12 e RF008.
 * Rejeita mensagens malformadas com motivo explícito sem interromper o fluxo de ingestão.
 */

export const VALID_QUALITIES = new Set(["valida", "invalida", "indisponivel"]);

export const VALID_ORIGINS = new Set([
  "automatica",
  "manual",
  "importada",
  "simulada",
  "bancada_fisica",
]);

export const VALID_STATUSES = new Set(["online", "offline", "sem_comunicacao"]);

const ISO_UTC_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

/**
 * Verifica se um valor é uma string não vazia após trim.
 *
 * @param {unknown} value Valor a validar.
 * @returns {boolean}
 */
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Valida e normaliza um payload JSON de leitura de sensor segundo a RN04 e RN12.
 *
 * @param {unknown} payload Objeto JSON já parseado da mensagem recebida.
 * @returns {{ ok: true, reading: object } | { ok: false, reasons: string[] }}
 */
export function validateTelemetryPayload(payload) {
  const reasons = [];

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { ok: false, reasons: ["Payload deve ser um objeto JSON válido (RN04)."] };
  }

  if (!isNonEmptyString(payload.device_id)) {
    reasons.push("Campo obrigatório 'device_id' ausente ou inválido (RN04).");
  }
  if (!isNonEmptyString(payload.sensor_id)) {
    reasons.push("Campo obrigatório 'sensor_id' ausente ou inválido (RN04).");
  }
  if (!isNonEmptyString(payload.grandeza)) {
    reasons.push("Campo obrigatório 'grandeza' ausente ou inválido (RN04).");
  }
  if (!isNonEmptyString(payload.unidade)) {
    reasons.push("Campo obrigatório 'unidade' ausente ou inválido (RN03/RN04).");
  }

  if (!VALID_QUALITIES.has(payload.qualidade)) {
    reasons.push("Campo 'qualidade' deve ser 'valida', 'invalida' ou 'indisponivel' (RF003/RN04).");
  }

  const origem = payload.origem ?? "automatica";
  if (!VALID_ORIGINS.has(origem)) {
    reasons.push("Campo 'origem' inválido (RF009/RN22).");
  }

  // RN12: leitura válida exige número finito; inválida ou indisponível deve ter valor null (nunca 0 falso).
  if (payload.qualidade === "valida") {
    if (typeof payload.valor !== "number" || !Number.isFinite(payload.valor)) {
      reasons.push("Leitura 'valida' exige 'valor' numérico finito (RN04).");
    }
  } else if (VALID_QUALITIES.has(payload.qualidade)) {
    if (payload.valor !== null && payload.valor !== undefined) {
      reasons.push("Leitura 'invalida' ou 'indisponivel' deve enviar 'valor': null, nunca zero (RN12).");
    }
  }

  const tsConfiavel = payload.ts_confiavel === undefined ? payload.timestamp !== null : Boolean(payload.ts_confiavel);

  if (payload.timestamp === null) {
    if (tsConfiavel) {
      reasons.push("Campo 'timestamp' nulo exige 'ts_confiavel': false (RN02).");
    }
  } else if (!isNonEmptyString(payload.timestamp) || !ISO_UTC_REGEX.test(payload.timestamp) || Number.isNaN(Date.parse(payload.timestamp))) {
    reasons.push("Campo 'timestamp' deve ser data/hora ISO-8601 válida ou null quando ts_confiavel=false (RN02).");
  }

  if (reasons.length > 0) {
    return { ok: false, reasons };
  }

  return {
    ok: true,
    reading: {
      device_id: payload.device_id.trim(),
      sensor_id: payload.sensor_id.trim(),
      grandeza: payload.grandeza.trim(),
      valor: payload.qualidade === "valida" ? payload.valor : null,
      unidade: payload.unidade.trim(),
      timestamp_coleta: payload.timestamp === null ? null : payload.timestamp.trim(),
      ts_confiavel: tsConfiavel ? 1 : 0,
      qualidade: payload.qualidade,
      origem,
      reenviada: payload.reenviada ? 1 : 0,
    },
  };
}
