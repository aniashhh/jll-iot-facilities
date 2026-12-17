import {
  HTTP_CREATED,
  HTTP_OK,
  HTTP_UNAUTHORIZED,
  readJsonBody,
  sendJson,
} from "../httpUtils.js";

/**
 * Rotas de autenticação, sessão e gestão de usuários (RF012, RF013, RF029, RN18, RN19, RNF16, RNF17).
 */
export function createAuthRoutes(ctx) {
  const { config, authRepository, guards, nowFn } = ctx;

  return [
    {
      pattern: "/api/auth/login",
      methods: ["POST"],
      methodError: "Use POST para autenticar.",
      async handler({ req, res, pathname, method, clientIp, rateHeaders }) {
        const parsedBody = await readJsonBody(req);
        if (!parsedBody.ok) {
          sendJson(res, parsedBody.statusCode, { error: parsedBody.error }, config.corsOrigin, rateHeaders);
          return;
        }

        const identifier = parsedBody.body?.user_id || parsedBody.body?.email || parsedBody.body?.login || "";
        const password = parsedBody.body?.senha || parsedBody.body?.password || "";
        const authResult = authRepository.authenticate(identifier, password, nowFn());

        if (!authResult.ok) {
          authRepository.recordAccessDenied({
            origin: clientIp,
            method,
            path: pathname,
            userId: typeof identifier === "string" && identifier.trim() ? identifier.trim() : null,
            reason: authResult.reason,
          });
          sendJson(res, HTTP_UNAUTHORIZED, { error: authResult.reason }, config.corsOrigin, rateHeaders);
          return;
        }

        sendJson(
          res,
          HTTP_OK,
          {
            token_type: "Bearer",
            access_token: authResult.token,
            expires_at: authResult.expiresAt,
            idle_timeout_minutes: config.security.sessionIdleTimeoutMin,
            user: authResult.user,
          },
          config.corsOrigin,
          rateHeaders
        );
      },
    },
    {
      pattern: "/api/auth/logout",
      methods: ["POST"],
      methodError: "Use POST para encerrar sessão.",
      handler({ req, res, url, rateHeaders }) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;
        authRepository.revokeSession(authCtx.token);
        sendJson(res, HTTP_OK, { status: "logged_out" }, config.corsOrigin, rateHeaders);
      },
    },
    {
      pattern: "/api/auth/me",
      methods: ["GET"],
      handler({ req, res, url, rateHeaders }) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;
        sendJson(
          res,
          HTTP_OK,
          { user: authCtx.user, expires_at: authCtx.expiresAt },
          config.corsOrigin,
          rateHeaders
        );
      },
    },
    {
      pattern: "/api/users",
      methods: ["GET", "POST"],
      async handler({ req, res, url, method, rateHeaders }) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;
        if (!guards.requireRole(req, res, url, authCtx, ["administrador"], rateHeaders)) return;

        if (method === "GET") {
          const users = authRepository.listUsers();
          sendJson(res, HTTP_OK, { count: users.length, users }, config.corsOrigin, rateHeaders);
          return;
        }

        const parsedBody = await readJsonBody(req);
        if (!parsedBody.ok) {
          sendJson(res, parsedBody.statusCode, { error: parsedBody.error }, config.corsOrigin, rateHeaders);
          return;
        }
        const created = authRepository.createUser(parsedBody.body);
        if (!created.ok) {
          sendJson(res, created.statusCode, { error: created.reason }, config.corsOrigin, rateHeaders);
          return;
        }
        sendJson(res, HTTP_CREATED, { user: created.user }, config.corsOrigin, rateHeaders);
      },
    },
    {
      pattern: /^\/api\/users\/([^/]+)$/,
      methods: ["PATCH"],
      methodError: "Use PATCH para atualizar usuário.",
      async handler({ req, res, url, rateHeaders }, match) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders);
        if (!authCtx) return;
        if (!guards.requireRole(req, res, url, authCtx, ["administrador"], rateHeaders)) return;

        const parsedBody = await readJsonBody(req);
        if (!parsedBody.ok) {
          sendJson(res, parsedBody.statusCode, { error: parsedBody.error }, config.corsOrigin, rateHeaders);
          return;
        }
        const targetUserId = decodeURIComponent(match[1]);
        const updated = authRepository.updateUser(targetUserId, parsedBody.body);
        if (!updated.ok) {
          sendJson(res, updated.statusCode, { error: updated.reason }, config.corsOrigin, rateHeaders);
          return;
        }
        sendJson(res, HTTP_OK, { user: updated.user }, config.corsOrigin, rateHeaders);
      },
    },
  ];
}
