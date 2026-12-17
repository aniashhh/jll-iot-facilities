import { createScopedBroadcaster } from "../services/realtimeHub.js";
import { createAuthGuards } from "./authGuards.js";
import {
  HTTP_INTERNAL_ERROR,
  HTTP_METHOD_NOT_ALLOWED,
  HTTP_NOT_FOUND,
  HTTP_NO_CONTENT,
  HTTP_TOO_MANY_REQUESTS,
  buildBaseHeaders,
  getClientIp,
  resolveRateLimitCategory,
  sendJson,
} from "./httpUtils.js";
import { createAlertRoutes } from "./routes/alertRoutes.js";
import { createAuthRoutes } from "./routes/authRoutes.js";
import { createDeviceRoutes } from "./routes/deviceRoutes.js";
import { createPropertyRoutes } from "./routes/propertyRoutes.js";
import { createStreamRoutes } from "./routes/streamRoutes.js";
import { createSystemRoutes } from "./routes/systemRoutes.js";

export { sendJson };

const AVAILABLE_ENDPOINTS = [
  "GET /health",
  "POST /api/auth/login",
  "POST /api/auth/logout",
  "GET /api/auth/me",
  "GET /api/users",
  "POST /api/users",
  "PATCH /api/users/:userId",
  "GET /api/db/status",
  "GET /api/stream",
  "GET /api/properties",
  "GET /api/properties/:propertyId",
  "PATCH /api/properties/:propertyId",
  "GET /api/properties/:propertyId/profile",
  "PUT /api/properties/:propertyId/profile",
  "GET /api/properties/:propertyId/rules",
  "POST /api/properties/:propertyId/rules",
  "PATCH /api/rules/:ruleId",
  "GET /api/properties/:propertyId/sustainability",
  "GET /api/properties/:propertyId/export.csv",
  "GET /api/devices",
  "GET /api/devices/:deviceId",
  "GET /api/devices/:deviceId/latest",
  "GET /api/devices/:deviceId/readings",
  "PATCH /api/devices/:deviceId/status",
  "GET /api/devices/:deviceId/commands",
  "POST /api/devices/:deviceId/commands",
  "POST /api/telemetry",
  "GET /api/alerts",
  "PATCH /api/alerts/:alertId/assign",
  "POST /api/alerts/:alertId/ack",
  "GET /api/events",
  "GET /api/rejected-messages",
];

/**
 * Testa se o pathname atual casa com o padrão de uma entrada da tabela de rotas.
 *
 * @param {string | RegExp} pattern
 * @param {string} pathname
 * @returns {RegExpMatchArray | true | null}
 */
function matchRoutePattern(pattern, pathname) {
  if (typeof pattern === "string") {
    return pattern === pathname ? true : null;
  }
  return pathname.match(pattern);
}

/**
 * Cria o despachante HTTP completo (REST + SSE + Auth/RBAC + Rate Limiting) organizado por tabela de rotas
 * modulares por domínio (Card #227).
 */
export function createRequestHandler(deps) {
  const {
    config,
    telemetryRepository,
    alertRepository,
    commandRepository,
    propertyRepository,
    authRepository,
    alertRuleEngine,
    realtimeHub,
    rateLimiter,
    commandDispatcher = null,
    mqttBridge = null,
    watchdog = null,
    broadcastScoped: injectedBroadcaster = null,
    nowFn = () => Date.now(),
  } = deps;

  const broadcastScoped =
    injectedBroadcaster || createScopedBroadcaster(realtimeHub, authRepository);

  const guards = createAuthGuards({ config, authRepository, nowFn });

  const routeContext = {
    config,
    telemetryRepository,
    alertRepository,
    commandRepository,
    propertyRepository,
    authRepository,
    alertRuleEngine,
    realtimeHub,
    commandDispatcher,
    mqttBridge,
    watchdog,
    broadcastScoped,
    guards,
    nowFn,
  };

  const routeTable = [
    ...createSystemRoutes(routeContext),
    ...createAuthRoutes(routeContext),
    ...createStreamRoutes(routeContext),
    ...createPropertyRoutes(routeContext),
    ...createDeviceRoutes(routeContext),
    ...createAlertRoutes(routeContext),
  ];

  return async function handleRequest(req, res) {
    let rateHeaders = {}; // Preenchido após o Rate Limiting; reaproveitado na resposta 500
    try {
      const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
      const pathname = url.pathname.replace(/\/+$/, "") || "/";
      const method = req.method || "GET";

      if (method === "OPTIONS") {
        res.writeHead(HTTP_NO_CONTENT, buildBaseHeaders(config.corsOrigin, req.headers.origin));
        res.end();
        return;
      }

      // Rate Limiting por IP + categoria de rota
      const clientIp = getClientIp(req);
      const rateCategory = resolveRateLimitCategory(method, pathname);
      const rateResult = rateLimiter.consume(clientIp, rateCategory, nowFn());
      rateHeaders = {
        "X-RateLimit-Limit": rateResult.limit,
        "X-RateLimit-Remaining": rateResult.remaining,
        "X-RateLimit-Reset": rateResult.resetAtSec,
      };

      if (!rateResult.allowed) {
        sendJson(
          res,
          HTTP_TOO_MANY_REQUESTS,
          {
            error: "Limite de requisições excedido. Aguarde antes de tentar novamente.",
            category: rateCategory,
            retry_after_seconds: rateResult.retryAfterSec,
          },
          config.corsOrigin,
          { ...rateHeaders, "Retry-After": rateResult.retryAfterSec }
        );
        return;
      }

      const reqCtx = { req, res, url, pathname, method, clientIp, rateHeaders };

      for (const route of routeTable) {
        const match = matchRoutePattern(route.pattern, pathname);
        if (!match) continue;

        if (route.methods && !route.methods.includes(method)) {
          sendJson(
            res,
            HTTP_METHOD_NOT_ALLOWED,
            { error: route.methodError || "Método não permitido." },
            config.corsOrigin,
            rateHeaders
          );
          return;
        }

        await route.handler(reqCtx, match === true ? null : match);
        return;
      }

      sendJson(
        res,
        HTTP_NOT_FOUND,
        {
          error: "Rota não encontrada.",
          available_endpoints: AVAILABLE_ENDPOINTS,
        },
        config.corsOrigin,
        rateHeaders
      );
    } catch (err) {
      console.error("[http] erro interno:", err); // O detalhe fica só no log do servidor, nunca na resposta
      sendJson(
        res,
        HTTP_INTERNAL_ERROR,
        { error: "Erro interno no servidor." },
        config.corsOrigin,
        rateHeaders
      );
    }
  };
}
