/**
 * Validadores de comandos remotos, status e parâmetros de consulta HTTP.
 * Implementa RF015, RF030, RF031, RN02, RN16 e validação de entradas da API REST.
 */

export const MIN_PUBLISH_INTERVAL_S = 1;
export const MAX_PUBLISH_INTERVAL_S = 60;
export const DEFAULT_READINGS_LIMIT = 100;
export const MAX_READINGS_LIMIT = 1000;

/**
 * Formato aceito pelo firmware do ESP32 para user_id (teste_agua_lcd_rgb.ino — isValidUserId):
 * 1 a 32 caracteres compostos exclusivamente por letra minúscula (a-z), dígito (0-9), ponto (.), traço (-) ou underline (_).
 */
export const USER_ID_REGEX = /^[a-z0-9._-]{1,32}$/;
export const USER_ID_FORMAT_MESSAGE =
  "Campo 'user_id' deve ter de 1 a 32 caracteres contendo apenas letras minúsculas (a-z), números (0-9), ponto (.), traço (-) ou underline (_).";

const VALID_COMMANDS = new Set(["intervalo_publicacao", "ciencia_alerta"]);

/**
 * Verifica se um identificador user_id é compatível com o firmware do ESP32.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidUserId(value) {
  return typeof value === "string" && USER_ID_REGEX.test(value);
}

/**
 * Valida payload de envio de comando remoto ao dispositivo (RF030 e RF031).
 *
 * Formatos aceitos (alinhados à Seção 3.3.5 e ao firmware #91):
 * - {"comando": "intervalo_publicacao", "valor": 10, "user_id"?: "hank.almeida"}
 * - {"comando": "ciencia_alerta", "user_id": "hank.almeida", "alert_id"?: 1}
 *
 * @param {unknown} body Corpo JSON da requisição.
 * @returns {{ ok: true, command: object } | { ok: false, reasons: string[] }}
 */
export function validateCommandPayload(body) {
  const reasons = [];

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, reasons: ["Corpo da requisição deve ser um objeto JSON válido."] };
  }

  if (!VALID_COMMANDS.has(body.comando)) {
    return {
      ok: false,
      reasons: ["Campo 'comando' deve ser 'intervalo_publicacao' (RF030) ou 'ciencia_alerta' (RF031)."],
    };
  }

  if (body.comando === "intervalo_publicacao") {
    const val = body.valor;
    if (
      typeof val !== "number" ||
      !Number.isInteger(val) ||
      val < MIN_PUBLISH_INTERVAL_S ||
      val > MAX_PUBLISH_INTERVAL_S
    ) {
      reasons.push(
        `Para 'intervalo_publicacao', 'valor' deve ser inteiro entre ${MIN_PUBLISH_INTERVAL_S} e ${MAX_PUBLISH_INTERVAL_S} segundos (RF030).`
      );
    }

    if (body.user_id !== undefined && body.user_id !== null) {
      if (!isValidUserId(body.user_id)) {
        reasons.push(USER_ID_FORMAT_MESSAGE);
      }
    }

    if (reasons.length > 0) {
      return { ok: false, reasons };
    }

    return {
      ok: true,
      command: {
        comando: "intervalo_publicacao",
        valor: val,
        userId: body.user_id ?? null,
        mqttPayload: {
          comando: "intervalo_publicacao",
          valor: val,
        },
      },
    };
  }

  // ciencia_alerta (RF031 / RN16 — formato user_id compatível com firmware ESP32)
  if (!isValidUserId(body.user_id)) {
    reasons.push(`Para 'ciencia_alerta', ${USER_ID_FORMAT_MESSAGE}`);
  }

  let alertId = null;
  if (body.alert_id !== undefined && body.alert_id !== null) {
    if (typeof body.alert_id !== "number" || !Number.isInteger(body.alert_id) || body.alert_id <= 0) {
      reasons.push("Campo opcional 'alert_id' deve ser um inteiro positivo.");
    } else {
      alertId = body.alert_id;
    }
  }

  if (reasons.length > 0) {
    return { ok: false, reasons };
  }

  const normalizedUserId = body.user_id;
  return {
    ok: true,
    command: {
      comando: "ciencia_alerta",
      userId: normalizedUserId,
      alertId,
      mqttPayload: {
        comando: "ciencia_alerta",
        user_id: normalizedUserId,
      },
    },
  };
}

/**
 * Valida parâmetros de query da consulta histórica de leituras (RF015).
 *
 * @param {URLSearchParams} searchParams Parâmetros da URL.
 * @returns {{ ok: true, filters: object } | { ok: false, reasons: string[] }}
 */
export function validateReadingsQuery(searchParams) {
  const reasons = [];
  const grandeza = searchParams.get("grandeza")?.trim() || null;
  const qualidade = searchParams.get("qualidade")?.trim() || null;
  const origem = searchParams.get("origem")?.trim() || null;
  const from = searchParams.get("from")?.trim() || null;
  const to = searchParams.get("to")?.trim() || null;
  const includeUnreliableTs = searchParams.get("include_unreliable_ts") === "true";

  const rawLimit = searchParams.get("limit");
  let limit = DEFAULT_READINGS_LIMIT;
  if (rawLimit !== null && rawLimit !== "") {
    const parsedLimit = Number(rawLimit);
    if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > MAX_READINGS_LIMIT) {
      reasons.push(`Parâmetro 'limit' deve ser inteiro entre 1 e ${MAX_READINGS_LIMIT}.`);
    } else {
      limit = parsedLimit;
    }
  }

  if (from && Number.isNaN(Date.parse(from))) {
    reasons.push("Parâmetro 'from' deve ser uma data/hora ISO-8601 válida.");
  }
  if (to && Number.isNaN(Date.parse(to))) {
    reasons.push("Parâmetro 'to' deve ser uma data/hora ISO-8601 válida.");
  }
  if (from && to && Date.parse(from) > Date.parse(to)) {
    reasons.push("Parâmetro 'from' não pode ser posterior a 'to'.");
  }

  if (qualidade && !["valida", "invalida", "indisponivel"].includes(qualidade)) {
    reasons.push("Parâmetro 'qualidade' deve ser 'valida', 'invalida' ou 'indisponivel'.");
  }

  if (origem && !["automatica", "manual", "importada", "simulada", "bancada_fisica"].includes(origem)) {
    reasons.push("Parâmetro 'origem' inválido.");
  }

  if (reasons.length > 0) {
    return { ok: false, reasons };
  }

  return {
    ok: true,
    filters: {
      grandeza,
      qualidade,
      origem,
      from,
      to,
      limit,
      includeUnreliableTs,
    },
  };
}
