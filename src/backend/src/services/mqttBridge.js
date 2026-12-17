/**
 * Ponte MQTT <-> Backend (Card #165 — RF006, RF007, RF008, RF009, RF014, RF030, RF031, RN11, RN19, RNF15).
 *
 * Responsabilidades:
 * 1. Assinar o filtro `jll/#` (QoS 1) ao conectar no broker MQTT TLS (EMQX Cloud ou broker local).
 * 2. Ingerir automaticamente:
 *    - `jll/{propriedade}/{device_id}/status` ("online" | "offline" via LWT) -> atualiza status e emite SSE.
 *    - `jll/{propriedade}/{device_id}/{grandeza}` (JSON RN04) -> valida, persiste em SQLite, avalia regras e emite SSE.
 *    - `jll/{propriedade}/{device_id}/cmd` -> ignorado na ingestão (tópico de saída de comandos).
 * 3. Aplicar proteção anti-flood por `device_id` (janela deslizante de 1 s comportando rajadas normais de 9+ grandezas).
 * 4. Despachar comandos remotos (`intervalo_publicacao`, `ciencia_alerta`) em `jll/{propriedade}/{device_id}/cmd` com QoS 1.
 */

const TOPIC_ROOT = "jll";
const TOPIC_PARTS_EXPECTED = 4;
const THROTTLE_WINDOW_MS = 1000;

export class MqttBridge {
  /**
   * @param {{
   *   mqttClient: import('./mqttClient.js').MqttClient,
   *   telemetryRepository: import('../repositories/telemetryRepository.js').TelemetryRepository,
   *   alertRepository: import('../repositories/alertRepository.js').AlertRepository,
   *   alertRuleEngine: import('./alertRuleEngine.js').AlertRuleEngine,
   *   broadcastScoped: (eventName: string, payload: object, scope: object) => void,
   *   watchdog?: import('./communicationWatchdog.js').CommunicationWatchdog | null,
   *   topicFilter?: string,
   *   deviceMaxPerSec?: number,
   *   nowFn?: () => number,
   *   logger?: { log: Function, warn: Function, error: Function }
   * }} deps
   */
  constructor(deps) {
    this.mqttClient = deps.mqttClient;
    this.telemetryRepository = deps.telemetryRepository;
    this.alertRepository = deps.alertRepository;
    this.alertRuleEngine = deps.alertRuleEngine;
    this.broadcastScoped = deps.broadcastScoped;
    this.watchdog = deps.watchdog || null;
    this.topicFilter = deps.topicFilter || "jll/#";
    this.deviceMaxPerSec = Math.max(1, Number(deps.deviceMaxPerSec || 30));
    this.nowFn = deps.nowFn || (() => Date.now());
    this.logger = deps.logger || console;

    this.subscribed = false;
    this.messagesReceived = 0;
    this.messagesAccepted = 0;
    this.messagesRejected = 0;
    this.messagesThrottled = 0;
    this.messagesPublished = 0;

    /** @type {Map<string, number[]>} Timestamps (ms) das mensagens recebidas na última janela de 1 s por device_id */
    this.deviceWindowTimestamps = new Map();

    this.bindClientEvents();
  }

  bindClientEvents() {
    this.mqttClient.on("connect", async () => {
      const ok = await this.mqttClient.subscribe(this.topicFilter, 1);
      this.subscribed = ok;
      if (ok) {
        this.logger.log(`[MQTT] Conectado e assinado em '${this.topicFilter}' (QoS 1).`);
      } else {
        this.logger.warn(`[MQTT] Conectado, mas falhou ao assinar '${this.topicFilter}'.`);
      }
    });

    this.mqttClient.on("disconnect", () => {
      this.subscribed = false;
      this.logger.warn("[MQTT] Conexão com o broker interrompida; reconexão automática agendada.");
    });

    this.mqttClient.on("error", (err) => {
      this.logger.warn(`[MQTT] Erro de conexão: ${err.message || err}`);
    });

    this.mqttClient.on("message", (topic, payloadBuffer) => {
      this.handleMessage(topic, payloadBuffer);
    });
  }

  /**
   * Inicia conexão com o broker MQTT.
   */
  start() {
    this.mqttClient.connect();
  }

  /**
   * Encerra a conexão com o broker MQTT.
   */
  stop() {
    this.subscribed = false;
    this.mqttClient.disconnect();
  }

  /**
   * Verifica limite de taxa por dispositivo em janela deslizante de 1 segundo.
   *
   * @param {string} deviceId
   * @returns {boolean} true se a mensagem pode ser processada; false se excedeu o limite.
   */
  allowDeviceMessage(deviceId) {
    const nowMs = this.nowFn();
    const cutoff = nowMs - THROTTLE_WINDOW_MS;
    const timestamps = (this.deviceWindowTimestamps.get(deviceId) || []).filter((ts) => ts > cutoff);

    if (timestamps.length >= this.deviceMaxPerSec) {
      this.deviceWindowTimestamps.set(deviceId, timestamps);
      return false;
    }

    timestamps.push(nowMs);
    this.deviceWindowTimestamps.set(deviceId, timestamps);
    return true;
  }

  /**
   * Processa uma mensagem MQTT recebida (também invocável diretamente em testes unitários).
   *
   * @param {string} topic
   * @param {Buffer | string} payloadBuffer
   * @returns {{ handled: boolean, kind: string, [key: string]: any }}
   */
  handleMessage(topic, payloadBuffer) {
    this.messagesReceived += 1;

    const parts = String(topic || "").split("/");
    if (parts.length !== TOPIC_PARTS_EXPECTED || parts[0] !== TOPIC_ROOT) {
      return { handled: false, kind: "ignored_topic" };
    }

    const [, propriedadeCodigo, deviceIdFromTopic, suffix] = parts;
    if (suffix === "cmd") {
      return { handled: false, kind: "ignored_cmd" };
    }

    const rawText = Buffer.isBuffer(payloadBuffer)
      ? payloadBuffer.toString("utf8")
      : String(payloadBuffer ?? "");

    // 1. Tópico de presença / Last Will: jll/{propriedade}/{device_id}/status
    if (suffix === "status") {
      const normalizedStatus = rawText.trim().toLowerCase();
      if (normalizedStatus !== "online" && normalizedStatus !== "offline" && normalizedStatus !== "sem_comunicacao") {
        this.messagesRejected += 1;
        this.telemetryRepository.recordRejectedMessage({
          topic,
          deviceId: deviceIdFromTopic,
          rawPayload: rawText,
          reason: `Payload de status LWT inválido: '${rawText.slice(0, 64)}' (esperado 'online' ou 'offline').`,
        });
        return { handled: false, kind: "invalid_status" };
      }

      const updated = this.telemetryRepository.updateDeviceStatus(deviceIdFromTopic, normalizedStatus);
      if (!updated.updated) {
        this.messagesRejected += 1;
        this.telemetryRepository.recordRejectedMessage({
          topic,
          deviceId: deviceIdFromTopic,
          rawPayload: rawText,
          reason: updated.reason || `Dispositivo '${deviceIdFromTopic}' não encontrado.`,
        });
        return { handled: false, kind: "unknown_device_status" };
      }

      this.messagesAccepted += 1;
      const device = this.telemetryRepository.getDeviceById(deviceIdFromTopic);
      if (device) {
        this.broadcastScoped(
          "device_status",
          {
            device_id: deviceIdFromTopic,
            propriedade_id: device.propriedade_id,
            status: normalizedStatus,
            timestamp: new Date(this.nowFn()).toISOString(),
          },
          { propriedadeId: device.propriedade_id, ativoId: device.ativo_id }
        );
      }

      return { handled: true, kind: "status", deviceId: deviceIdFromTopic, status: normalizedStatus };
    }

    // 2. Proteção anti-flood por device_id (preserva rajada normal de 9 grandezas/ciclo)
    if (!this.allowDeviceMessage(deviceIdFromTopic)) {
      this.messagesThrottled += 1;
      return { handled: false, kind: "throttled", deviceId: deviceIdFromTopic };
    }

    // 3. Tópico de telemetria: jll/{propriedade}/{device_id}/{grandeza}
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      this.messagesRejected += 1;
      this.telemetryRepository.recordRejectedMessage({
        topic,
        deviceId: deviceIdFromTopic,
        rawPayload: rawText,
        reason: "Payload MQTT não é um JSON válido (RF008).",
      });
      return { handled: false, kind: "invalid_json" };
    }

    if (
      parsed &&
      typeof parsed === "object" &&
      !Array.isArray(parsed) &&
      ((typeof parsed.device_id === "string" && parsed.device_id.trim() !== deviceIdFromTopic) ||
        (typeof parsed.grandeza === "string" && parsed.grandeza.trim() !== suffix))
    ) {
      this.messagesRejected += 1;
      this.telemetryRepository.recordRejectedMessage({
        topic,
        deviceId: deviceIdFromTopic,
        rawPayload: parsed,
        reason: `Divergência entre tópico ('${deviceIdFromTopic}/${suffix}') e payload ('${parsed.device_id}/${parsed.grandeza}').`,
      });
      return { handled: false, kind: "topic_payload_mismatch" };
    }

    const previousDevice = this.telemetryRepository.getDeviceById(deviceIdFromTopic);
    const wasNotOnline = previousDevice && previousDevice.status_comunicacao !== "online";

    const result = this.telemetryRepository.ingestReading(parsed, topic);
    if (!result.accepted) {
      this.messagesRejected += 1;
      return { handled: false, kind: "rejected_telemetry", reason: result.reason };
    }

    this.messagesAccepted += 1;

    if (!result.duplicate && result.reading) {
      // Se o nó estava offline ou sem_comunicacao, avisa o SSE imediatamente que voltou para online
      if (wasNotOnline) {
        this.broadcastScoped(
          "device_status",
          {
            device_id: result.reading.device_id,
            propriedade_id: result.reading.propriedade_id,
            status: "online",
            timestamp: new Date(this.nowFn()).toISOString(),
          },
          { propriedadeId: result.reading.propriedade_id, ativoId: result.reading.ativo_id }
        );
      }

      if (result.reading.qualidade === "valida" && this.watchdog) {
        this.watchdog.closeOpenCommunicationAlert(result.reading.device_id);
      }

      const alertsEvaluation = this.alertRuleEngine.evaluateReading(result.reading);

      this.broadcastScoped(
        "telemetry",
        { reading_id: result.readingId, ...result.reading },
        { propriedadeId: result.reading.propriedade_id, ativoId: result.reading.ativo_id }
      );

      for (const alert of alertsEvaluation.triggered) {
        this.broadcastScoped("alert", { action: "created", alert }, { alert });
      }
      for (const closedAlertId of alertsEvaluation.closed) {
        const closedAlert = this.alertRepository.getAlertById(closedAlertId);
        if (closedAlert) {
          this.broadcastScoped(
            "alert",
            {
              action: "closed",
              alert_id: closedAlertId,
              propriedade_id: closedAlert.propriedade_id,
              device_id: closedAlert.device_id,
            },
            { alert: closedAlert }
          );
        }
      }

      return {
        handled: true,
        kind: "telemetry",
        propriedadeCodigo,
        readingId: result.readingId,
        alertsTriggered: alertsEvaluation.triggered.length,
        alertsClosed: alertsEvaluation.closed.length,
      };
    }

    return { handled: true, kind: "duplicate_telemetry", deviceId: deviceIdFromTopic };
  }

  /**
   * Publica um comando remoto validado (RF030 / RF031) no tópico `jll/{propriedade}/{device_id}/cmd` com QoS 1.
   *
   * @param {string} deviceId
   * @param {object} mqttPayload
   * @returns {Promise<boolean>}
   */
  async dispatchCommand(deviceId, mqttPayload) {
    const device = this.telemetryRepository.getDeviceById(deviceId);
    if (!device) {
      return false;
    }

    const topic = `${TOPIC_ROOT}/${device.propriedade_codigo}/${device.device_id}/cmd`;
    const ok = await this.mqttClient.publish(topic, JSON.stringify(mqttPayload), {
      qos: 1,
      retain: false,
    });
    if (ok) {
      this.messagesPublished += 1;
    }
    return ok;
  }

  /**
   * Retorna métricas e estado do serviço MQTT para `/health` (sem expor credenciais).
   */
  getStats() {
    const clientStats = this.mqttClient.getStats();
    return {
      enabled: true,
      subscribed: this.subscribed,
      topicFilter: this.topicFilter,
      messagesReceived: this.messagesReceived,
      messagesAccepted: this.messagesAccepted,
      messagesRejected: this.messagesRejected,
      messagesThrottled: this.messagesThrottled,
      messagesPublished: this.messagesPublished,
      ...clientStats,
    };
  }
}
