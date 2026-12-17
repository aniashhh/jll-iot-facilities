export const MAX_BODY_BYTES = 64 * 1024; // 64 KB — proteção contra payloads abusivos

export const HTTP_OK = 200;
export const HTTP_CREATED = 201;
export const HTTP_NO_CONTENT = 204;
export const HTTP_BAD_REQUEST = 400;
export const HTTP_UNAUTHORIZED = 401;
export const HTTP_FORBIDDEN = 403;
export const HTTP_NOT_FOUND = 404;
export const HTTP_METHOD_NOT_ALLOWED = 405;
export const HTTP_PAYLOAD_TOO_LARGE = 413;
export const HTTP_UNPROCESSABLE = 422;
export const HTTP_TOO_MANY_REQUESTS = 429;
export const HTTP_INTERNAL_ERROR = 500;
export const HTTP_SERVICE_UNAVAILABLE = 503;

/**
 * Resolve os cabeçalhos CORS da resposta: devolve a origem da requisição só quando ela está na lista permitida.
 *
 * @param {string} corsOrigin Origem permitida ou lista separada por vírgula (CORS_ORIGIN).
 * @param {string} [requestOrigin] Cabeçalho Origin enviado pelo navegador.
 * @returns {Record<string, string>}
 */
export function resolveCorsHeaders(corsOrigin, requestOrigin) {
  if (corsOrigin === "*") {
    return { "Access-Control-Allow-Origin": "*" };
  }
  const allowedOrigins = corsOrigin.split(",").map((origin) => origin.trim().replace(/\/+$/, ""));
  return requestOrigin && allowedOrigins.includes(requestOrigin)
    ? { "Access-Control-Allow-Origin": requestOrigin, Vary: "Origin" }
    : { Vary: "Origin" };
}

/**
 * Monta cabeçalhos de segurança HTTP e CORS padrão para todas as respostas (RNF15/RNF16).
 *
 * @param {string} corsOrigin
 * @param {string | undefined} requestOrigin
 * @param {Record<string, string | number>} [extraHeaders]
 */
export function buildBaseHeaders(corsOrigin, requestOrigin, extraHeaders = {}) {
  return {
    ...resolveCorsHeaders(corsOrigin, requestOrigin),
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Ingest-Key",
    "Access-Control-Expose-Headers": "X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset, Retry-After",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Cache-Control": "no-store",
    ...extraHeaders,
  };
}

/**
 * Envia uma resposta JSON padronizada com cabeçalhos de segurança, CORS e Rate Limiting.
 */
export function sendJson(res, statusCode, body, corsOrigin, extraHeaders = {}) {
  res.writeHead(
    statusCode,
    buildBaseHeaders(corsOrigin, res.req?.headers.origin, {
      "Content-Type": "application/json; charset=utf-8",
      ...extraHeaders,
    })
  );
  res.end(JSON.stringify(body));
}

/**
 * Extrai identificador do cliente (IP) para controle de taxa e auditoria.
 *
 * @param {import('node:http').IncomingMessage} req
 * @returns {string}
 */
export function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

/**
 * Extrai token Bearer do cabeçalho Authorization ou do parâmetro ?token= (para EventSource SSE).
 *
 * @param {import('node:http').IncomingMessage} req
 * @param {URL} url
 * @param {boolean} [allowQueryToken=false]
 * @returns {string | null}
 */
export function extractBearerToken(req, url, allowQueryToken = false) {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  if (allowQueryToken) {
    const queryToken = url.searchParams.get("token")?.trim();
    if (queryToken) return queryToken;
  }
  return null;
}

/**
 * Lê e faz parse seguro do corpo JSON de uma requisição HTTP.
 */
export function readJsonBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    let totalBytes = 0;
    let aborted = false;

    req.on("data", (chunk) => {
      if (aborted) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        aborted = true;
        resolve({
          ok: false,
          statusCode: HTTP_PAYLOAD_TOO_LARGE,
          error: "Payload excede o limite máximo de 64 KB.",
        });
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (aborted) return;
      const raw = Buffer.concat(chunks).toString("utf-8").trim();
      if (!raw) {
        resolve({ ok: false, statusCode: HTTP_BAD_REQUEST, error: "Corpo JSON obrigatório." });
        return;
      }
      try {
        resolve({ ok: true, body: JSON.parse(raw) });
      } catch {
        resolve({ ok: false, statusCode: HTTP_BAD_REQUEST, error: "JSON malformado no corpo da requisição." });
      }
    });

    req.on("error", () => {
      if (!aborted) {
        resolve({ ok: false, statusCode: HTTP_BAD_REQUEST, error: "Erro ao ler o corpo da requisição." });
      }
    });
  });
}

/**
 * Determina a categoria de rate limiting para a rota/método atual.
 *
 * @param {string} method
 * @param {string} pathname
 * @returns {'auth' | 'write' | 'read'}
 */
export function resolveRateLimitCategory(method, pathname) {
  if (pathname === "/api/auth/login") {
    return "auth";
  }
  if (method === "POST" || method === "PATCH" || method === "PUT" || method === "DELETE") {
    return "write";
  }
  return "read";
}
