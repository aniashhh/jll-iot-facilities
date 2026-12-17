import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const BACKEND_ROOT = path.resolve(__dirname, "../..");

// Origem do frontend em desenvolvimento (Vite); nunca "*" por padrão (RNF15)
const DEFAULT_CORS_ORIGIN = "http://localhost:5173";

/** Resolve um caminho opcional do .env a partir da raiz do backend ("" quando não preenchido). */
function resolveOptionalPath(value) {
  const trimmed = (value || "").trim();
  return trimmed ? path.resolve(BACKEND_ROOT, trimmed) : "";
}

/**
 * Carrega variáveis de um arquivo .env local sem sobrescrever variáveis já definidas no ambiente.
 * Mantém conformidade com a RNF12 (nenhuma credencial no código-fonte versionado).
 *
 * @param {string} [envFilePath] Caminho opcional do arquivo .env.
 */
export function loadDotEnv(envFilePath = path.join(BACKEND_ROOT, ".env")) {
  if (!fs.existsSync(envFilePath)) {
    return;
  }

  const content = fs.readFileSync(envFilePath, "utf-8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }

    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) {
      continue;
    }

    const key = line.slice(0, eqIndex).trim();
    const value = line.slice(eqIndex + 1).trim().replace(/^['"]|['"]$/g, "");
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

/**
 * Retorna a configuração consolidada da aplicação a partir das variáveis de ambiente.
 */
export function getConfig() {
  loadDotEnv();

  const rawSqlitePath = process.env.SQLITE_PATH || "./data/iot_jll.sqlite";
  const resolvedSqlitePath =
    rawSqlitePath === ":memory:"
      ? ":memory:"
      : path.resolve(BACKEND_ROOT, rawSqlitePath);

  return {
    port: Number(process.env.PORT || 3001),
    host: process.env.HOST || "127.0.0.1",
    corsOrigin: process.env.CORS_ORIGIN || DEFAULT_CORS_ORIGIN, // Aceita lista separada por vírgula
    https: {
      keyPath: resolveOptionalPath(process.env.HTTPS_KEY_PATH),
      certPath: resolveOptionalPath(process.env.HTTPS_CERT_PATH),
    },
    sqlitePath: resolvedSqlitePath,
    security: {
      sessionIdleTimeoutMin: Number(process.env.SESSION_IDLE_TIMEOUT_MIN || 30),
      ingestApiKey: process.env.INGEST_API_KEY || "",
      seedDefaultPassword: process.env.SEED_DEFAULT_PASSWORD || "",
    },
    rateLimit: {
      windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 60000),
      readMax: Number(process.env.RATE_LIMIT_READ_MAX || 120),
      writeMax: Number(process.env.RATE_LIMIT_WRITE_MAX || 30),
      authMax: Number(process.env.RATE_LIMIT_AUTH_MAX || 10),
    },
    sse: {
      maxClients: Number(process.env.MAX_SSE_CLIENTS || 50),
      heartbeatMs: Number(process.env.SSE_HEARTBEAT_MS || 25000),
    },
    mqtt: {
      brokerUrl: (process.env.MQTT_BROKER_URL || "").trim(),
      username: process.env.MQTT_USERNAME || "",
      password: process.env.MQTT_PASSWORD || "",
      topicFilter: (process.env.MQTT_TOPIC_FILTER || "jll/#").trim(),
      clientId: (process.env.MQTT_CLIENT_ID || "").trim(),
      caCertPath: resolveOptionalPath(process.env.MQTT_CA_CERT_PATH),
      rejectUnauthorized: process.env.MQTT_REJECT_UNAUTHORIZED !== "false",
      keepAliveSec: Number(process.env.MQTT_KEEPALIVE_S || 30),
      deviceMaxPerSec: Number(process.env.MQTT_DEVICE_MAX_PER_SEC || 30),
    },
    watchdog: {
      intervalMs: Number(process.env.WATCHDOG_INTERVAL_MS || 5000),
    },
  };
}
