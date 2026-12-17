/**
 * Repositório de persistência de alertas, atribuição de chamado ao técnico e ciência.
 * Implementa a camada de dados para RF019, RF020, RF021, RF022, RF023, RF031, RN15 e RN16.
 */
export class AlertRepository {
  /**
   * @param {import('node:sqlite').DatabaseSync} db Conexão SQLite inicializada com schema.sql.
   */
  constructor(db) {
    this.db = db;

    this.stmtInsertAlert = db.prepare(`
      INSERT INTO alertas (
        regra_id, propriedade_id, ativo_id, device_id, sensor_pk,
        tipo, severidade, status, valor_lido, valor_limite, mensagem,
        tecnico_atribuido_id, codigo_chamado_jll
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'ativo', ?, ?, ?, ?, ?)
    `);
    this.stmtAssignAlert = db.prepare(`
      UPDATE alertas
      SET tecnico_atribuido_id = ?,
          codigo_chamado_jll = COALESCE(?, codigo_chamado_jll)
      WHERE id = ? AND status IN ('ativo', 'ciente')
    `);
    this.stmtAckAlert = db.prepare(`
      UPDATE alertas
      SET status = 'ciente',
          ciente_por_user_id = ?,
          tecnico_atribuido_id = COALESCE(tecnico_atribuido_id, ?),
          ciente_em = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
      WHERE id = ? AND status = 'ativo'
    `);
    this.stmtCloseAlert = db.prepare(`
      UPDATE alertas
      SET status = 'encerrado',
          encerrado_em = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
      WHERE id = ? AND status IN ('ativo', 'ciente')
    `);
    this.stmtInsertEvent = db.prepare(`
      INSERT INTO eventos_sistema (tipo, origem, referencia_id, detalhes_json)
      VALUES (?, ?, ?, ?)
    `);
  }

  /**
   * Localiza o técnico ativo escalado em usuario_escopos para atender alertas daquele ativo/prédio (RF022).
   *
   * @param {number} propriedadeId
   * @param {number} ativoId
   * @returns {string | null}
   */
  findDefaultTechnicianForAsset(propriedadeId, ativoId) {
    const row = this.db
      .prepare(`
        SELECT u.user_id
        FROM usuario_escopos ue
        JOIN usuarios u ON u.user_id = ue.user_id
        WHERE u.perfil = 'tecnico'
          AND u.ativo = 1
          AND ue.propriedade_id = ?
          AND (ue.ativo_id = ? OR ue.ativo_id IS NULL)
        ORDER BY CASE WHEN ue.ativo_id = ? THEN 1 ELSE 2 END, u.user_id ASC
        LIMIT 1
      `)
      .get(propriedadeId, ativoId, ativoId);

    return row ? row.user_id : null;
  }

  /**
   * Abre um novo alerta ativo (atribuindo técnico escalado quando disponível) e grava evento (RF020, RF022, RF023).
   *
   * @param {{
   *   regraId?: number | null,
   *   propriedadeId: number,
   *   ativoId: number,
   *   deviceId: string,
   *   sensorPk?: number | null,
   *   tipo: 'limite' | 'sem_comunicacao',
   *   severidade: 'atencao' | 'critico',
   *   valorLido?: number | null,
   *   valorLimite?: number | null,
   *   mensagem: string,
   *   tecnicoAtribuidoId?: string | null,
   *   codigoChamadoJll?: string | null
   * }} alertData
   * @returns {{ id: number, tecnicoAtribuidoId: string | null }}
   */
  createAlert(alertData) {
    const assignedTech =
      alertData.tecnicoAtribuidoId !== undefined
        ? alertData.tecnicoAtribuidoId
        : this.findDefaultTechnicianForAsset(alertData.propriedadeId, alertData.ativoId);

    const result = this.stmtInsertAlert.run(
      alertData.regraId ?? null,
      alertData.propriedadeId,
      alertData.ativoId,
      alertData.deviceId,
      alertData.sensorPk ?? null,
      alertData.tipo,
      alertData.severidade,
      alertData.valorLido ?? null,
      alertData.valorLimite ?? null,
      alertData.mensagem,
      assignedTech ?? null,
      alertData.codigoChamadoJll ?? null
    );
    const id = Number(result.lastInsertRowid);

    this.stmtInsertEvent.run(
      "alerta_gerado",
      alertData.deviceId,
      String(id),
      JSON.stringify({
        tipo: alertData.tipo,
        severidade: alertData.severidade,
        tecnico_atribuido_id: assignedTech ?? null,
        valor_lido: alertData.valorLido ?? null,
        valor_limite: alertData.valorLimite ?? null,
      })
    );

    return { id, tecnicoAtribuidoId: assignedTech ?? null };
  }

  /**
   * Atribui ou reatribui um alerta/chamado aberto a um técnico ativo, liberando acesso ao prédio durante o atendimento.
   *
   * @param {number} alertId
   * @param {{ tecnicoUserId: string, codigoChamadoJll?: string | null }} payload
   * @returns {{ ok: true, alert: object } | { ok: false, statusCode: number, reason: string }}
   */
  assignAlert(alertId, { tecnicoUserId, codigoChamadoJll = null }) {
    const alert = this.getAlertById(alertId);
    if (!alert) {
      return { ok: false, statusCode: 404, reason: `Alerta #${alertId} não encontrado.` };
    }
    if (alert.status === "encerrado") {
      return { ok: false, statusCode: 422, reason: `Alerta #${alertId} já está encerrado.` };
    }

    const tech = this.db
      .prepare("SELECT user_id, perfil, ativo FROM usuarios WHERE user_id = ?")
      .get(tecnicoUserId);
    if (!tech || tech.perfil !== "tecnico" || tech.ativo !== 1) {
      return {
        ok: false,
        statusCode: 422,
        reason: `Usuário '${tecnicoUserId}' não é um técnico ativo.`,
      };
    }

    this.stmtAssignAlert.run(tecnicoUserId, codigoChamadoJll, alertId);
    return { ok: true, alert: this.getAlertById(alertId) };
  }

  /**
   * Registra a ciência de um alerta ativo sem removê-lo do histórico (RF031, RN16).
   *
   * @param {number} alertId Identificador do alerta.
   * @param {string} userId Identificador do técnico/usuário que registrou ciência.
   * @returns {{ updated: boolean }}
   */
  acknowledgeAlert(alertId, userId) {
    const result = this.stmtAckAlert.run(userId, userId, alertId);
    if (result.changes === 0) {
      return { updated: false };
    }

    this.stmtInsertEvent.run(
      "alerta_ciencia",
      userId,
      String(alertId),
      JSON.stringify({ user_id: userId })
    );
    return { updated: true };
  }

  /**
   * Encerra um alerta preservando o registro no histórico (RN15).
   * Ao encerrar, o acesso sob demanda do técnico ao prédio expira automaticamente se não houver outro chamado aberto.
   *
   * @param {number} alertId Identificador do alerta.
   * @returns {{ updated: boolean }}
   */
  closeAlert(alertId) {
    const result = this.stmtCloseAlert.run(alertId);
    if (result.changes === 0) {
      return { updated: false };
    }

    this.stmtInsertEvent.run(
      "alerta_encerrado",
      "motor_regras",
      String(alertId),
      JSON.stringify({ status: "encerrado" })
    );
    return { updated: true };
  }

  /**
   * Busca um alerta por ID para validação de escopo/RBAC antes de ações (RN18).
   *
   * @param {number} alertId Identificador do alerta.
   * @returns {object | null}
   */
  getAlertById(alertId) {
    return (
      this.db
        .prepare("SELECT * FROM alertas WHERE id = ?")
        .get(alertId) || null
    );
  }

  /**
   * Lista alertas ordenados do mais recente para o mais antigo, com filtros opcionais (RF021).
   *
   * @param {{ status?: 'ativo' | 'ciente' | 'encerrado', deviceId?: string, propriedadeId?: number }} [filters]
   * @returns {Array<object>}
   */
  listAlerts(filters = {}) {
    const clauses = [];
    const params = [];

    if (filters.status) {
      clauses.push("a.status = ?");
      params.push(filters.status);
    }
    if (filters.deviceId) {
      clauses.push("a.device_id = ?");
      params.push(filters.deviceId);
    }
    if (filters.propriedadeId !== undefined && filters.propriedadeId !== null) {
      clauses.push("a.propriedade_id = ?");
      params.push(filters.propriedadeId);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    return this.db
      .prepare(`
        SELECT
          a.*,
          p.codigo AS propriedade_codigo,
          p.nome AS propriedade_nome,
          at.nome AS ativo_nome
        FROM alertas a
        JOIN propriedades p ON p.id = a.propriedade_id
        JOIN ativos at ON at.id = a.ativo_id
        ${where}
        ORDER BY a.aberto_em DESC, a.id DESC
      `)
      .all(...params);
  }
}
