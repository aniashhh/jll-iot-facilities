import { HTTP_OK, sendJson } from "../httpUtils.js";

/**
 * Rotas operacionais de saúde, diagnóstico do SQLite e auditoria do sistema (RF008, RF023).
 */
export function createSystemRoutes(ctx) {
  const { config, telemetryRepository, alertRepository, realtimeHub, mqttBridge, guards } = ctx;

  return [
    {
      pattern: "/health",
      methods: ["GET"],
      handler({ res, rateHeaders }) {
        const devices = telemetryRepository.listDevices();
        const activeAlerts = alertRepository.listAlerts({ status: "ativo" });
        sendJson(
          res,
          HTTP_OK,
          {
            status: "ok",
            service: "g05-iot-backend",
            dbEngine: "sqlite-wal",
            devicesRegistered: devices.length,
            activeAlerts: activeAlerts.length,
            sse: realtimeHub.getStats(),
            mqtt: mqttBridge
              ? mqttBridge.getStats()
              : { enabled: false, connected: false, subscribed: false },
            timestamp: new Date().toISOString(),
          },
          config.corsOrigin,
          rateHeaders
        );
      },
    },
    {
      pattern: "/api/db/status",
      methods: ["GET"],
      handler({ req, res, url, rateHeaders }) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;
        if (!guards.requireRole(req, res, url, authCtx, ["administrador", "gestor"], rateHeaders)) return;

        const summary = telemetryRepository.getDatabaseIntegritySummary();
        sendJson(res, HTTP_OK, summary, config.corsOrigin, rateHeaders);
      },
    },
    {
      pattern: "/api/events",
      methods: ["GET"],
      handler({ req, res, url, rateHeaders }) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;
        if (!guards.requireRole(req, res, url, authCtx, ["administrador", "gestor"], rateHeaders)) return;

        const tipo = url.searchParams.get("tipo")?.trim() || null;
        const limit = Math.min(Math.max(Number(url.searchParams.get("limit") || 50), 1), 500);
        const events = telemetryRepository.listSystemEvents({ tipo, limit });
        sendJson(res, HTTP_OK, { count: events.length, events }, config.corsOrigin, rateHeaders);
      },
    },
    {
      pattern: "/api/rejected-messages",
      methods: ["GET"],
      handler({ req, res, url, rateHeaders }) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;
        if (!guards.requireRole(req, res, url, authCtx, ["administrador", "gestor"], rateHeaders)) return;

        const limit = Math.min(Math.max(Number(url.searchParams.get("limit") || 50), 1), 500);
        const messages = telemetryRepository.listRejectedMessages(limit);
        sendJson(res, HTTP_OK, { count: messages.length, messages }, config.corsOrigin, rateHeaders);
      },
    },
  ];
}
