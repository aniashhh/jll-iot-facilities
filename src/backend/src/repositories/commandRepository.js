/**
 * Repositório de comandos remotos enviados aos dispositivos (RF030, RF031, RN16).
 * Persiste o comando no banco e permite acoplar um dispatcher MQTT no Card #165.
 */
export class CommandRepository {
  /**
   * @param {import('node:sqlite').DatabaseSync} db Conexão SQLite inicializada.
   */
  constructor(db) {
    this.db = db;

    this.stmtFindDevice = db.prepare(
      "SELECT device_id, propriedade_id, ativo_id, intervalo_publicacao_s FROM dispositivos WHERE device_id = ?"
    );
    this.stmtFindUser = db.prepare(
      "SELECT user_id, ativo FROM usuarios WHERE user_id = ?"
    );
    this.stmtInsertCommand = db.prepare(`
      INSERT INTO comandos_dispositivo (device_id, user_id, comando, payload_json, status, publicado_em)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    this.stmtUpdateCommandStatus = db.prepare(`
      UPDATE comandos_dispositivo
      SET status = ?,
          publicado_em = CASE WHEN ? = 'publicado' THEN strftime('%Y-%m-%dT%H:%M:%SZ', 'now') ELSE publicado_em END
      WHERE id = ?
    `);
    this.stmtUpdateDeviceInterval = db.prepare(`
      UPDATE dispositivos
      SET intervalo_publicacao_s = ?
      WHERE device_id = ?
    `);
    this.stmtInsertEvent = db.prepare(`
      INSERT INTO eventos_sistema (tipo, origem, referencia_id, detalhes_json)
      VALUES (?, ?, ?, ?)
    `);
  }

  /**
   * Registra um comando validado para um dispositivo cadastrado, atualizando estado local quando aplicável.
   *
   * @param {{
   *   deviceId: string,
   *   command: { comando: string, valor?: number, userId: string | null, alertId?: number | null, mqttPayload: object },
   *   initialStatus?: 'pendente' | 'publicado'
   * }} params
   * @returns {{ ok: true, record: object } | { ok: false, statusCode: number, reason: string }}
   */
  createCommand({ deviceId, command, initialStatus = "pendente" }) {
    const device = this.stmtFindDevice.get(deviceId);
    if (!device) {
      return {
        ok: false,
        statusCode: 404,
        reason: `Dispositivo '${deviceId}' não encontrado.`,
      };
    }

    let validUserId = null;
    if (command.userId) {
      const user = this.stmtFindUser.get(command.userId);
      if (user) {
        if (user.ativo === 0) {
          return {
            ok: false,
            statusCode: 403,
            reason: `Usuário '${command.userId}' está desativado (RF029/RNF17).`,
          };
        }
        validUserId = user.user_id;
      }
    }

    const payloadJson = JSON.stringify(command.mqttPayload);
    const publishedAt = initialStatus === "publicado" ? new Date().toISOString() : null;

    const result = this.stmtInsertCommand.run(
      deviceId,
      validUserId,
      command.comando,
      payloadJson,
      initialStatus,
      publishedAt
    );
    const id = Number(result.lastInsertRowid);

    if (command.comando === "intervalo_publicacao" && typeof command.valor === "number") {
      this.stmtUpdateDeviceInterval.run(command.valor, deviceId);
    }

    this.stmtInsertEvent.run(
      "comando_enviado",
      command.userId || "api",
      String(id),
      JSON.stringify({
        device_id: deviceId,
        comando: command.comando,
        payload: command.mqttPayload,
        status: initialStatus,
      })
    );

    const record = this.db
      .prepare("SELECT * FROM comandos_dispositivo WHERE id = ?")
      .get(id);

    return { ok: true, record };
  }

  /**
   * Atualiza o status de um comando (ex.: após publicação real no broker MQTT no Card #165).
   *
   * @param {number} commandId ID do comando.
   * @param {'pendente' | 'publicado' | 'confirmado' | 'erro'} status Novo estado.
   * @returns {{ updated: boolean }}
   */
  updateCommandStatus(commandId, status) {
    const res = this.stmtUpdateCommandStatus.run(status, status, commandId);
    return { updated: res.changes > 0 };
  }

  /**
   * Lista o histórico de comandos enviados a um dispositivo.
   *
   * @param {string} deviceId Identificador do dispositivo.
   * @param {number} [limit=50] Quantidade máxima de registros.
   * @returns {Array<object>}
   */
  listCommandsByDevice(deviceId, limit = 50) {
    return this.db
      .prepare(`
        SELECT *
        FROM comandos_dispositivo
        WHERE device_id = ?
        ORDER BY criado_em DESC, id DESC
        LIMIT ?
      `)
      .all(deviceId, limit);
  }
}
