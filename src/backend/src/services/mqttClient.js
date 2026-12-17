import crypto from "node:crypto";
import EventEmitter from "node:events";
import fs from "node:fs";
import net from "node:net";
import tls from "node:tls";

const PACKET_CONNECT = 1;
const PACKET_CONNACK = 2;
const PACKET_PUBLISH = 3;
const PACKET_PUBACK = 4;
const PACKET_SUBSCRIBE = 8;
const PACKET_SUBACK = 9;
const PACKET_PINGREQ = 12;
const PACKET_PINGRESP = 13;
const PACKET_DISCONNECT = 14;

const DEFAULT_KEEPALIVE_S = 30;
const RECONNECT_INITIAL_MS = 2000;
const RECONNECT_MAX_MS = 60000;
const PUBLISH_ACK_TIMEOUT_MS = 5000;
const MAX_INCOMING_PACKET_BYTES = 256 * 1024;

const CONNACK_REASONS = {
  1: "Protocolo MQTT 3.1.1 não suportado pelo broker.",
  2: "Identificador client_id rejeitado pelo broker.",
  3: "Serviço do broker MQTT indisponível.",
  4: "Usuário ou senha inválidos no broker MQTT (RN19).",
  5: "Cliente não autorizado no broker MQTT (verifique ACL/permissões).",
};

/**
 * Codifica inteiro no formato Remaining Length (base-128 variável) da especificação OASIS MQTT 3.1.1.
 *
 * @param {number} length
 * @returns {Buffer}
 */
export function encodeRemainingLength(length) {
  const bytes = [];
  let value = length;
  do {
    let encodedByte = value % 128;
    value = Math.floor(value / 128);
    if (value > 0) {
      encodedByte |= 0x80;
    }
    bytes.push(encodedByte);
  } while (value > 0);
  return Buffer.from(bytes);
}

/**
 * Decodifica Remaining Length a partir de um buffer TCP; retorna null se o cabeçalho ainda está incompleto.
 *
 * @param {Buffer} buffer
 * @param {number} [offset=1]
 * @returns {{ value: number, bytesUsed: number } | null}
 */
export function decodeRemainingLength(buffer, offset = 1) {
  let multiplier = 1;
  let value = 0;
  let bytesUsed = 0;

  while (bytesUsed < 4) {
    if (offset + bytesUsed >= buffer.length) {
      return null;
    }
    const encodedByte = buffer[offset + bytesUsed];
    value += (encodedByte & 0x7f) * multiplier;
    bytesUsed += 1;

    if ((encodedByte & 0x80) === 0) {
      return { value, bytesUsed };
    }
    multiplier *= 128;
  }

  throw new Error("Cabeçalho Remaining Length MQTT malformado (> 4 bytes).");
}

/**
 * Codifica string UTF-8 prefixada por tamanho de 2 bytes big-endian (MQTT 3.1.1 §1.5.3).
 *
 * @param {string} text
 * @returns {Buffer}
 */
export function encodeMqttString(text) {
  const utf8 = Buffer.from(String(text), "utf8");
  const header = Buffer.allocUnsafe(2);
  header.writeUInt16BE(utf8.length, 0);
  return Buffer.concat([header, utf8]);
}

/**
 * Verifica se a URL do broker está preenchida com valor real (não vazia e não placeholder do .env.example).
 *
 * @param {string} brokerUrl
 * @returns {boolean}
 */
export function isConfiguredBrokerUrl(brokerUrl) {
  if (typeof brokerUrl !== "string") {
    return false;
  }
  const trimmed = brokerUrl.trim();
  if (!trimmed) {
    return false;
  }
  if (trimmed.includes("seu-deployment.emqxsl.com")) {
    return false;
  }
  return trimmed.startsWith("mqtts://") || trimmed.startsWith("mqtt://");
}

/**
 * Cliente OASIS MQTT 3.1.1 nativo em Node.js sobre TLS 1.2+ (`mqtts://`) ou TCP (`mqtt://`).
 * Zero dependências externas, com SNI para EMQX Cloud Serverless, QoS 1 em comandos/assinatura,
 * keepalive PINGREQ/PINGRESP e reconexão automática com backoff exponencial (RF006, RN19, RNF15).
 */
export class MqttClient extends EventEmitter {
  /**
   * @param {{
   *   brokerUrl: string,
   *   username?: string,
   *   password?: string,
   *   clientId?: string,
   *   caCertPath?: string,
   *   caCertPem?: string | Buffer,
   *   rejectUnauthorized?: boolean,
   *   keepAliveSec?: number,
   *   reconnectInitialMs?: number,
   *   reconnectMaxMs?: number,
   *   publishAckTimeoutMs?: number,
   *   logger?: { log: Function, warn: Function, error: Function }
   * }} options
   */
  constructor(options) {
    super();
    this.brokerUrl = (options.brokerUrl || "").trim();
    this.username = options.username || "";
    this.password = options.password || "";
    this.clientId =
      options.clientId ||
      `g05-backend-${crypto.randomBytes(3).toString("hex")}`;
    this.caCertPath = options.caCertPath || "";
    this.caCertPem = options.caCertPem || null;
    this.rejectUnauthorized = options.rejectUnauthorized ?? true;
    this.keepAliveSec = Math.max(5, Number(options.keepAliveSec || DEFAULT_KEEPALIVE_S));
    this.reconnectInitialMs = options.reconnectInitialMs ?? RECONNECT_INITIAL_MS;
    this.reconnectMaxMs = options.reconnectMaxMs ?? RECONNECT_MAX_MS;
    this.publishAckTimeoutMs = options.publishAckTimeoutMs ?? PUBLISH_ACK_TIMEOUT_MS;
    this.logger = options.logger || console;

    /** @type {net.Socket | tls.TLSSocket | null} */
    this.socket = null;
    this.rxBuffer = Buffer.alloc(0);
    this.connected = false;
    this.closing = false;
    this.packetIdCounter = 0;
    this.awaitingPingResp = false;
    this.currentBackoffMs = this.reconnectInitialMs;
    this.reconnectAttempts = 0;
    this.lastError = null;
    this.lastConnectedAt = null;

    /** @type {NodeJS.Timeout | null} */
    this.keepAliveTimer = null;
    /** @type {NodeJS.Timeout | null} */
    this.reconnectTimer = null;

    /** @type {Map<number, { resolve: Function, timer: NodeJS.Timeout, type: string }>} */
    this.pendingAcks = new Map();
  }

  /**
   * Gera próximo Packet Identifier MQTT (1..65535).
   * @returns {number}
   */
  nextPacketId() {
    this.packetIdCounter = (this.packetIdCounter % 65535) + 1;
    return this.packetIdCounter;
  }

  /**
   * Abre conexão TCP ou TLS 1.2+ com o broker e inicia handshake MQTT 3.1.1.
   */
  connect() {
    if (!this.brokerUrl) {
      throw new Error("MQTT_BROKER_URL não configurado.");
    }
    this.closing = false;
    this.clearReconnectTimer();

    const parsed = new URL(this.brokerUrl);
    const isTls = parsed.protocol === "mqtts:";
    const isPlain = parsed.protocol === "mqtt:";
    if (!isTls && !isPlain) {
      throw new Error(`Protocolo MQTT não suportado: '${parsed.protocol}'. Use mqtts:// ou mqtt://.`);
    }

    const host = parsed.hostname;
    const port = Number(parsed.port || (isTls ? 8883 : 1883));

    let ca = this.caCertPem || undefined;
    if (!ca && this.caCertPath && fs.existsSync(this.caCertPath)) {
      ca = fs.readFileSync(this.caCertPath);
    }

    const onSocketReady = () => {
      this.sendConnectPacket();
    };

    const socket = isTls
      ? tls.connect(
          {
            host,
            port,
            ...(net.isIP(host) === 0 ? { servername: host } : {}), // SNI obrigatório para domínios (EMQX Cloud) e proibido pela RFC 6066 para IPs
            minVersion: "TLSv1.2",
            rejectUnauthorized: this.rejectUnauthorized,
            ...(ca ? { ca } : {}),
          },
          onSocketReady
        )
      : net.createConnection({ host, port }, onSocketReady);

    this.socket = socket;
    this.rxBuffer = Buffer.alloc(0);

    socket.on("data", (chunk) => this.handleIncomingChunk(chunk));
    socket.on("error", (err) => {
      this.lastError = err.message || String(err);
      this.emit("error", err);
    });
    socket.on("close", () => this.handleSocketClose(socket));
  }

  /**
   * Envia pacote CONNECT (MQTT 3.1.1) com Clean Session e credenciais dedicadas (RN19).
   */
  sendConnectPacket() {
    const hasUsername = this.username.length > 0;
    const hasPassword = this.password.length > 0;

    let connectFlags = 0x02; // Clean Session = 1
    if (hasUsername) connectFlags |= 0x80;
    if (hasPassword) connectFlags |= 0x40;

    const variableHeader = Buffer.concat([
      encodeMqttString("MQTT"),
      Buffer.from([0x04, connectFlags, (this.keepAliveSec >> 8) & 0xff, this.keepAliveSec & 0xff]),
    ]);

    const payloadParts = [encodeMqttString(this.clientId)];
    if (hasUsername) payloadParts.push(encodeMqttString(this.username));
    if (hasPassword) payloadParts.push(encodeMqttString(this.password));

    const body = Buffer.concat([variableHeader, ...payloadParts]);
    const packet = Buffer.concat([
      Buffer.from([PACKET_CONNECT << 4]),
      encodeRemainingLength(body.length),
      body,
    ]);

    this.writePacket(packet);
  }

  /**
   * Assina um filtro de tópico (ex.: jll/#) com QoS 1 e aguarda SUBACK.
   *
   * @param {string} topicFilter
   * @param {0 | 1} [qos=1]
   * @returns {Promise<boolean>}
   */
  subscribe(topicFilter, qos = 1) {
    if (!this.connected || !this.socket || this.socket.destroyed) {
      return Promise.resolve(false);
    }

    const packetId = this.nextPacketId();
    const header = Buffer.allocUnsafe(2);
    header.writeUInt16BE(packetId, 0);

    const body = Buffer.concat([header, encodeMqttString(topicFilter), Buffer.from([qos & 0x03])]);
    const packet = Buffer.concat([
      Buffer.from([(PACKET_SUBSCRIBE << 4) | 0x02]),
      encodeRemainingLength(body.length),
      body,
    ]);

    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.pendingAcks.delete(packetId);
        resolve(false);
      }, this.publishAckTimeoutMs);
      if (typeof timer.unref === "function") timer.unref();

      this.pendingAcks.set(packetId, { resolve, timer, type: "suback" });
      this.writePacket(packet);
    });
  }

  /**
   * Publica uma mensagem em um tópico MQTT (QoS 1 por padrão para comandos, aguardando PUBACK).
   *
   * @param {string} topic
   * @param {string | Buffer} payload
   * @param {{ qos?: 0 | 1, retain?: boolean }} [options]
   * @returns {Promise<boolean>}
   */
  publish(topic, payload, options = {}) {
    if (!this.connected || !this.socket || this.socket.destroyed) {
      return Promise.resolve(false);
    }

    const qos = options.qos ?? 1;
    const retain = Boolean(options.retain);
    const flags = ((qos & 0x03) << 1) | (retain ? 0x01 : 0x00);

    const topicBuf = encodeMqttString(topic);
    const payloadBuf = Buffer.isBuffer(payload) ? payload : Buffer.from(String(payload), "utf8");

    if (qos === 0) {
      const body = Buffer.concat([topicBuf, payloadBuf]);
      const packet = Buffer.concat([
        Buffer.from([(PACKET_PUBLISH << 4) | flags]),
        encodeRemainingLength(body.length),
        body,
      ]);
      return Promise.resolve(this.writePacket(packet));
    }

    const packetId = this.nextPacketId();
    const pidBuf = Buffer.allocUnsafe(2);
    pidBuf.writeUInt16BE(packetId, 0);

    const body = Buffer.concat([topicBuf, pidBuf, payloadBuf]);
    const packet = Buffer.concat([
      Buffer.from([(PACKET_PUBLISH << 4) | flags]),
      encodeRemainingLength(body.length),
      body,
    ]);

    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.pendingAcks.delete(packetId);
        resolve(false);
      }, this.publishAckTimeoutMs);
      if (typeof timer.unref === "function") timer.unref();

      this.pendingAcks.set(packetId, { resolve, timer, type: "puback" });
      const written = this.writePacket(packet);
      if (!written) {
        clearTimeout(timer);
        this.pendingAcks.delete(packetId);
        resolve(false);
      }
    });
  }

  /**
   * Processa chunks TCP recebidos, remontando pacotes MQTT fragmentados ou concatenados.
   *
   * @param {Buffer} chunk
   */
  handleIncomingChunk(chunk) {
    this.rxBuffer = this.rxBuffer.length === 0 ? chunk : Buffer.concat([this.rxBuffer, chunk]);

    while (this.rxBuffer.length >= 2) {
      let decodedLen;
      try {
        decodedLen = decodeRemainingLength(this.rxBuffer, 1);
      } catch (err) {
        this.lastError = err.message;
        this.socket?.destroy(err);
        return;
      }

      if (!decodedLen) {
        return; // Cabeçalho incompleto — aguarda próximo chunk TCP
      }

      const headerLen = 1 + decodedLen.bytesUsed;
      const totalPacketLen = headerLen + decodedLen.value;

      if (totalPacketLen > MAX_INCOMING_PACKET_BYTES) {
        this.socket?.destroy(new Error("Pacote MQTT excede tamanho máximo suportado."));
        return;
      }

      if (this.rxBuffer.length < totalPacketLen) {
        return; // Corpo do pacote ainda fragmentado
      }

      const firstByte = this.rxBuffer[0];
      const body = this.rxBuffer.subarray(headerLen, totalPacketLen);
      this.rxBuffer = this.rxBuffer.subarray(totalPacketLen);

      this.handlePacket(firstByte >> 4, firstByte & 0x0f, body);
    }
  }

  /**
   * Despacha um pacote MQTT completo conforme o tipo (CONNACK, PUBLISH, PUBACK, SUBACK, PINGRESP).
   */
  handlePacket(packetType, flags, body) {
    if (packetType === PACKET_CONNACK) {
      if (body.length < 2) {
        return;
      }
      const returnCode = body[1];
      if (returnCode !== 0) {
        const reason = CONNACK_REASONS[returnCode] || `CONNACK rejeitado (código ${returnCode}).`;
        this.lastError = reason;
        this.emit("error", new Error(reason));
        this.socket?.destroy();
        return;
      }

      this.connected = true;
      this.lastError = null;
      this.lastConnectedAt = new Date().toISOString();
      this.currentBackoffMs = this.reconnectInitialMs;
      this.startKeepAlive();
      this.emit("connect");
      return;
    }

    if (packetType === PACKET_PUBLISH) {
      if (body.length < 2) {
        return;
      }
      const topicLen = body.readUInt16BE(0);
      if (body.length < 2 + topicLen) {
        return;
      }
      const topic = body.subarray(2, 2 + topicLen).toString("utf8");
      const qos = (flags >> 1) & 0x03;
      const retain = (flags & 0x01) === 1;

      let payloadStart = 2 + topicLen;
      if (qos > 0) {
        if (body.length < payloadStart + 2) {
          return;
        }
        const packetId = body.readUInt16BE(payloadStart);
        payloadStart += 2;
        if (qos === 1) {
          this.sendPubAck(packetId);
        }
      }

      const payload = Buffer.from(body.subarray(payloadStart));
      this.emit("message", topic, payload, { qos, retain });
      return;
    }

    if (packetType === PACKET_PUBACK && body.length >= 2) {
      const packetId = body.readUInt16BE(0);
      const pending = this.pendingAcks.get(packetId);
      if (pending && pending.type === "puback") {
        clearTimeout(pending.timer);
        this.pendingAcks.delete(packetId);
        pending.resolve(true);
      }
      return;
    }

    if (packetType === PACKET_SUBACK && body.length >= 3) {
      const packetId = body.readUInt16BE(0);
      const grantedQos = body[2];
      const pending = this.pendingAcks.get(packetId);
      if (pending && pending.type === "suback") {
        clearTimeout(pending.timer);
        this.pendingAcks.delete(packetId);
        pending.resolve(grantedQos !== 0x80);
      }
      return;
    }

    if (packetType === PACKET_PINGRESP) {
      this.awaitingPingResp = false;
    }
  }

  sendPubAck(packetId) {
    const packet = Buffer.allocUnsafe(4);
    packet[0] = PACKET_PUBACK << 4;
    packet[1] = 2;
    packet.writeUInt16BE(packetId, 2);
    this.writePacket(packet);
  }

  startKeepAlive() {
    this.stopKeepAlive();
    this.awaitingPingResp = false;
    this.keepAliveTimer = setInterval(() => {
      if (!this.connected || !this.socket || this.socket.destroyed) {
        return;
      }
      if (this.awaitingPingResp) {
        this.lastError = "Timeout de PINGRESP no broker MQTT; reconectando.";
        this.socket.destroy();
        return;
      }
      this.awaitingPingResp = true;
      this.writePacket(Buffer.from([PACKET_PINGREQ << 4, 0x00]));
    }, this.keepAliveSec * 1000);
    if (typeof this.keepAliveTimer.unref === "function") {
      this.keepAliveTimer.unref();
    }
  }

  stopKeepAlive() {
    if (this.keepAliveTimer) {
      clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }
  }

  clearReconnectTimer() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  failAllPendingAcks() {
    for (const pending of this.pendingAcks.values()) {
      clearTimeout(pending.timer);
      pending.resolve(false);
    }
    this.pendingAcks.clear();
  }

  handleSocketClose(closedSocket) {
    if (this.socket && this.socket !== closedSocket) {
      return;
    }

    const wasConnected = this.connected;
    this.connected = false;
    this.socket = null;
    this.stopKeepAlive();
    this.failAllPendingAcks();

    if (wasConnected) {
      this.emit("disconnect");
    }

    if (!this.closing) {
      this.scheduleReconnect();
    }
  }

  scheduleReconnect() {
    this.clearReconnectTimer();
    const delayMs = this.currentBackoffMs;
    this.reconnectAttempts += 1;
    this.currentBackoffMs = Math.min(this.currentBackoffMs * 2, this.reconnectMaxMs);

    this.reconnectTimer = setTimeout(() => {
      if (!this.closing) {
        try {
          this.connect();
        } catch (err) {
          this.lastError = err.message || String(err);
          this.scheduleReconnect();
        }
      }
    }, delayMs);
    if (typeof this.reconnectTimer.unref === "function") {
      this.reconnectTimer.unref();
    }
  }

  writePacket(buffer) {
    if (!this.socket || this.socket.destroyed || !this.socket.writable) {
      return false;
    }
    this.socket.write(buffer);
    return true;
  }

  /**
   * Encerra a sessão MQTT de forma limpa (enviando DISCONNECT) e cancela reconexões.
   */
  disconnect() {
    this.closing = true;
    this.clearReconnectTimer();
    this.stopKeepAlive();
    this.failAllPendingAcks();

    if (this.socket && !this.socket.destroyed) {
      if (this.connected) {
        this.writePacket(Buffer.from([PACKET_DISCONNECT << 4, 0x00]));
      }
      this.socket.end();
      this.socket.destroy();
    }
    this.socket = null;
    this.connected = false;
  }

  /**
   * Retorna telemetria operacional do cliente MQTT sem jamais expor credenciais (RNF12).
   */
  getStats() {
    let host = null;
    let protocol = null;
    try {
      if (this.brokerUrl) {
        const u = new URL(this.brokerUrl);
        host = `${u.hostname}:${u.port || (u.protocol === "mqtts:" ? "8883" : "1883")}`;
        protocol = u.protocol.replace(":", "");
      }
    } catch {
      host = null;
    }
    return {
      connected: this.connected,
      protocol,
      host,
      clientId: this.clientId,
      reconnectAttempts: this.reconnectAttempts,
      lastConnectedAt: this.lastConnectedAt,
      lastError: this.lastError,
    };
  }
}
