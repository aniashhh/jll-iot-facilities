import { safeEqual } from "../security/password.js";
import {
  HTTP_FORBIDDEN,
  HTTP_UNAUTHORIZED,
  extractBearerToken,
  getClientIp,
  sendJson,
} from "./httpUtils.js";

/**
 * Cria os guardas de autenticação, RBAC, escopo e ingestão técnica reutilizados pelos módulos de rotas.
 *
 * @param {{
 *   config: object,
 *   authRepository: import('../repositories/authRepository.js').AuthRepository,
 *   nowFn: () => number
 * }} deps
 */
export function createAuthGuards({ config, authRepository, nowFn }) {
  /**
   * Valida sessão Bearer obrigatória; registra acesso_negado em caso de falha (RF012, RNF16).
   */
  function requireAuth(req, res, url, rateHeaders, options = {}) {
    const { allowQueryToken = false } = options;
    const token = extractBearerToken(req, url, allowQueryToken);
    const ip = getClientIp(req);

    const session = authRepository.validateSession(token, nowFn());
    if (!session.ok) {
      authRepository.recordAccessDenied({
        origin: ip,
        method: req.method,
        path: url.pathname,
        reason: session.reason,
      });
      sendJson(res, HTTP_UNAUTHORIZED, { error: session.reason }, config.corsOrigin, rateHeaders);
      return null;
    }

    return { user: session.user, token, expiresAt: session.expiresAt };
  }

  /**
   * Exige um dos perfis permitidos; registra acesso_negado em caso de 403 (RF013, RN18, RNF16).
   */
  function requireRole(req, res, url, authCtx, allowedRoles, rateHeaders) {
    if (!allowedRoles.includes(authCtx.user.perfil)) {
      const reason = `Perfil '${authCtx.user.perfil}' sem permissão para esta operação (RN18).`;
      authRepository.recordAccessDenied({
        origin: getClientIp(req),
        method: req.method,
        path: url.pathname,
        userId: authCtx.user.user_id,
        reason,
      });
      sendJson(res, HTTP_FORBIDDEN, { error: reason }, config.corsOrigin, rateHeaders);
      return false;
    }
    return true;
  }

  /**
   * Exige acesso de escopo sobre (propriedade_id, ativo_id); registra acesso_negado em caso de 403 (RN18, RNF16).
   */
  function requireScope(req, res, url, authCtx, propriedadeId, ativoId, rateHeaders) {
    if (!authRepository.hasScope(authCtx.user, propriedadeId, ativoId)) {
      const reason = `Usuário '${authCtx.user.user_id}' fora do escopo autorizado para esta propriedade/ativo (RN18/RNF16).`;
      authRepository.recordAccessDenied({
        origin: getClientIp(req),
        method: req.method,
        path: url.pathname,
        userId: authCtx.user.user_id,
        reason,
      });
      sendJson(res, HTTP_FORBIDDEN, { error: reason }, config.corsOrigin, rateHeaders);
      return false;
    }
    return true;
  }

  /**
   * Autoriza ingestão técnica via X-Ingest-Key dedicada (RN19) OU usuário administrador autenticado.
   */
  function authorizeIngest(req, res, url, rateHeaders) {
    const ingestKeyHeader = req.headers["x-ingest-key"];
    const configuredKey = config.security?.ingestApiKey || "";

    if (typeof ingestKeyHeader === "string" && ingestKeyHeader.trim()) {
      if (configuredKey && safeEqual(ingestKeyHeader.trim(), configuredKey)) {
        return { mode: "ingest_key", actor: "ingest-key" };
      }
      authRepository.recordAccessDenied({
        origin: getClientIp(req),
        method: req.method,
        path: url.pathname,
        reason: "Chave X-Ingest-Key inválida (RN19).",
      });
      sendJson(res, HTTP_UNAUTHORIZED, { error: "Chave X-Ingest-Key inválida." }, config.corsOrigin, rateHeaders);
      return null;
    }

    const authCtx = requireAuth(req, res, url, rateHeaders);
    if (!authCtx) return null;
    if (!requireRole(req, res, url, authCtx, ["administrador"], rateHeaders)) return null;
    return { mode: "admin", actor: authCtx.user.user_id };
  }

  return { requireAuth, requireRole, requireScope, authorizeIngest };
}
