/**
 * Controlador de taxa de requisições (Rate Limiter) por chave (IP/usuário + categoria de rota).
 * Protege o backend contra loops no frontend, abusos e tentativas de força bruta no login.
 */
export class RateLimiter {
  /**
   * @param {{ windowMs?: number, readMax?: number, writeMax?: number, authMax?: number }} [options]
   */
  constructor(options = {}) {
    this.windowMs = options.windowMs || 60_000;
    this.limits = {
      read: options.readMax || 120,
      write: options.writeMax || 30,
      auth: options.authMax || 10,
    };

    /** @type {Map<string, { count: number, resetAtMs: number }>} */
    this.buckets = new Map();
  }

  /**
   * Consome 1 cota na janela atual para o par (clientKey, category).
   *
   * @param {string} clientKey Identificador do cliente (ex.: IP ou user_id).
   * @param {'read' | 'write' | 'auth'} category Categoria de limite da rota.
   * @param {number} [nowMs=Date.now()] Timestamp atual em ms.
   * @returns {{ allowed: boolean, limit: number, remaining: number, resetAtSec: number, retryAfterSec: number }}
   */
  consume(clientKey, category, nowMs = Date.now()) {
    const limit = this.limits[category] ?? this.limits.read;
    const key = `${category}:${clientKey}`;

    this.pruneIfNeeded(nowMs);

    let entry = this.buckets.get(key);
    if (!entry || nowMs >= entry.resetAtMs) {
      entry = { count: 0, resetAtMs: nowMs + this.windowMs };
      this.buckets.set(key, entry);
    }

    entry.count += 1;
    const allowed = entry.count <= limit;
    const remaining = Math.max(0, limit - entry.count);
    const resetAtSec = Math.ceil(entry.resetAtMs / 1000);
    const retryAfterSec = allowed ? 0 : Math.max(1, Math.ceil((entry.resetAtMs - nowMs) / 1000));

    return { allowed, limit, remaining, resetAtSec, retryAfterSec };
  }

  /**
   * Remove entradas expiradas quando o mapa cresce, evitando crescimento ilimitado de memória.
   *
   * @param {number} nowMs
   */
  pruneIfNeeded(nowMs) {
    if (this.buckets.size < 500) {
      return;
    }
    for (const [key, entry] of this.buckets.entries()) {
      if (nowMs >= entry.resetAtMs) {
        this.buckets.delete(key);
      }
    }
  }
}
