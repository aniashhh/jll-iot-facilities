import {
  HTTP_BAD_REQUEST,
  HTTP_CREATED,
  HTTP_FORBIDDEN,
  HTTP_NOT_FOUND,
  HTTP_OK,
  buildBaseHeaders,
  readJsonBody,
  sendJson,
} from "../httpUtils.js";

/**
 * Rotas de propriedades (prédios), perfil/planta persistida, regras de alerta e relatórios ESG/CSV.
 * Implementa RF010, RF011, RF016, RF017, RF019, RF027, RF028, RF035, RN05, RN06, RN18 e RN21.
 */
export function createPropertyRoutes(ctx) {
  const { config, propertyRepository, authRepository, guards } = ctx;

  function hasAnyPropertyAccess(user, propertyId, detail) {
    return (
      authRepository.hasScope(user, propertyId, null) ||
      detail.ativos.some((a) => authRepository.hasScope(user, propertyId, a.id))
    );
  }

  return [
    {
      pattern: "/api/properties",
      methods: ["GET"],
      handler({ req, res, url, rateHeaders }) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;

        const properties = propertyRepository.listPropertiesForUser(authCtx.user, authRepository);
        sendJson(res, HTTP_OK, { count: properties.length, properties }, config.corsOrigin, rateHeaders);
      },
    },
    {
      pattern: /^\/api\/properties\/([^/]+)\/profile$/,
      methods: ["GET", "PUT"],
      async handler({ req, res, url, pathname, method, clientIp, rateHeaders }, match) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;

        const rawId = decodeURIComponent(match[1]);
        const propertyId = propertyRepository.resolvePropertyId(rawId);
        const detail = propertyId ? propertyRepository.getPropertyDetail(propertyId) : null;
        if (!detail) {
          sendJson(res, HTTP_NOT_FOUND, { error: `Propriedade '${rawId}' não encontrada.` }, config.corsOrigin, rateHeaders);
          return;
        }

        if (method === "GET") {
          if (!hasAnyPropertyAccess(authCtx.user, propertyId, detail)) {
            const reason = `Usuário '${authCtx.user.user_id}' fora do escopo autorizado para o perfil da propriedade #${propertyId} (RN18/RNF16).`;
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

          const profileData = propertyRepository.getPropertyProfile(propertyId);
          sendJson(res, HTTP_OK, profileData, config.corsOrigin, rateHeaders);
          return;
        }

        if (!guards.requireRole(req, res, url, authCtx, ["gestor", "administrador"], rateHeaders)) return;
        if (!guards.requireScope(req, res, url, authCtx, propertyId, null, rateHeaders)) return;

        const parsedBody = await readJsonBody(req);
        if (!parsedBody.ok) {
          sendJson(res, parsedBody.statusCode, { error: parsedBody.error }, config.corsOrigin, rateHeaders);
          return;
        }

        const profilePayload =
          parsedBody.body && typeof parsedBody.body === "object" && parsedBody.body.profile
            ? parsedBody.body.profile
            : parsedBody.body;

        const saved = propertyRepository.savePropertyProfile(propertyId, profilePayload, authCtx.user.user_id);
        if (!saved.ok) {
          sendJson(res, saved.statusCode, { error: saved.reason }, config.corsOrigin, rateHeaders);
          return;
        }
        sendJson(res, HTTP_OK, saved, config.corsOrigin, rateHeaders);
      },
    },
    {
      pattern: /^\/api\/properties\/([^/]+)\/rules$/,
      methods: ["GET", "POST"],
      async handler({ req, res, url, pathname, method, clientIp, rateHeaders }, match) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;

        const rawId = decodeURIComponent(match[1]);
        const propertyId = propertyRepository.resolvePropertyId(rawId);
        const detail = propertyId ? propertyRepository.getPropertyDetail(propertyId) : null;
        if (!detail) {
          sendJson(res, HTTP_NOT_FOUND, { error: `Propriedade #${rawId} não encontrada.` }, config.corsOrigin, rateHeaders);
          return;
        }

        if (method === "GET") {
          if (!hasAnyPropertyAccess(authCtx.user, propertyId, detail)) {
            authRepository.recordAccessDenied({
              origin: clientIp,
              method,
              path: pathname,
              userId: authCtx.user.user_id,
              reason: `Usuário fora do escopo da propriedade #${propertyId} (RN18).`,
            });
            sendJson(res, HTTP_FORBIDDEN, { error: "Sem permissão para esta propriedade." }, config.corsOrigin, rateHeaders);
            return;
          }
          const rules = propertyRepository
            .listRulesByProperty(propertyId)
            .filter((r) => authRepository.hasScope(authCtx.user, propertyId, r.ativo_id));
          sendJson(res, HTTP_OK, { count: rules.length, rules }, config.corsOrigin, rateHeaders);
          return;
        }

        if (!guards.requireRole(req, res, url, authCtx, ["gestor", "administrador"], rateHeaders)) return;
        if (!guards.requireScope(req, res, url, authCtx, propertyId, null, rateHeaders)) return;

        const parsedBody = await readJsonBody(req);
        if (!parsedBody.ok) {
          sendJson(res, parsedBody.statusCode, { error: parsedBody.error }, config.corsOrigin, rateHeaders);
          return;
        }
        const created = propertyRepository.createRule(propertyId, parsedBody.body);
        if (!created.ok) {
          sendJson(res, created.statusCode, { error: created.reason }, config.corsOrigin, rateHeaders);
          return;
        }
        sendJson(res, HTTP_CREATED, { rule: created.rule }, config.corsOrigin, rateHeaders);
      },
    },
    {
      pattern: /^\/api\/rules\/(\d+)$/,
      methods: ["PATCH"],
      methodError: "Use PATCH para editar regra de alerta.",
      async handler({ req, res, url, rateHeaders }, match) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;
        if (!guards.requireRole(req, res, url, authCtx, ["gestor", "administrador"], rateHeaders)) return;

        const ruleId = Number(match[1]);
        const existingRule = propertyRepository.getRuleById(ruleId);
        if (!existingRule) {
          sendJson(res, HTTP_NOT_FOUND, { error: `Regra #${ruleId} não encontrada.` }, config.corsOrigin, rateHeaders);
          return;
        }
        if (!guards.requireScope(req, res, url, authCtx, existingRule.propriedade_id, existingRule.ativo_id, rateHeaders)) return;

        const parsedBody = await readJsonBody(req);
        if (!parsedBody.ok) {
          sendJson(res, parsedBody.statusCode, { error: parsedBody.error }, config.corsOrigin, rateHeaders);
          return;
        }
        const updated = propertyRepository.updateRule(ruleId, parsedBody.body);
        if (!updated.ok) {
          sendJson(res, updated.statusCode, { error: updated.reason }, config.corsOrigin, rateHeaders);
          return;
        }
        sendJson(res, HTTP_OK, { rule: updated.rule }, config.corsOrigin, rateHeaders);
      },
    },
    {
      pattern: /^\/api\/properties\/([^/]+)\/sustainability$/,
      methods: ["GET"],
      methodError: "Use GET para consultar o relatório de sustentabilidade.",
      handler({ req, res, url, rateHeaders }, match) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;
        if (
          !guards.requireRole(
            req,
            res,
            url,
            authCtx,
            ["analista_sustentabilidade", "gestor", "administrador"],
            rateHeaders
          )
        ) {
          return;
        }

        const rawId = decodeURIComponent(match[1]);
        const propertyId = propertyRepository.resolvePropertyId(rawId);
        if (!propertyId) {
          sendJson(res, HTTP_NOT_FOUND, { error: `Propriedade '${rawId}' não encontrada.` }, config.corsOrigin, rateHeaders);
          return;
        }
        if (!guards.requireScope(req, res, url, authCtx, propertyId, null, rateHeaders)) return;

        const from = url.searchParams.get("from")?.trim() || null;
        const to = url.searchParams.get("to")?.trim() || null;
        if ((from && Number.isNaN(Date.parse(from))) || (to && Number.isNaN(Date.parse(to)))) {
          sendJson(res, HTTP_BAD_REQUEST, { error: "Parâmetros 'from' e 'to' devem ser datas ISO-8601 válidas." }, config.corsOrigin, rateHeaders);
          return;
        }

        const report = propertyRepository.getSustainabilityReport(propertyId, { from, to });
        if (!report) {
          sendJson(res, HTTP_NOT_FOUND, { error: `Propriedade #${propertyId} não encontrada.` }, config.corsOrigin, rateHeaders);
          return;
        }
        sendJson(res, HTTP_OK, report, config.corsOrigin, rateHeaders);
      },
    },
    {
      pattern: /^\/api\/properties\/([^/]+)\/export\.csv$/,
      methods: ["GET"],
      methodError: "Use GET para exportar CSV.",
      handler({ req, res, url, rateHeaders }, match) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;
        if (
          !guards.requireRole(
            req,
            res,
            url,
            authCtx,
            ["analista_sustentabilidade", "gestor", "administrador"],
            rateHeaders
          )
        ) {
          return;
        }

        const rawId = decodeURIComponent(match[1]);
        const propertyId = propertyRepository.resolvePropertyId(rawId);
        if (!propertyId) {
          sendJson(res, HTTP_NOT_FOUND, { error: `Propriedade '${rawId}' não encontrada.` }, config.corsOrigin, rateHeaders);
          return;
        }
        if (!guards.requireScope(req, res, url, authCtx, propertyId, null, rateHeaders)) return;

        const from = url.searchParams.get("from")?.trim() || null;
        const to = url.searchParams.get("to")?.trim() || null;
        const grandeza = url.searchParams.get("grandeza")?.trim() || null;
        const csv = propertyRepository.exportPropertyReadingsCsv(propertyId, { from, to, grandeza });
        if (csv === null) {
          sendJson(res, HTTP_NOT_FOUND, { error: `Propriedade #${propertyId} não encontrada.` }, config.corsOrigin, rateHeaders);
          return;
        }

        res.writeHead(
          HTTP_OK,
          buildBaseHeaders(config.corsOrigin, req.headers.origin, {
            ...rateHeaders,
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="propriedade-${propertyId}-leituras.csv"`,
          })
        );
        res.end(csv);
      },
    },
    {
      pattern: /^\/api\/properties\/([^/]+)$/,
      methods: ["GET", "PATCH"],
      async handler({ req, res, url, pathname, method, clientIp, rateHeaders }, match) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;

        const rawId = decodeURIComponent(match[1]);
        const propertyId = propertyRepository.resolvePropertyId(rawId);
        const detail = propertyId ? propertyRepository.getPropertyDetail(propertyId) : null;
        if (!detail) {
          sendJson(res, HTTP_NOT_FOUND, { error: `Propriedade #${rawId} não encontrada.` }, config.corsOrigin, rateHeaders);
          return;
        }

        if (!hasAnyPropertyAccess(authCtx.user, propertyId, detail)) {
          const reason = `Usuário '${authCtx.user.user_id}' fora do escopo autorizado para a propriedade #${propertyId} (RN18/RNF16).`;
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

        if (method === "GET") {
          const filteredAtivos = detail.ativos.filter((a) =>
            authRepository.hasScope(authCtx.user, propertyId, a.id)
          );
          const filteredDispositivos = detail.dispositivos.filter((d) =>
            authRepository.hasScope(authCtx.user, propertyId, d.ativo_id)
          );
          sendJson(
            res,
            HTTP_OK,
            {
              property: {
                ...detail,
                ativos: filteredAtivos,
                dispositivos: filteredDispositivos,
              },
            },
            config.corsOrigin,
            rateHeaders
          );
          return;
        }

        if (!guards.requireRole(req, res, url, authCtx, ["gestor", "administrador"], rateHeaders)) return;
        const parsedBody = await readJsonBody(req);
        if (!parsedBody.ok) {
          sendJson(res, parsedBody.statusCode, { error: parsedBody.error }, config.corsOrigin, rateHeaders);
          return;
        }
        const updated = propertyRepository.updateProperty(propertyId, parsedBody.body);
        if (!updated.ok) {
          sendJson(res, updated.statusCode, { error: updated.reason }, config.corsOrigin, rateHeaders);
          return;
        }
        sendJson(res, HTTP_OK, { property: updated.property }, config.corsOrigin, rateHeaders);
      },
    },
  ];
}
