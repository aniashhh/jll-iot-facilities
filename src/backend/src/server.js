import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import { getConfig } from "./config/env.js";
import { openDatabase } from "./db/connection.js";
import { createRequestHandler } from "./http/router.js";
import { AlertRepository } from "./repositories/alertRepository.js";
import { AuthRepository } from "./repositories/authRepository.js";
import { CommandRepository } from "./repositories/commandRepository.js";
import { PropertyRepository } from "./repositories/propertyRepository.js";
import { TelemetryRepository } from "./repositories/telemetryRepository.js";
import { RateLimiter } from "./security/rateLimiter.js";
import { AlertRuleEngine } from "./services/alertRuleEngine.js";
import { CommunicationWatchdog } from "./services/communicationWatchdog.js";
import { MqttBridge } from "./services/mqttBridge.js";
import { isConfiguredBrokerUrl, MqttClient } from "./services/mqttClient.js";
import { createScopedBroadcaster, RealtimeHub } from "./services/realtimeHub.js";

/**
 * Carrega a chave e o certificado do HTTPS nativo (RNF15). Sem nenhum dos dois caminhos, o servidor usa HTTP.
 *
 * @param {{ keyPath?: string, certPath?: string }} [httpsConfig]
 * @returns {{ key: Buffer, cert: Buffer } | null}
 */
function loadTlsOptions({ keyPath, certPath } = {}) {
  if (!keyPath && !certPath) {
    return null;
  }
  if (!keyPath || !certPath) {
    throw new Error("HTTPS incompleto: preencha HTTPS_KEY_PATH e HTTPS_CERT_PATH no .env, ou deixe os dois vazios.");
  }
  return { key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath) };
}

/**
 * Cria a instância completa do backend (HTTP + SSE + MQTT TLS + Watchdog RN11) com injeção de dependências (RNF13).
 *
 * @param {{
 *   config?: ReturnType<typeof getConfig>,
 *   db?: import('node:sqlite').DatabaseSync,
 *   commandDispatcher?: ((deviceId: string, mqttPayload: object) => Promise<boolean> | boolean) | null,
 *   mqttClient?: MqttClient | null,
 *   autoConnectMqtt?: boolean,
 *   startWatchdog?: boolean,
 *   nowFn?: () => number,
 *   logger?: { log: Function, warn: Function, error: Function }
 * }} [deps]
 */
export function createAppServer(deps = {}) {
  const config = deps.config || getConfig();
  const nowFn = deps.nowFn || (() => Date.now());
  const logger = deps.logger || console;
  const tlsOptions = loadTlsOptions(config.https);

  const db =
    deps.db ||
    openDatabase(config.sqlitePath, {
      seed: true,
      seedDefaultPassword: config.security?.seedDefaultPassword,
    });

  const telemetryRepository = new TelemetryRepository(db);
  const alertRepository = new AlertRepository(db);
  const commandRepository = new CommandRepository(db);
  const propertyRepository = new PropertyRepository(db);
  const authRepository = new AuthRepository(db, {
    sessionIdleTimeoutMin: config.security?.sessionIdleTimeoutMin || 30,
  });
  const alertRuleEngine = new AlertRuleEngine(db, alertRepository);
  const realtimeHub = new RealtimeHub({
    maxClients: config.sse?.maxClients || 50,
    heartbeatMs: config.sse?.heartbeatMs ?? 25_000,
  });
  const rateLimiter = new RateLimiter(config.rateLimit);
  const broadcastScoped = createScopedBroadcaster(realtimeHub, authRepository);

  const watchdog = new CommunicationWatchdog({
    db,
    telemetryRepository,
    alertRepository,
    broadcastScoped,
    intervalMs: config.watchdog?.intervalMs ?? 5000,
    nowFn,
  });

  // Integração MQTT TLS (Card #165): ativa quando MQTT_BROKER_URL real está configurada ou mqttClient é injetado
  let mqttClient = deps.mqttClient || null;
  let mqttBridge = null;
  if (!mqttClient && isConfiguredBrokerUrl(config.mqtt?.brokerUrl)) {
    mqttClient = new MqttClient({
      brokerUrl: config.mqtt.brokerUrl,
      username: config.mqtt.username,
      password: config.mqtt.password,
      clientId: config.mqtt.clientId || undefined,
      caCertPath: config.mqtt.caCertPath || undefined,
      rejectUnauthorized: config.mqtt.rejectUnauthorized ?? true,
      keepAliveSec: config.mqtt.keepAliveSec || 30,
      logger,
    });
  }

  if (mqttClient) {
    mqttBridge = new MqttBridge({
      mqttClient,
      telemetryRepository,
      alertRepository,
      alertRuleEngine,
      broadcastScoped,
      watchdog,
      topicFilter: config.mqtt?.topicFilter || "jll/#",
      deviceMaxPerSec: config.mqtt?.deviceMaxPerSec || 30,
      nowFn,
      logger,
    });
  }

  const effectiveCommandDispatcher =
    deps.commandDispatcher ||
    (mqttBridge ? (deviceId, mqttPayload) => mqttBridge.dispatchCommand(deviceId, mqttPayload) : null);

  const handleRequest = createRequestHandler({
    config,
    telemetryRepository,
    alertRepository,
    commandRepository,
    propertyRepository,
    authRepository,
    alertRuleEngine,
    realtimeHub,
    rateLimiter,
    commandDispatcher: effectiveCommandDispatcher,
    mqttBridge,
    watchdog,
    broadcastScoped,
    nowFn,
  });

  const server = tlsOptions ? https.createServer(tlsOptions, handleRequest) : http.createServer(handleRequest);

  if (deps.autoConnectMqtt && mqttBridge) {
    mqttBridge.start();
  }
  if (deps.startWatchdog) {
    watchdog.start();
  }

  async function shutdown() {
    watchdog.stop();
    if (mqttBridge) {
      mqttBridge.stop();
    }
    realtimeHub.closeAll();
    if (server.listening) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (!deps.db) {
      db.close();
    }
  }

  return {
    server,
    db,
    telemetryRepository,
    alertRepository,
    commandRepository,
    propertyRepository,
    authRepository,
    alertRuleEngine,
    realtimeHub,
    rateLimiter,
    watchdog,
    mqttClient,
    mqttBridge,
    config,
    shutdown,
  };
}

// Execução direta via `npm start`
const isDirectRun = process.argv[1] && new URL(`file://${process.argv[1]}`).href === import.meta.url;
if (isDirectRun) {
  const app = createAppServer({ autoConnectMqtt: true, startWatchdog: true });
  const { server, config, mqttBridge } = app;
  server.listen(config.port, config.host, () => {
    const protocol = server instanceof https.Server ? "https" : "http";
    console.log(`Backend G05 ativo em ${protocol}://${config.host}:${config.port} (SQLite WAL: ${config.sqlitePath})`);
    if (mqttBridge) {
      console.log(`Cliente MQTT TLS iniciado para '${config.mqtt.topicFilter}' (credenciais via .env — RN19/RNF15).`);
    } else {
      console.log("Cliente MQTT inativo (defina MQTT_BROKER_URL real no .env para conectar ao EMQX Cloud).");
    }
  });

  const onSignal = async () => {
    await app.shutdown();
    process.exit(0);
  };
  process.on("SIGINT", onSignal);
  process.on("SIGTERM", onSignal);
}
