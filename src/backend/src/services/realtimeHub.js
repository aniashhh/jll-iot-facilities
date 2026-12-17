import { resolveCorsHeaders } from "../http/httpUtils.js";

/**
 * Hub de eventos em tempo real via Server-Sent Events (SSE) para o dashboard (RF014, RF022, RN18).
 * - Respeita teto máximo de conexões simultâneas (503 ao exceder).
 * - Envia heartbeat periódico (: ping) para manter conexões vivas e limpar sockets mortos.
 * - Filtra cada evento por perfil e escopo do usuário conectado, garantindo que cada cliente
 *   receba somente eventos dos prédios/ativos e tipos permitidos para o seu perfil (RN18/RNF16).
 */
export class RealtimeHub {
  /**
   * @param {{ maxClients?: number, heartbeatMs?: number }} [options]
   */
  constructor(options = {}) {
    this.maxClients = options.maxClients || 50;
    this.heartbeatMs = options.heartbeatMs ?? 25_000;

    /** @type {Set<{ res: import('node:http').ServerResponse, userId: string, perfil: string }>} */
    this.clients = new Set();

    /** @type {NodeJS.Timeout | null} */
    this.heartbeatTimer = null;
    if (this.heartbeatMs > 0) {
      this.heartbeatTimer = setInterval(() => this.sendHeartbeat(), this.heartbeatMs);
      if (typeof this.heartbeatTimer.unref === "function") {
        this.heartbeatTimer.unref();
      }
    }
  }

  /**
   * Registra um cliente SSE autenticado respeitando o teto máximo de conexões simultâneas.
   *
   * @param {import('node:http').IncomingMessage} req Requisição HTTP.
   * @param {import('node:http').ServerResponse} res Resposta HTTP.
   * @param {string} corsOrigin Origem CORS configurada.
   * @param {{ user_id: string, perfil: string }} user Usuário autenticado dono desta conexão SSE.
   * @returns {{ accepted: boolean, activeClients: number, maxClients: number }}
   */
  subscribe(req, res, corsOrigin, user) {
    if (this.clients.size >= this.maxClients) {
      return {
        accepted: false,
        activeClients: this.clients.size,
        maxClients: this.maxClients,
      };
    }

    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
      ...resolveCorsHeaders(corsOrigin, req.headers.origin),
    });

    res.write(
      `event: connected\ndata: ${JSON.stringify({
        status: "connected",
        user_id: user?.user_id || null,
        perfil: user?.perfil || null,
        heartbeat_ms: this.heartbeatMs,
        timestamp: new Date().toISOString(),
      })}\n\n`
    );

    const client = {
      res,
      userId: user?.user_id || "",
      perfil: user?.perfil || "",
    };
    this.clients.add(client);

    const cleanup = () => {
      this.clients.delete(client);
    };
    req.on("close", cleanup);
    res.on("error", cleanup);

    return {
      accepted: true,
      activeClients: this.clients.size,
      maxClients: this.maxClients,
    };
  }

  /**
   * Envia comentário SSE (: ping) a todos os clientes ativos para manter a conexão viva
   * e descartar conexões mortas automaticamente.
   */
  sendHeartbeat() {
    if (this.clients.size === 0) {
      return;
    }

    const pingFrame = `: ping ${new Date().toISOString()}\n\n`;
    for (const client of this.clients) {
      try {
        if (client.res.writableEnded || client.res.destroyed) {
          this.clients.delete(client);
          continue;
        }
        client.res.write(pingFrame);
      } catch {
        this.clients.delete(client);
      }
    }
  }

  /**
   * Publica um evento nomeado somente para os clientes SSE autorizados pelo filtro de perfil/escopo.
   *
   * @param {string} eventName Nome do evento ('telemetry', 'alert', 'device_status', 'command').
   * @param {object} payload Dados serializáveis em JSON.
   * @param {((client: { res: import('node:http').ServerResponse, userId: string, perfil: string }) => boolean | 'disconnect') | null} [filterFn]
   */
  broadcast(eventName, payload, filterFn = null) {
    if (this.clients.size === 0) {
      return;
    }

    const frame = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const client of this.clients) {
      try {
        if (client.res.writableEnded || client.res.destroyed) {
          this.clients.delete(client);
          continue;
        }

        if (typeof filterFn === "function") {
          const decision = filterFn(client);
          if (decision === "disconnect") {
            this.clients.delete(client);
            try {
              client.res.end();
            } catch {
              // Ignora erro ao fechar conexão revogada.
            }
            continue;
          }
          if (!decision) {
            continue;
          }
        }

        client.res.write(frame);
      } catch {
        this.clients.delete(client);
      }
    }
  }

  /**
   * Retorna métricas atuais do hub SSE para monitoramento em /health.
   *
   * @returns {{ activeClients: number, maxClients: number, heartbeatMs: number }}
   */
  getStats() {
    return {
      activeClients: this.clients.size,
      maxClients: this.maxClients,
      heartbeatMs: this.heartbeatMs,
    };
  }

  /**
   * Encerra o timer de heartbeat e todas as conexões SSE abertas.
   */
  closeAll() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    for (const client of this.clients) {
      try {
        client.res.end();
      } catch {
        // Ignora erro ao encerrar socket já fechado.
      }
    }
    this.clients.clear();
  }
}

/**
 * Cria função compartilhada de broadcast SSE com filtragem por perfil e escopo (RN18/RNF16),
 * usada de forma idêntica pelas rotas HTTP, pela ponte MQTT e pelo watchdog de comunicação.
 *
 * @param {RealtimeHub} realtimeHub
 * @param {import('../repositories/authRepository.js').AuthRepository} authRepository
 */
export function createScopedBroadcaster(realtimeHub, authRepository) {
  return function broadcastScoped(eventName, payload, scope) {
    realtimeHub.broadcast(eventName, payload, (client) => {
      const freshUser = authRepository.getActiveUserWithScopes(client.userId);
      if (!freshUser) {
        return "disconnect";
      }

      if (eventName === "telemetry" || eventName === "device_status") {
        return authRepository.hasScope(freshUser, scope.propriedadeId, scope.ativoId);
      }

      if (eventName === "command") {
        if (freshUser.perfil === "analista_sustentabilidade") {
          return false;
        }
        return authRepository.hasScope(freshUser, scope.propriedadeId, scope.ativoId);
      }

      if (eventName === "alert") {
        return authRepository.canViewAlert(freshUser, scope.alert);
      }

      return false;
    });
  };
}
