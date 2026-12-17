import {
  generateSessionToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from "../security/password.js";
import { isValidUserId, USER_ID_FORMAT_MESSAGE } from "../validators/commandValidator.js";

export const VALID_PROFILES = new Set([
  "tecnico",
  "gestor",
  "analista_sustentabilidade",
  "administrador",
]);
const VALID_PROFILES_MESSAGE =
  "Campo 'perfil' deve ser 'tecnico', 'gestor', 'analista_sustentabilidade' ou 'administrador'.";
const MS_PER_MINUTE = 60_000;

/**
 * Repositório de autenticação, sessões com timeout por inatividade (30 min),
 * controle de acesso por perfil/escopo (RBAC) e auditoria de acessos negados.
 * Implementa RF012, RF013, RF023, RF029, RN18, RN19, RNF16 e RNF17.
 */
export class AuthRepository {
  /**
   * @param {import('node:sqlite').DatabaseSync} db Conexão SQLite inicializada.
   * @param {{ sessionIdleTimeoutMin?: number }} [options]
   */
  constructor(db, options = {}) {
    this.db = db;
    this.sessionIdleTimeoutMs = (options.sessionIdleTimeoutMin || 30) * MS_PER_MINUTE;

    this.stmtFindUserByLogin = db.prepare(`
      SELECT user_id, nome, email, senha_hash, perfil, ativo, created_at
      FROM usuarios
      WHERE user_id = ? OR LOWER(email) = LOWER(?)
      LIMIT 1
    `);
    this.stmtFindUserById = db.prepare(`
      SELECT user_id, nome, email, perfil, ativo, created_at
      FROM usuarios
      WHERE user_id = ?
    `);
    this.stmtListScopesByUser = db.prepare(`
      SELECT propriedade_id, ativo_id
      FROM usuario_escopos
      WHERE user_id = ?
    `);
    this.stmtInsertSession = db.prepare(`
      INSERT INTO sessoes (token_hash, user_id, criada_em, ultimo_uso_em, expira_em, revogada)
      VALUES (?, ?, ?, ?, ?, 0)
    `);
    this.stmtFindSession = db.prepare(`
      SELECT s.token_hash, s.user_id, s.criada_em, s.ultimo_uso_em, s.expira_em, s.revogada,
             u.nome, u.email, u.perfil, u.ativo
      FROM sessoes s
      JOIN usuarios u ON u.user_id = s.user_id
      WHERE s.token_hash = ?
    `);
    this.stmtTouchSession = db.prepare(`
      UPDATE sessoes
      SET ultimo_uso_em = ?, expira_em = ?
      WHERE token_hash = ?
    `);
    this.stmtRevokeSession = db.prepare(`
      UPDATE sessoes
      SET revogada = 1
      WHERE token_hash = ?
    `);
    this.stmtRevokeAllUserSessions = db.prepare(`
      UPDATE sessoes
      SET revogada = 1
      WHERE user_id = ? AND revogada = 0
    `);
    this.stmtInsertEvent = db.prepare(`
      INSERT INTO eventos_sistema (tipo, origem, referencia_id, detalhes_json)
      VALUES (?, ?, ?, ?)
    `);
  }

  /**
   * Registra uma tentativa de acesso negado em eventos_sistema (RF023, RN18, RNF16).
   *
   * @param {{ origin: string, reason: string, path: string, method?: string, userId?: string | null }} info
   */
  recordAccessDenied({ origin, reason, path, method = "", userId = null }) {
    this.stmtInsertEvent.run(
      "acesso_negado",
      origin || "http",
      userId || null,
      JSON.stringify({ method, path, user_id: userId, motivo: reason })
    );
  }

  /**
   * Autentica um usuário por user_id ou e-mail + senha (scrypt+sal) e abre sessão de 30 min (RF012, RN19, RNF16).
   *
   * @param {string} identifier user_id ou email.
   * @param {string} password Senha em texto plano.
   * @param {number} [nowMs=Date.now()] Momento atual em ms.
   * @returns {{ ok: true, token: string, expiresAt: string, user: object } | { ok: false, reason: string }}
   */
  authenticate(identifier, password, nowMs = Date.now()) {
    if (typeof identifier !== "string" || !identifier.trim() || typeof password !== "string" || !password) {
      return { ok: false, reason: "Credenciais ausentes ou inválidas." };
    }

    const cleanId = identifier.trim();
    const user = this.stmtFindUserByLogin.get(cleanId, cleanId);
    if (!user) {
      return { ok: false, reason: "Usuário ou senha inválidos." };
    }

    if (user.ativo !== 1) {
      return { ok: false, reason: "Usuário desativado (RF029/RNF17)." };
    }

    if (!verifyPassword(password, user.senha_hash)) {
      return { ok: false, reason: "Usuário ou senha inválidos." };
    }

    const { token, tokenHash } = generateSessionToken();
    const nowIso = new Date(nowMs).toISOString();
    const expIso = new Date(nowMs + this.sessionIdleTimeoutMs).toISOString();

    this.stmtInsertSession.run(tokenHash, user.user_id, nowIso, nowIso, expIso);

    const escopos = this.stmtListScopesByUser.all(user.user_id);
    return {
      ok: true,
      token,
      expiresAt: expIso,
      user: {
        user_id: user.user_id,
        nome: user.nome,
        email: user.email,
        perfil: user.perfil,
        escopos,
      },
    };
  }

  /**
   * Valida um token Bearer verificando revogação, usuário ativo (RNF17) e inatividade <= 30 min (RNF16).
   * Renova a janela deslizante de 30 min a cada requisição válida.
   *
   * @param {string} rawToken Token Bearer recebido.
   * @param {number} [nowMs=Date.now()] Timestamp atual em ms.
   * @returns {{ ok: true, user: object, expiresAt: string } | { ok: false, reason: string }}
   */
  validateSession(rawToken, nowMs = Date.now()) {
    if (typeof rawToken !== "string" || !rawToken.trim()) {
      return { ok: false, reason: "Token de autenticação ausente." };
    }

    const tokenHash = hashToken(rawToken.trim());
    const session = this.stmtFindSession.get(tokenHash);
    if (!session) {
      return { ok: false, reason: "Sessão inválida ou inexistente." };
    }

    if (session.revogada === 1) {
      return { ok: false, reason: "Sessão revogada." };
    }

    // RNF17 / RF029: revogação imediata (< 1 min) quando o usuário é desativado.
    if (session.ativo !== 1) {
      this.stmtRevokeAllUserSessions.run(session.user_id);
      return { ok: false, reason: "Acesso revogado: usuário desativado." };
    }

    // RNF16: expiração após 30 min sem uso.
    const lastUsedMs = Date.parse(session.ultimo_uso_em);
    const expiresMs = Date.parse(session.expira_em);
    if (Number.isNaN(lastUsedMs) || nowMs - lastUsedMs > this.sessionIdleTimeoutMs || nowMs > expiresMs) {
      this.stmtRevokeSession.run(tokenHash);
      return { ok: false, reason: "Sessão expirada por inatividade (30 min — RNF16)." };
    }

    const nowIso = new Date(nowMs).toISOString();
    const nextExpIso = new Date(nowMs + this.sessionIdleTimeoutMs).toISOString();
    this.stmtTouchSession.run(nowIso, nextExpIso, tokenHash);

    const escopos = this.stmtListScopesByUser.all(session.user_id);
    return {
      ok: true,
      expiresAt: nextExpIso,
      user: {
        user_id: session.user_id,
        nome: session.nome,
        email: session.email,
        perfil: session.perfil,
        escopos,
      },
    };
  }

  /**
   * Encerra uma sessão específica (logout).
   *
   * @param {string} rawToken Token Bearer ativo.
   * @returns {{ revoked: boolean }}
   */
  revokeSession(rawToken) {
    if (typeof rawToken !== "string" || !rawToken.trim()) {
      return { revoked: false };
    }
    const res = this.stmtRevokeSession.run(hashToken(rawToken.trim()));
    return { revoked: res.changes > 0 };
  }

  /**
   * Retorna os IDs de prédios onde um técnico possui chamado/alerta aberto (ativo ou ciente) atribuído a ele.
   * Garante acesso sob demanda ("Ver dados do prédio" dentro do chamado) e revogação automática ao encerrar.
   *
   * @param {string} userId
   * @returns {Set<number>}
   */
  getTechnicianOpenPropertyIds(userId) {
    const rows = this.db
      .prepare(`
        SELECT DISTINCT propriedade_id
        FROM alertas
        WHERE status IN ('ativo', 'ciente')
          AND (tecnico_atribuido_id = ? OR ciente_por_user_id = ?)
      `)
      .all(userId, userId);

    return new Set(rows.map((r) => r.propriedade_id));
  }

  /**
   * Verifica se o usuário possui vínculo fixo em usuario_escopos para (propriedade_id, ativo_id).
   *
   * @param {{ escopos: Array<{ propriedade_id: number, ativo_id: number | null }> }} user
   * @param {number} propriedadeId
   * @param {number | null} [ativoId]
   * @returns {boolean}
   */
  hasFixedScope(user, propriedadeId, ativoId = null) {
    return user.escopos.some((scope) => {
      if (scope.propriedade_id !== propriedadeId) {
        return false;
      }
      if (scope.ativo_id === null) {
        return true;
      }
      return ativoId !== null && scope.ativo_id === ativoId;
    });
  }

  /**
   * Verifica se o usuário autenticado pode acessar os dados de um prédio/ativo (RF013, RN18):
   * - administrador: acesso global;
   * - gestor e analista_sustentabilidade: prédios cadastrados em usuario_escopos;
   * - tecnico: prédios/ativos que já estão no seu escopo fixo (usuario_escopos) OU qualquer prédio
   *   onde possua alerta/chamado aberto ('ativo' ou 'ciente') atribuído/assumido por ele.
   *
   * @param {{ user_id: string, perfil: string, escopos: Array<{ propriedade_id: number, ativo_id: number | null }> }} user
   * @param {number} propriedadeId
   * @param {number | null} [ativoId]
   * @returns {boolean}
   */
  hasScope(user, propriedadeId, ativoId = null) {
    if (!user) return false;
    if (user.perfil === "administrador") return true;

    if (user.perfil === "tecnico") {
      if (this.getTechnicianOpenPropertyIds(user.user_id).has(propriedadeId)) {
        return true;
      }
      return this.hasFixedScope(user, propriedadeId, ativoId);
    }

    return this.hasFixedScope(user, propriedadeId, ativoId);
  }

  /**
   * Verifica se o usuário pode visualizar um alerta específico (RF021 / RF022 / SSE):
   * - administrador: todos os alertas;
   * - tecnico: alertas atribuídos/assumidos por ele OU alertas dos ativos/prédios do seu escopo fixo;
   * - gestor / analista_sustentabilidade: alertas das propriedades do seu escopo.
   *
   * @param {object} user
   * @param {{ propriedade_id: number, ativo_id: number, tecnico_atribuido_id?: string | null, ciente_por_user_id?: string | null }} alert
   * @returns {boolean}
   */
  canViewAlert(user, alert) {
    if (!user || !alert) return false;
    if (user.perfil === "administrador") return true;
    if (user.perfil === "tecnico") {
      return (
        alert.tecnico_atribuido_id === user.user_id ||
        alert.ciente_por_user_id === user.user_id ||
        this.hasFixedScope(user, alert.propriedade_id, alert.ativo_id)
      );
    }
    return this.hasFixedScope(user, alert.propriedade_id, alert.ativo_id);
  }

  /**
   * Carrega o usuário ativo atualizado e seus escopos diretamente do banco (usado pelo filtro SSE).
   *
   * @param {string} userId
   * @returns {object | null}
   */
  getActiveUserWithScopes(userId) {
    const user = this.stmtFindUserById.get(userId);
    if (!user || user.ativo !== 1) {
      return null;
    }
    return {
      user_id: user.user_id,
      nome: user.nome,
      email: user.email,
      perfil: user.perfil,
      escopos: this.stmtListScopesByUser.all(userId),
    };
  }

  /**
   * Lista usuários cadastrados sem nunca retornar senha_hash (RF029, RNF17).
   *
   * @returns {Array<object>}
   */
  listUsers() {
    const users = this.db
      .prepare("SELECT user_id, nome, email, perfil, ativo, created_at FROM usuarios ORDER BY user_id")
      .all();

    return users.map((u) => ({
      ...u,
      ativo: Boolean(u.ativo),
      escopos: this.stmtListScopesByUser.all(u.user_id),
    }));
  }

  /**
   * Cadastra um novo usuário com senha criptografada (scrypt + sal) e escopos opcionais (RF029, RNF16).
   *
   * @param {{
   *   user_id: string,
   *   nome: string,
   *   email: string,
   *   senha: string,
   *   perfil: 'tecnico' | 'gestor' | 'administrador',
   *   escopos?: Array<{ propriedade_id: number, ativo_id?: number | null }>
   * }} payload
   * @returns {{ ok: true, user: object } | { ok: false, statusCode: number, reason: string }}
   */
  createUser(payload) {
    const rawUserId = payload?.user_id;
    const nome = typeof payload?.nome === "string" ? payload.nome.trim() : "";
    const email = typeof payload?.email === "string" ? payload.email.trim().toLowerCase() : "";
    const senha = typeof payload?.senha === "string" ? payload.senha : "";
    const perfil = payload?.perfil;

    if (!isValidUserId(rawUserId)) {
      return { ok: false, statusCode: 422, reason: USER_ID_FORMAT_MESSAGE };
    }
    const userId = rawUserId;

    if (!nome || !email || !email.includes("@")) {
      return { ok: false, statusCode: 422, reason: "Campos obrigatórios: user_id, nome e email válido." };
    }
    if (senha.length < 6) {
      return { ok: false, statusCode: 422, reason: "Campo 'senha' deve ter pelo menos 6 caracteres." };
    }
    if (!VALID_PROFILES.has(perfil)) {
      return { ok: false, statusCode: 422, reason: VALID_PROFILES_MESSAGE };
    }

    try {
      const passwordHash = hashPassword(senha);
      this.db
        .prepare("INSERT INTO usuarios (user_id, nome, email, senha_hash, perfil, ativo) VALUES (?, ?, ?, ?, ?, 1)")
        .run(userId, nome, email, passwordHash, perfil);

      if (Array.isArray(payload.escopos)) {
        const insertScope = this.db.prepare(
          "INSERT INTO usuario_escopos (user_id, propriedade_id, ativo_id) VALUES (?, ?, ?)"
        );
        for (const sc of payload.escopos) {
          insertScope.run(userId, sc.propriedade_id, sc.ativo_id ?? null);
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("UNIQUE")) {
        return { ok: false, statusCode: 409, reason: "Já existe usuário com este user_id ou e-mail." };
      }
      if (msg.includes("FOREIGN KEY")) {
        return { ok: false, statusCode: 422, reason: "Escopo referencia propriedade_id ou ativo_id inexistente." };
      }
      throw err;
    }

    const created = this.stmtFindUserById.get(userId);
    return {
      ok: true,
      user: {
        ...created,
        ativo: Boolean(created.ativo),
        escopos: this.stmtListScopesByUser.all(userId),
      },
    };
  }

  /**
   * Atualiza perfil, estado ativo ou escopos de um usuário; se desativado, revoga sessões imediatamente (RF029, RNF17).
   *
   * @param {string} userId
   * @param {{ perfil?: string, ativo?: boolean, escopos?: Array<{ propriedade_id: number, ativo_id?: number | null }> }} updates
   * @returns {{ ok: true, user: object } | { ok: false, statusCode: number, reason: string }}
   */
  updateUser(userId, updates) {
    const existing = this.stmtFindUserById.get(userId);
    if (!existing) {
      return { ok: false, statusCode: 404, reason: `Usuário '${userId}' não encontrado.` };
    }

    let nextProfile = existing.perfil;
    if (updates.perfil !== undefined) {
      if (!VALID_PROFILES.has(updates.perfil)) {
        return { ok: false, statusCode: 422, reason: VALID_PROFILES_MESSAGE };
      }
      nextProfile = updates.perfil;
    }

    let nextActive = existing.ativo;
    if (updates.ativo !== undefined) {
      if (typeof updates.ativo !== "boolean") {
        return { ok: false, statusCode: 422, reason: "Campo 'ativo' deve ser booleano." };
      }
      nextActive = updates.ativo ? 1 : 0;
    }

    this.db
      .prepare("UPDATE usuarios SET perfil = ?, ativo = ? WHERE user_id = ?")
      .run(nextProfile, nextActive, userId);

    // RNF17 / RF029: revogação imediata de todas as sessões ao desativar o usuário.
    if (nextActive === 0) {
      this.stmtRevokeAllUserSessions.run(userId);
    }

    if (Array.isArray(updates.escopos)) {
      this.db.prepare("DELETE FROM usuario_escopos WHERE user_id = ?").run(userId);
      const insertScope = this.db.prepare(
        "INSERT INTO usuario_escopos (user_id, propriedade_id, ativo_id) VALUES (?, ?, ?)"
      );
      for (const sc of updates.escopos) {
        insertScope.run(userId, sc.propriedade_id, sc.ativo_id ?? null);
      }
    }

    const updated = this.stmtFindUserById.get(userId);
    return {
      ok: true,
      user: {
        ...updated,
        ativo: Boolean(updated.ativo),
        escopos: this.stmtListScopesByUser.all(userId),
      },
    };
  }
}
