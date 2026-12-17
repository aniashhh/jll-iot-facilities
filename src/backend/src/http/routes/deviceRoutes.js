import {
  validateCommandPayload,
  validateReadingsQuery,
} from "../../validators/commandValidator.js";
import { VALID_STATUSES } from "../../validators/telemetryValidator.js";
import {
  HTTP_BAD_REQUEST,
  HTTP_CREATED,
  HTTP_FORBIDDEN,
  HTTP_NOT_FOUND,
  HTTP_OK,
  HTTP_UNPROCESSABLE,
  readJsonBody,
  sendJson,
} from "../httpUtils.js";

/**
 * Rotas de ingestão técnica, dispositivos, leituras em tempo real/histórico e comandos remotos.
 * Implementa RF008, RF009, RF014, RF015, RF030, RF031, RN18 e RN19.
 */
export function createDeviceRoutes(ctx) {
  const {
    config,
    telemetryRepository,
    alertRepository,
    commandRepository,
    authRepository,
    alertRuleEngine,
    commandDispatcher,
    watchdog,
    broadcastScoped,
    guards,
    nowFn,
  } = ctx;

  return [
    {
      pattern: "/api/telemetry",
      methods: ["POST"],
      methodError: "Use POST para enviar leituras.",
      async handler({ req, res, url, rateHeaders }) {
        const ingestAuth = guards.authorizeIngest(req, res, url, rateHeaders);
        if (!ingestAuth) return;

        const parsedBody = await readJsonBody(req);
        if (!parsedBody.ok) {
          sendJson(res, parsedBody.statusCode, { error: parsedBody.error }, config.corsOrigin, rateHeaders);
          return;
        }

        const rawDeviceId =
          parsedBody.body && typeof parsedBody.body === "object" && typeof parsedBody.body.device_id === "string"
            ? parsedBody.body.device_id.trim()
            : null;
        const previousDevice = rawDeviceId ? telemetryRepository.getDeviceById(rawDeviceId) : null;
        const wasNotOnline = previousDevice && previousDevice.status_comunicacao !== "online";

        const result = telemetryRepository.ingestReading(parsedBody.body, "http/api/telemetry");
        if (!result.accepted) {
          sendJson(
            res,
            HTTP_UNPROCESSABLE,
            {
              accepted: false,
              rejected_id: result.rejectedId,
              error: result.reason,
            },
            config.corsOrigin,
            rateHeaders
          );
          return;
        }

        let alertsEvaluation = { triggered: [], closed: [] };
        if (!result.duplicate && result.reading) {
          if (wasNotOnline) {
            broadcastScoped(
              "device_status",
              {
                device_id: result.reading.device_id,
                propriedade_id: result.reading.propriedade_id,
                status: "online",
                timestamp: new Date(nowFn()).toISOString(),
              },
              { propriedadeId: result.reading.propriedade_id, ativoId: result.reading.ativo_id }
            );
          }
          if (result.reading.qualidade === "valida" && watchdog) {
            watchdog.closeOpenCommunicationAlert(result.reading.device_id);
          }
          alertsEvaluation = alertRuleEngine.evaluateReading(result.reading);
          broadcastScoped(
            "telemetry",
            { reading_id: result.readingId, ...result.reading },
            { propriedadeId: result.reading.propriedade_id, ativoId: result.reading.ativo_id }
          );
          for (const alert of alertsEvaluation.triggered) {
            broadcastScoped("alert", { action: "created", alert }, { alert });
          }
          for (const closedAlertId of alertsEvaluation.closed) {
            const closedAlert = alertRepository.getAlertById(closedAlertId);
            if (closedAlert) {
              broadcastScoped(
                "alert",
                {
                  action: "closed",
                  alert_id: closedAlertId,
                  propriedade_id: closedAlert.propriedade_id,
                  device_id: closedAlert.device_id,
                },
                { alert: closedAlert }
              );
            }
          }
        }

        sendJson(
          res,
          result.duplicate ? HTTP_OK : HTTP_CREATED,
          {
            accepted: true,
            duplicate: result.duplicate,
            reading_id: result.readingId ?? null,
            alerts_triggered: alertsEvaluation.triggered,
            alerts_closed: alertsEvaluation.closed,
          },
          config.corsOrigin,
          rateHeaders
        );
      },
    },
    {
      pattern: "/api/devices",
      methods: ["GET"],
      handler({ req, res, url, rateHeaders }) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;

        const rawPropId = url.searchParams.get("propriedadeId");
        const propriedadeId = rawPropId ? Number(rawPropId) : null;
        if (rawPropId && (!Number.isInteger(propriedadeId) || propriedadeId <= 0)) {
          sendJson(res, HTTP_BAD_REQUEST, { error: "Parâmetro 'propriedadeId' deve ser inteiro positivo." }, config.corsOrigin, rateHeaders);
          return;
        }

        const devices = telemetryRepository
          .listDevices(propriedadeId)
          .filter((d) => authRepository.hasScope(authCtx.user, d.propriedade_id, d.ativo_id));
        sendJson(res, HTTP_OK, { count: devices.length, devices }, config.corsOrigin, rateHeaders);
      },
    },
    {
      pattern: /^\/api\/devices\/([^/]+)\/status$/,
      methods: ["PATCH"],
      methodError: "Use PATCH para atualizar o status do dispositivo.",
      async handler({ req, res, url, rateHeaders }, match) {
        const ingestAuth = guards.authorizeIngest(req, res, url, rateHeaders);
        if (!ingestAuth) return;

        const deviceId = decodeURIComponent(match[1]);
        const parsedBody = await readJsonBody(req);
        if (!parsedBody.ok) {
          sendJson(res, parsedBody.statusCode, { error: parsedBody.error }, config.corsOrigin, rateHeaders);
          return;
        }

        const status = parsedBody.body?.status;
        if (!VALID_STATUSES.has(status)) {
          sendJson(
            res,
            HTTP_UNPROCESSABLE,
            { error: "Campo 'status' deve ser 'online', 'offline' ou 'sem_comunicacao'." },
            config.corsOrigin,
            rateHeaders
          );
          return;
        }

        const updated = telemetryRepository.updateDeviceStatus(deviceId, status);
        if (!updated.updated) {
          sendJson(res, HTTP_NOT_FOUND, { error: updated.reason }, config.corsOrigin, rateHeaders);
          return;
        }

        const updatedDevice = telemetryRepository.getDeviceById(deviceId);
        if (updatedDevice) {
          broadcastScoped(
            "device_status",
            {
              device_id: deviceId,
              propriedade_id: updatedDevice.propriedade_id,
              status,
              timestamp: new Date().toISOString(),
            },
            { propriedadeId: updatedDevice.propriedade_id, ativoId: updatedDevice.ativo_id }
          );
        }
        sendJson(res, HTTP_OK, { device_id: deviceId, status }, config.corsOrigin, rateHeaders);
      },
    },
    {
      pattern: /^\/api\/devices\/([^/]+)\/latest$/,
      methods: ["GET"],
      handler({ req, res, url, rateHeaders }, match) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;

        const deviceId = decodeURIComponent(match[1]);
        const device = telemetryRepository.getDeviceById(deviceId);
        if (!device) {
          sendJson(res, HTTP_NOT_FOUND, { error: `Dispositivo '${deviceId}' não encontrado.` }, config.corsOrigin, rateHeaders);
          return;
        }
        if (!guards.requireScope(req, res, url, authCtx, device.propriedade_id, device.ativo_id, rateHeaders)) return;

        const readings = telemetryRepository.getLatestReadingsByDevice(deviceId);
        sendJson(res, HTTP_OK, { device, readings }, config.corsOrigin, rateHeaders);
      },
    },
    {
      pattern: /^\/api\/devices\/([^/]+)\/readings$/,
      methods: ["GET"],
      handler({ req, res, url, rateHeaders }, match) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;

        const deviceId = decodeURIComponent(match[1]);
        const device = telemetryRepository.getDeviceById(deviceId);
        if (!device) {
          sendJson(res, HTTP_NOT_FOUND, { error: `Dispositivo '${deviceId}' não encontrado.` }, config.corsOrigin, rateHeaders);
          return;
        }
        if (!guards.requireScope(req, res, url, authCtx, device.propriedade_id, device.ativo_id, rateHeaders)) return;

        const queryValidation = validateReadingsQuery(url.searchParams);
        if (!queryValidation.ok) {
          sendJson(
            res,
            HTTP_BAD_REQUEST,
            { error: "Parâmetros de consulta inválidos.", details: queryValidation.reasons },
            config.corsOrigin,
            rateHeaders
          );
          return;
        }

        const readings = telemetryRepository.getReadingsHistory(deviceId, queryValidation.filters);
        sendJson(
          res,
          HTTP_OK,
          {
            device_id: deviceId,
            filters: queryValidation.filters,
            count: readings.length,
            readings,
          },
          config.corsOrigin,
          rateHeaders
        );
      },
    },
    {
      pattern: /^\/api\/devices\/([^/]+)\/commands$/,
      methods: ["GET", "POST"],
      async handler({ req, res, url, method, rateHeaders }, match) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;

        const deviceId = decodeURIComponent(match[1]);
        const device = telemetryRepository.getDeviceById(deviceId);
        if (!device) {
          sendJson(res, HTTP_NOT_FOUND, { error: `Dispositivo '${deviceId}' não encontrado.` }, config.corsOrigin, rateHeaders);
          return;
        }
        if (!guards.requireScope(req, res, url, authCtx, device.propriedade_id, device.ativo_id, rateHeaders)) return;

        if (method === "GET") {
          const commands = commandRepository.listCommandsByDevice(deviceId);
          sendJson(res, HTTP_OK, { device_id: deviceId, count: commands.length, commands }, config.corsOrigin, rateHeaders);
          return;
        }

        const parsedBody = await readJsonBody(req);
        if (!parsedBody.ok) {
          sendJson(res, parsedBody.statusCode, { error: parsedBody.error }, config.corsOrigin, rateHeaders);
          return;
        }

        const rawBodyObj =
          parsedBody.body && typeof parsedBody.body === "object" && !Array.isArray(parsedBody.body)
            ? parsedBody.body
            : {};
        const explicitUserId = rawBodyObj.user_id;
        const effectiveUserId =
          explicitUserId !== undefined && explicitUserId !== null
            ? explicitUserId
            : authCtx.user.user_id;

        const normalizedBody = { ...rawBodyObj, user_id: effectiveUserId };
        const cmdValidation = validateCommandPayload(normalizedBody);
        if (!cmdValidation.ok) {
          sendJson(
            res,
            HTTP_UNPROCESSABLE,
            { error: "Comando inválido.", details: cmdValidation.reasons },
            config.corsOrigin,
            rateHeaders
          );
          return;
        }

        if (
          cmdValidation.command.comando === "ciencia_alerta" &&
          authCtx.user.perfil !== "administrador" &&
          cmdValidation.command.userId !== authCtx.user.user_id
        ) {
          sendJson(
            res,
            HTTP_FORBIDDEN,
            { error: "Não é permitido enviar ciência de alerta em nome de outro user_id (RN19)." },
            config.corsOrigin,
            rateHeaders
          );
          return;
        }

        const allowedForCmd =
          cmdValidation.command.comando === "intervalo_publicacao"
            ? ["gestor", "administrador"]
            : ["tecnico", "administrador"];
        if (!guards.requireRole(req, res, url, authCtx, allowedForCmd, rateHeaders)) return;

        const created = commandRepository.createCommand({
          deviceId,
          command: cmdValidation.command,
          initialStatus: "pendente",
        });
        if (!created.ok) {
          sendJson(res, created.statusCode, { error: created.reason }, config.corsOrigin, rateHeaders);
          return;
        }

        let finalStatus = created.record.status;
        if (typeof commandDispatcher === "function") {
          const dispatched = await commandDispatcher(deviceId, cmdValidation.command.mqttPayload);
          finalStatus = dispatched ? "publicado" : "erro";
          commandRepository.updateCommandStatus(created.record.id, finalStatus);
        }

        let alertAck = null;
        if (cmdValidation.command.comando === "ciencia_alerta" && cmdValidation.command.alertId) {
          alertAck = alertRepository.acknowledgeAlert(
            cmdValidation.command.alertId,
            authCtx.user.user_id
          );
        }

        const responseRecord = {
          ...created.record,
          status: finalStatus,
          propriedade_id: device.propriedade_id,
        };
        broadcastScoped("command", responseRecord, {
          propriedadeId: device.propriedade_id,
          ativoId: device.ativo_id,
        });
        sendJson(
          res,
          HTTP_CREATED,
          {
            command: responseRecord,
            mqtt_payload: cmdValidation.command.mqttPayload,
            alert_acknowledged: alertAck ? alertAck.updated : null,
          },
          config.corsOrigin,
          rateHeaders
        );
      },
    },
    {
      pattern: /^\/api\/devices\/([^/]+)$/,
      methods: ["GET"],
      handler({ req, res, url, rateHeaders }, match) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;

        const deviceId = decodeURIComponent(match[1]);
        const device = telemetryRepository.getDeviceById(deviceId);
        if (!device) {
          sendJson(res, HTTP_NOT_FOUND, { error: `Dispositivo '${deviceId}' não encontrado.` }, config.corsOrigin, rateHeaders);
          return;
        }
        if (!guards.requireScope(req, res, url, authCtx, device.propriedade_id, device.ativo_id, rateHeaders)) return;

        sendJson(res, HTTP_OK, { device }, config.corsOrigin, rateHeaders);
      },
    },
  ];
}
