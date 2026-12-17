/**
 * Watchdog ativo de perda de comunicação dos dispositivos (RF043, RN11, RN15).
 *
 * - Verifica periodicamente os nós com status 'online' cuja última leitura válida
 *   ultrapassou 3x o intervalo_publicacao_s configurado.
 * - Atualiza o dispositivo para 'sem_comunicacao', abre alerta do tipo 'sem_comunicacao'
 *   (sem duplicar caso já exista aberto) e notifica clientes SSE autorizados.
 * - Encerra automaticamente o alerta 'sem_comunicacao' assim que nova leitura válida chega.
 */

const SILENCE_INTERVALS_MULTIPLIER = 3;

export class CommunicationWatchdog {
  /**
   * @param {{
   *   db: import('node:sqlite').DatabaseSync,
   *   telemetryRepository: import('../repositories/telemetryRepository.js').TelemetryRepository,
   *   alertRepository: import('../repositories/alertRepository.js').AlertRepository,
   *   broadcastScoped: (eventName: string, payload: object, scope: object) => void,
   *   intervalMs?: number,
   *   nowFn?: () => number
   * }} deps
   */
  constructor(deps) {
    this.db = deps.db;
    this.telemetryRepository = deps.telemetryRepository;
    this.alertRepository = deps.alertRepository;
    this.broadcastScoped = deps.broadcastScoped;
    this.intervalMs = deps.intervalMs ?? 5000;
    this.nowFn = deps.nowFn || (() => Date.now());

    /** @type {NodeJS.Timeout | null} */
    this.timer = null;

    this.stmtFindOpenCommAlert = this.db.prepare(`
      SELECT id, propriedade_id, ativo_id, device_id, tecnico_atribuido_id, ciente_por_user_id
      FROM alertas
      WHERE device_id = ?
        AND tipo = 'sem_comunicacao'
        AND status IN ('ativo', 'ciente')
      ORDER BY id DESC
      LIMIT 1
    `);
  }

  /**
   * Inicia a verificação periódica do watchdog.
   */
  start() {
    if (this.timer || this.intervalMs <= 0) {
      return;
    }
    this.timer = setInterval(() => this.checkNow(), this.intervalMs);
    if (typeof this.timer.unref === "function") {
      this.timer.unref();
    }
  }

  /**
   * Interrompe o timer do watchdog.
   */
  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  /**
   * Executa uma varredura síncrona (também chamada diretamente em testes determinísticos).
   *
   * @returns {{ transitioned: string[], alertsCreated: number[] }}
   */
  checkNow() {
    const nowMs = this.nowFn();
    const devices = this.telemetryRepository.listDevices();
    const transitioned = [];
    const alertsCreated = [];

    for (const device of devices) {
      if (device.status_comunicacao !== "online") {
        continue;
      }
      if (!device.ultima_leitura_valida_em) {
        continue;
      }

      const lastValidMs = Date.parse(device.ultima_leitura_valida_em);
      if (Number.isNaN(lastValidMs)) {
        continue;
      }

      const thresholdSeconds = (device.intervalo_publicacao_s || 5) * SILENCE_INTERVALS_MULTIPLIER;
      const elapsedSeconds = (nowMs - lastValidMs) / 1000;

      if (elapsedSeconds <= thresholdSeconds) {
        continue;
      }

      this.telemetryRepository.updateDeviceStatus(device.device_id, "sem_comunicacao");
      transitioned.push(device.device_id);

      this.broadcastScoped(
        "device_status",
        {
          device_id: device.device_id,
          propriedade_id: device.propriedade_id,
          status: "sem_comunicacao",
          timestamp: new Date(nowMs).toISOString(),
        },
        { propriedadeId: device.propriedade_id, ativoId: device.ativo_id }
      );

      const existing = this.stmtFindOpenCommAlert.get(device.device_id);
      if (!existing) {
        const mensagem =
          `Dispositivo '${device.device_id}' sem leituras válidas há ${Math.round(elapsedSeconds)} s ` +
          `(limite RN11: ${thresholdSeconds} s = 3x intervalo de ${device.intervalo_publicacao_s} s).`;

        const created = this.alertRepository.createAlert({
          regraId: null,
          propriedadeId: device.propriedade_id,
          ativoId: device.ativo_id,
          deviceId: device.device_id,
          sensorPk: null,
          tipo: "sem_comunicacao",
          severidade: "atencao",
          valorLido: null,
          valorLimite: thresholdSeconds,
          mensagem,
        });
        alertsCreated.push(created.id);

        const fullAlert = this.alertRepository.getAlertById(created.id);
        if (fullAlert) {
          this.broadcastScoped("alert", { action: "created", alert: fullAlert }, { alert: fullAlert });
        }
      }
    }

    return { transitioned, alertsCreated };
  }

  /**
   * Fecha eventual alerta 'sem_comunicacao' aberto quando o dispositivo volta a enviar leitura válida.
   *
   * @param {string} deviceId
   * @returns {number | null} ID do alerta encerrado ou null.
   */
  closeOpenCommunicationAlert(deviceId) {
    const existing = this.stmtFindOpenCommAlert.get(deviceId);
    if (!existing) {
      return null;
    }

    const res = this.alertRepository.closeAlert(existing.id);
    if (!res.updated) {
      return null;
    }

    const closedAlert = this.alertRepository.getAlertById(existing.id);
    if (closedAlert) {
      this.broadcastScoped(
        "alert",
        {
          action: "closed",
          alert_id: closedAlert.id,
          propriedade_id: closedAlert.propriedade_id,
          device_id: closedAlert.device_id,
        },
        { alert: closedAlert }
      );
    }
    return existing.id;
  }
}
