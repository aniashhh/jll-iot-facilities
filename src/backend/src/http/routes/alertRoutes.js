import {
  isValidUserId,
  USER_ID_FORMAT_MESSAGE,
} from "../../validators/commandValidator.js";
import {
  HTTP_BAD_REQUEST,
  HTTP_FORBIDDEN,
  HTTP_NOT_FOUND,
  HTTP_OK,
  HTTP_UNPROCESSABLE,
  readJsonBody,
  sendJson,
} from "../httpUtils.js";

/**
 * Rotas de alertas e chamados (listagem por escopo, atribuição a técnico e ciência com despacho MQTT).
 * Implementa RF020, RF021, RF031, RN15, RN16 e RN18.
 */
export function createAlertRoutes(ctx) {
  const {
    config,
    alertRepository,
    commandRepository,
    authRepository,
    commandDispatcher,
    broadcastScoped,
    guards,
  } = ctx;

  return [
    {
      pattern: "/api/alerts",
      methods: ["GET"],
      handler({ req, res, url, rateHeaders }) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;

        const status = url.searchParams.get("status")?.trim() || undefined;
        const deviceId = url.searchParams.get("deviceId")?.trim() || undefined;
        const rawPropId = url.searchParams.get("propriedadeId");
        const propriedadeId = rawPropId ? Number(rawPropId) : undefined;
        if (rawPropId && (!Number.isInteger(propriedadeId) || propriedadeId <= 0)) {
          sendJson(res, HTTP_BAD_REQUEST, { error: "Parâmetro 'propriedadeId' deve ser inteiro positivo." }, config.corsOrigin, rateHeaders);
          return;
        }
        if (status && !["ativo", "ciente", "encerrado"].includes(status)) {
          sendJson(
            res,
            HTTP_BAD_REQUEST,
            { error: "Filtro 'status' deve ser 'ativo', 'ciente' ou 'encerrado'." },
            config.corsOrigin,
            rateHeaders
          );
          return;
        }

        const alerts = alertRepository
          .listAlerts({ status, deviceId, propriedadeId })
          .filter((a) => authRepository.canViewAlert(authCtx.user, a));
        sendJson(res, HTTP_OK, { count: alerts.length, alerts }, config.corsOrigin, rateHeaders);
      },
    },
    {
      pattern: /^\/api\/alerts\/(\d+)\/assign$/,
      methods: ["PATCH"],
      methodError: "Use PATCH para atribuir alerta a um técnico.",
      async handler({ req, res, url, rateHeaders }, match) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;
        if (!guards.requireRole(req, res, url, authCtx, ["gestor", "administrador"], rateHeaders)) return;

        const alertId = Number(match[1]);
        const alert = alertRepository.getAlertById(alertId);
        if (!alert) {
          sendJson(res, HTTP_NOT_FOUND, { error: `Alerta #${alertId} não encontrado.` }, config.corsOrigin, rateHeaders);
          return;
        }
        if (!guards.requireScope(req, res, url, authCtx, alert.propriedade_id, alert.ativo_id, rateHeaders)) return;

        const parsedBody = await readJsonBody(req);
        if (!parsedBody.ok) {
          sendJson(res, parsedBody.statusCode, { error: parsedBody.error }, config.corsOrigin, rateHeaders);
          return;
        }

        const tecnicoUserId =
          typeof parsedBody.body?.tecnico_atribuido_id === "string"
            ? parsedBody.body.tecnico_atribuido_id.trim()
            : "";
        if (!tecnicoUserId) {
          sendJson(res, HTTP_UNPROCESSABLE, { error: "Campo obrigatório 'tecnico_atribuido_id' ausente." }, config.corsOrigin, rateHeaders);
          return;
        }

        const codigoChamadoJll =
          typeof parsedBody.body?.codigo_chamado_jll === "string" && parsedBody.body.codigo_chamado_jll.trim()
            ? parsedBody.body.codigo_chamado_jll.trim()
            : null;

        const assigned = alertRepository.assignAlert(alertId, { tecnicoUserId, codigoChamadoJll });
        if (!assigned.ok) {
          sendJson(res, assigned.statusCode, { error: assigned.reason }, config.corsOrigin, rateHeaders);
          return;
        }

        broadcastScoped("alert", { action: "assigned", alert: assigned.alert }, { alert: assigned.alert });
        sendJson(res, HTTP_OK, { alert: assigned.alert }, config.corsOrigin, rateHeaders);
      },
    },
    {
      pattern: /^\/api\/alerts\/(\d+)\/ack$/,
      methods: ["POST"],
      methodError: "Use POST para registrar ciência do alerta.",
      async handler({ req, res, url, pathname, method, clientIp, rateHeaders }, match) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;
        if (!guards.requireRole(req, res, url, authCtx, ["tecnico", "administrador"], rateHeaders)) return;

        if (!isValidUserId(authCtx.user.user_id)) {
          sendJson(res, HTTP_UNPROCESSABLE, { error: USER_ID_FORMAT_MESSAGE }, config.corsOrigin, rateHeaders);
          return;
        }

        const alertId = Number(match[1]);
        const alert = alertRepository.getAlertById(alertId);
        if (!alert) {
          sendJson(res, HTTP_NOT_FOUND, { error: `Alerta #${alertId} não encontrado.` }, config.corsOrigin, rateHeaders);
          return;
        }
        if (authCtx.user.perfil === "tecnico" && !authRepository.canViewAlert(authCtx.user, alert)) {
          const reason = `Alerta #${alertId} está fora do escopo/atribuição do técnico '${authCtx.user.user_id}' (RN18/RNF16).`;
          authRepository.recordAccessDenied({
            origin: clientIp,
            method,
            path: pathname,
            userId: authCtx.user.user_id,
            reason,
          });
          sendJson(res, HTTP_FORBIDDEN, { error: reason }, config.corsOrigin, rateHeaders);
          return;
        }

        const result = alertRepository.acknowledgeAlert(alertId, authCtx.user.user_id);
        if (!result.updated) {
          sendJson(
            res,
            HTTP_NOT_FOUND,
            { error: `Alerta #${alertId} não está mais no estado 'ativo'.` },
            config.corsOrigin,
            rateHeaders
          );
          return;
        }

        const ackedAlert = alertRepository.getAlertById(alertId);

        // RF031 / RN16: ao registrar ciência pelo painel web, também despacha ciencia_alerta via MQTT ao ESP32
        let commandDispatched = null;
        if (ackedAlert && typeof commandDispatcher === "function") {
          const mqttPayload = { comando: "ciencia_alerta", user_id: authCtx.user.user_id };
          const cmdCreated = commandRepository.createCommand({
            deviceId: ackedAlert.device_id,
            command: {
              comando: "ciencia_alerta",
              userId: authCtx.user.user_id,
              valor: null,
              alertId,
              mqttPayload,
            },
            initialStatus: "pendente",
          });
          commandDispatched = Boolean(await commandDispatcher(ackedAlert.device_id, mqttPayload));
          if (cmdCreated.ok) {
            const finalCmdStatus = commandDispatched ? "publicado" : "erro";
            commandRepository.updateCommandStatus(cmdCreated.record.id, finalCmdStatus);
            broadcastScoped(
              "command",
              {
                ...cmdCreated.record,
                status: finalCmdStatus,
                propriedade_id: ackedAlert.propriedade_id,
              },
              { propriedadeId: ackedAlert.propriedade_id, ativoId: ackedAlert.ativo_id }
            );
          }
        }

        broadcastScoped(
          "alert",
          {
            action: "acknowledged",
            alert_id: alertId,
            propriedade_id: ackedAlert.propriedade_id,
            user_id: authCtx.user.user_id,
          },
          { alert: ackedAlert }
        );
        sendJson(
          res,
          HTTP_OK,
          {
            alert_id: alertId,
            status: "ciente",
            user_id: authCtx.user.user_id,
            command_dispatched: commandDispatched,
          },
          config.corsOrigin,
          rateHeaders
        );
      },
    },
  ];
}
