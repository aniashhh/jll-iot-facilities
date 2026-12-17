import { HTTP_SERVICE_UNAVAILABLE, sendJson } from "../httpUtils.js";

/**
 * Rota de streaming em tempo real via Server-Sent Events (RF014, RF022).
 */
export function createStreamRoutes(ctx) {
  const { config, realtimeHub, guards } = ctx;

  return [
    {
      pattern: "/api/stream",
      methods: ["GET"],
      handler({ req, res, url, rateHeaders }) {
        const authCtx = guards.requireAuth(req, res, url, rateHeaders, { allowQueryToken: true });
        if (!authCtx) return;

        const sub = realtimeHub.subscribe(req, res, config.corsOrigin, authCtx.user);
        if (!sub.accepted) {
          sendJson(
            res,
            HTTP_SERVICE_UNAVAILABLE,
            {
              error: "Limite máximo de conexões SSE simultâneas atingido.",
              active_clients: sub.activeClients,
              max_clients: sub.maxClients,
            },
            config.corsOrigin,
            rateHeaders
          );
        }
      },
    },
  ];
}
