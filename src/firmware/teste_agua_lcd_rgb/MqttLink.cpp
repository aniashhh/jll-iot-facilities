#include "MqttLink.h"

#include <Arduino.h>
#include <cstring>

#include "AssetMonitor.h"
#include "Classifications.h"
#include "NetworkCredentials.h"
#include "SystemHealth.h"
#include "WifiMonitor.h"

namespace {
constexpr size_t TLS_ERROR_TEXT_BUFFER_SIZE = 100; // Texto do último erro do mbedTLS no log de falha de conexão
constexpr size_t MAX_PUBLISHED_READINGS     = 10;

/** Uma leitura de sensor pronta para virar mensagem JSON. */
struct SensorReading {
  const char*    sensorId;  // Referência do sensor na lista de materiais (S1 a S5, U1)
  const char*    quantity;  // Grandeza medida (RN04) e último nível do tópico MQTT
  const char*    unit;      // Unidade padronizada (RN03)
  float          value;     // Publicado só quando a qualidade é válida; caso contrário vai como null (RN12)
  uint8_t        decimals;  // Casas decimais no JSON
  ReadingQuality quality;
};

/**
 * Escreve em buffer o tópico "<raiz>/<propriedade>/<device_id>/<sufixo>" (seção 3.3.5).
 * O sufixo é a grandeza medida (vazao, corrente...) ou "status".
 */
void buildMqttTopic(char* buffer, size_t bufferSize, const char* suffix) {
  snprintf(buffer, bufferSize, "%s/%s/%s/%s", MQTT_TOPIC_ROOT, MQTT_PROPERTY_ID, DEVICE_ID, suffix);
}

/**
 * Traduz o estado da PubSubClient (client_.state()) em um texto que aponta o que conferir. Os estados 4 e 5 são os
 * erros típicos de usuário, senha ou permissão ao configurar um broker novo, como o EMQX Cloud.
 */
const char* describeMqttState(int state) {
  switch (state) {
    case MQTT_CONNECTION_TIMEOUT:      return "o broker nao respondeu a tempo";
    case MQTT_CONNECTION_LOST:         return "conexao perdida";
    case MQTT_CONNECT_FAILED:          return "nao abriu a conexao: confira host, porta, rede, certificado (CA) e TLS";
    case MQTT_DISCONNECTED:            return "desconectado";
    case MQTT_CONNECTED:               return "conectado";
    case MQTT_CONNECT_BAD_PROTOCOL:    return "o broker nao aceita MQTT 3.1.1";
    case MQTT_CONNECT_BAD_CLIENT_ID:   return "client id rejeitado pelo broker";
    case MQTT_CONNECT_UNAVAILABLE:     return "servico MQTT do broker indisponivel";
    case MQTT_CONNECT_BAD_CREDENTIALS: return "usuario ou senha invalidos";
    case MQTT_CONNECT_UNAUTHORIZED:    return "nao autorizado: confira usuario, senha e permissoes no broker";
    default:                           return "estado desconhecido";
  }
}

/**
 * Reúne as leituras atuais de cada sensor no formato publicado, com unidade e qualidade.
 *  - sensor_id usa as referências da lista de materiais (Quadro 3): S3 = YF-S201, S2 = SCT-013-030, S5 = ZMPT101B,
 *    S1 = BMP280/BME280, S4 = HW-072, U1 = o próprio ESP32; potência e consumo são calculados com S2 e S5 (RF036).
 *  - Vibração: o HW-072 só indica se houve tremor, então o valor é a taxa de disparos em pulsos/s, não aceleração.
 *  - Umidade (10ª grandeza): decisão de escopo da POC — o protótipo físico final consolida o BMP280, que mede só
 *    temperatura. A medição física de umidade (BME280) fica como próximo passo, fora de escopo. Enquanto isso o
 *    firmware publica "umidade" como null com qualidade "indisponivel" (RN12, nunca 0), mantendo o contrato com
 *    mqttBridge.js e seed.sql pronto sem reprogramar o nó quando o BME280 for instalado.
 *  - O campo "grandeza" é também o último nível do tópico (jll/<propriedade>/<device_id>/<grandeza>).
 *  - Potência: o produto V_RMS x I_RMS é potência aparente, por isso a unidade é VA (RN03 / RF036).
 *  - Consumo: integrado no nó e publicado em kWh (RN03), assumindo fator de potência 1.
 *  - Tensão: sem rede AC aplicada ao ZMPT101B não há tensão medida (evaluateMainsVoltage devolve NAN); a leitura sai
 *    como indisponível (null), nunca como 220 V estimados (RF003 / RN12). Sem tensão medida, potência também é null
 *    e o consumo acumulado não é integrado.
 * @return Quantidade de leituras escritas em readings.
 */
size_t collectSensorReadings(const AssetMonitor& monitor, SensorReading readings[MAX_PUBLISHED_READINGS]) {
  const WaterReadings&       water       = monitor.water();
  const EnergyReadings&      energy      = monitor.energy();
  const EnvironmentReadings& environment = monitor.environment();

  const ReadingQuality waterQuality  = water.sensorFault ? QUALITY_INVALID : QUALITY_VALID;
  const ReadingQuality energyQuality = energy.valid      ? QUALITY_VALID   : QUALITY_INVALID;
  ReadingQuality voltageQuality      = QUALITY_VALID;
  if (!energy.zmptModuleHealthy)       voltageQuality = QUALITY_INVALID;
  else if (!energy.zmptMainsEnergized) voltageQuality = QUALITY_UNAVAILABLE;

  ReadingQuality powerQuality = QUALITY_VALID;
  if (!energy.valid || !energy.zmptModuleHealthy) powerQuality = QUALITY_INVALID;
  else if (!energy.powerValid)                    powerQuality = QUALITY_UNAVAILABLE;

  size_t count = 0;
  readings[count++] = {"S3",    "vazao",             "L/min",    water.flowRateLmin,       JSON_DECIMALS_FLOW_LMIN,  waterQuality};
  readings[count++] = {"S3",    "volume_acumulado",  "L",        water.totalLiters,        JSON_DECIMALS_VOLUME_L,   QUALITY_VALID};
  readings[count++] = {"S2",    "corrente",          "A",        energy.nominalAmps,       JSON_DECIMALS_CURRENT_A,  energyQuality};
  readings[count++] = {"S5",    "tensao",            "V",        energy.mainsVoltageV,     JSON_DECIMALS_VOLTAGE_V,  voltageQuality};
  readings[count++] = {"S2+S5", "potencia_aparente", "VA",       energy.activePowerW,      JSON_DECIMALS_POWER_VA,   powerQuality};
  readings[count++] = {"S2+S5", "consumo_acumulado", "kWh",      energy.totalEnergyWh / WATTS_PER_KILOWATT, JSON_DECIMALS_ENERGY_KWH, QUALITY_VALID};
  readings[count++] = {"U1",    "rssi",              "dBm",      (float)monitor.wifi().rssiDbm, JSON_DECIMALS_RSSI_DBM, QUALITY_VALID};
  readings[count++] = {"S1",    "temperatura",       "°C",       environment.temperatureC, JSON_DECIMALS_TEMP_C,     environment.temperatureQuality};
  readings[count++] = {"S1",    "umidade",           "%",        environment.humidityPct,  JSON_DECIMALS_HUMIDITY_PCT, environment.humidityQuality};
  readings[count++] = {"S4",    "vibracao",          "pulsos/s", environment.vibrationHz,  JSON_DECIMALS_VIBRATION_HZ, environment.vibrationQuality};
  return count;
}

/**
 * Monta o JSON de uma leitura com os campos obrigatórios da RN04 (device_id, sensor_id, grandeza, valor, unidade,
 * timestamp e qualidade), mais origem (RN22), reenviada (RF024) e ts_confiavel (RN02).
 * Leitura inválida ou indisponível vai com "valor": null, nunca 0 (RN12).
 * @param resent true quando o registro entra ou sai da fila offline de reenvio em RAM (RF024).
 * @return false se o JSON não coube no buffer.
 */
bool buildReadingJson(const SensorReading& reading, char* payload, size_t payloadSize, bool resent) {
  ReadingQuality quality = reading.quality;
  if (quality == QUALITY_VALID && !isfinite(reading.value)) quality = QUALITY_INVALID;

  char valueText[JSON_VALUE_TEXT_BUFFER_SIZE];
  if (quality == QUALITY_VALID) {
    snprintf(valueText, sizeof(valueText), "%.*f", (int)reading.decimals, reading.value);
  } else {
    snprintf(valueText, sizeof(valueText), "null");
  }

  char timestampText[JSON_TIMESTAMP_TEXT_BUFFER_SIZE];
  char utcTimestamp[UTC_TIMESTAMP_BUFFER_SIZE];
  const bool timestampReliable = WifiMonitor::formatUtcTimestamp(utcTimestamp, sizeof(utcTimestamp));
  if (timestampReliable) {
    snprintf(timestampText, sizeof(timestampText), "\"%s\"", utcTimestamp);
  } else {
    snprintf(timestampText, sizeof(timestampText), "null");
  }

  const int length = snprintf(payload, payloadSize,
    "{\"device_id\":\"%s\",\"sensor_id\":\"%s\",\"grandeza\":\"%s\",\"valor\":%s,\"unidade\":\"%s\","
    "\"timestamp\":%s,\"ts_confiavel\":%s,\"qualidade\":\"%s\",\"origem\":\"%s\",\"reenviada\":%s}",
    DEVICE_ID, reading.sensorId, reading.quantity, valueText, reading.unit,
    timestampText, timestampReliable ? "true" : "false",
    readingQualityLabel(quality), DATA_ORIGIN_LABEL, resent ? "true" : "false");

  return length > 0 && (size_t)length < payloadSize;
}

/** Imprime no Serial o começo do payload recebido, trocando caracteres não imprimíveis por '?'. */
void printPayloadPreview(const uint8_t* data, size_t length) {
  const size_t shown = (length < COMMAND_LOG_PREVIEW_LENGTH) ? length : COMMAND_LOG_PREVIEW_LENGTH;
  for (size_t index = 0; index < shown; ++index) {
    const uint8_t c = data[index];
    Serial.write((c >= 0x20 && c <= 0x7E) ? c : (uint8_t)'?');
  }
  if (length > shown) Serial.print("...");
  Serial.println();
}
}  // namespace

void MqttLink::begin() {
  uint8_t macAddress[MAC_ADDRESS_LENGTH];
  WiFi.macAddress(macAddress);
  snprintf(clientId_, sizeof(clientId_), "%s-%02X%02X%02X", DEVICE_ID, macAddress[MAC_NIC_FIRST_BYTE],
           macAddress[MAC_NIC_FIRST_BYTE + 1], macAddress[MAC_NIC_FIRST_BYTE + 2]);
  buildMqttTopic(statusTopic_, sizeof(statusTopic_), "status");
  buildMqttTopic(commandTopic_, sizeof(commandTopic_), MQTT_COMMAND_TOPIC_SUFFIX);

  configureTransport();
  client_.setCallback([this](char* topic, uint8_t* payload, unsigned int length) { onMessage(topic, payload, length); });
  client_.setServer(MQTT_HOST, MQTT_PORT);
  client_.setBufferSize(MQTT_PACKET_BUFFER_SIZE);
  client_.setKeepAlive(MQTT_KEEPALIVE_S);
  client_.setSocketTimeout(MQTT_SOCKET_TIMEOUT_S);
  startConnectTask(); // Depois da configuração: a tarefa usa o cliente já configurado
}

/**
 * Escolhe e configura o transporte da PubSubClient. Com TLS, usa a CA de secrets.h quando existir para validar o
 * broker; sem ela a conexão é criptografada, mas o servidor NÃO é validado (avisa no Serial).
 */
void MqttLink::configureTransport() {
  if (!MQTT_USE_TLS) {
    client_.setClient(plainClient_);
    Serial.println("[MQTT] AVISO: TLS desligado (SECRET_MQTT_USE_TLS 0). Texto puro descumpre o RNF15: use so no plano B local.");
    return;
  }

  if (MQTT_CA_CERT != nullptr) {
    secureClient_.setCACert(MQTT_CA_CERT);
  } else {
    secureClient_.setInsecure();
    Serial.println("[MQTT] AVISO: TLS sem validar o certificado do broker (defina SECRET_MQTT_CA_CERT em secrets.h).");
  }
  secureClient_.setHandshakeTimeout(MQTT_TLS_HANDSHAKE_TIMEOUT_S);
  secureClient_.setConnectionTimeout(MQTT_TLS_IO_TIMEOUT_MS);
  client_.setClient(secureClient_);
}

/**
 * Cria a tarefa de conexão. Sem broker configurado não cria (economiza a pilha). Se faltar memória, avisa e o nó segue
 * sem telemetria, gravando no SD normalmente.
 */
void MqttLink::startConnectTask() {
  if (!isMqttConfigured()) return;
  const BaseType_t created = xTaskCreatePinnedToCore(connectTaskEntry, "mqttConnect", MQTT_CONNECT_TASK_STACK_BYTES, this,
                                                     MQTT_CONNECT_TASK_PRIORITY, &connectTaskHandle_, MQTT_CONNECT_TASK_CORE);
  if (created != pdPASS) {
    connectTaskHandle_ = nullptr;
    Serial.println("[MQTT] ERRO: sem memoria para a tarefa de conexao. Telemetria desligada; o restante do no segue normal.");
  }
}

void MqttLink::connectTaskEntry(void* link) {
  static_cast<MqttLink*>(link)->runConnectTask();
}

/**
 * Tarefa (núcleo 0) que abre a sessão quando o loop pede (xTaskNotifyGive), para o handshake TLS não travar o loop.
 * Devolve o resultado em connectSucceeded_ e libera o cliente zerando connectInProgress_.
 */
void MqttLink::runConnectTask() {
  for (;;) {
    ulTaskNotifyTake(pdTRUE, portMAX_DELAY);
    connectSucceeded_  = connectToBroker();
    connectInProgress_ = false;
  }
}

/**
 * Tenta abrir sessão no broker (OASIS MQTT 3.1.1 sobre TLS 1.2, RFC 5246) registrando o Last Will and Testament
 * (MQTT_STATUS_OFFLINE_PAYLOAD com retain) no tópico de status: se o nó perder alimentação ou conectividade
 * abruptamente, o broker notifica a plataforma (RF043 / RN11). Quando conectado, assina o tópico de comandos (QoS 1)
 * e só então publica MQTT_STATUS_ONLINE_PAYLOAD retido. A sessão é limpa, então a assinatura precisa ser refeita a
 * cada conexão. Se a assinatura falhar, a conexão é desfeita para a próxima tentativa refazê-la, em vez de deixar o nó
 * "online" mas surdo a comandos.
 * Roda só dentro da tarefa de conexão, nunca no loop: o connect() com TLS bloqueia por vários segundos.
 * @return true se a sessão foi estabelecida e o tópico de comandos foi assinado.
 */
bool MqttLink::connectToBroker() {
  const bool useAuthentication = strlen(MQTT_USER) > 0;
  const bool connected = client_.connect(clientId_,
                                         useAuthentication ? MQTT_USER : nullptr,
                                         useAuthentication ? MQTT_PASSWORD : nullptr,
                                         statusTopic_,
                                         MQTT_LWT_QOS,
                                         MQTT_RETAIN_STATUS,
                                         MQTT_STATUS_OFFLINE_PAYLOAD);
  if (!connected) return false;

  // A PubSubClient não lê o SUBACK: true significa só que o pedido de assinatura foi enviado ao broker
  const bool subscribed = client_.subscribe(commandTopic_, MQTT_COMMAND_QOS);
  // Serial.printf e não serialPrintFormatted: o buffer estático dele é do loop, e aqui é a tarefa de conexão
  Serial.printf("[MQTT] Assinatura de comandos em %s (QoS %u): %s\n",
                commandTopic_, (unsigned int)MQTT_COMMAND_QOS, subscribed ? "pedido enviado" : "FALHOU");
  if (!subscribed) {
    client_.disconnect();
    return false;
  }

  client_.publish(statusTopic_, MQTT_STATUS_ONLINE_PAYLOAD, MQTT_RETAIN_STATUS);
  return true;
}

bool MqttLink::isSessionUp() {
  return !connectInProgress_ && client_.connected();
}

/**
 * Mantém a sessão sem travar o loop (RF006 / RNF04). Só tenta conectar com Wi-Fi ativo e respeita uma espera entre
 * tentativas que começa em MQTT_RETRY_INITIAL_MS e dobra a cada falha até MQTT_RETRY_MAX_MS, contada do fim da
 * tentativa anterior. A tentativa roda na tarefa de conexão: o loop só pede, segue medindo e, nas voltas seguintes,
 * lê o resultado. Conectado, processa o keepalive com client_.loop().
 * Casos tratados: broker ainda com os valores de exemplo do secrets.h (avisa uma vez e não tenta conectar); Wi-Fi
 * caído (encerra a sessão já inútil, sem DISCONNECT, e zera a espera para reconectar assim que a rede voltar); falha
 * de conexão (explica o motivo do estado e, com TLS, o erro do certificado ou do handshake).
 */
void MqttLink::maintain() {
  if (!isMqttConfigured()) {
    if (!warnedNotConfigured_) {
      warnedNotConfigured_ = true;
      Serial.println("[MQTT] Broker nao configurado: preencha SECRET_MQTT_HOST, SECRET_MQTT_USER e SECRET_MQTT_PASSWORD no secrets.h. Telemetria desligada; o restante do no segue normal.");
    }
    return;
  }
  if (connectTaskHandle_ == nullptr || connectInProgress_) return;

  if (attemptResultPending_) reportAttemptResult();

  if (!monitor_.wifi().connected) {
    if (isSessionUp()) {
      abortSession();
      Serial.println("[MQTT] Wi-Fi caiu: sessao encerrada sem DISCONNECT (o broker publica o Last Will 'offline'); reconecta quando a rede voltar.");
    }
    waitBeforeNextAttemptMs_ = 0;
    nextBackoffMs_           = MQTT_RETRY_INITIAL_MS;
    return;
  }

  if (isSessionUp()) {
    client_.loop();
    return;
  }

  if (millis() - lastConnectAttemptMs_ < waitBeforeNextAttemptMs_) return;

  serialPrintFormatted("[MQTT] Conectando ao broker %s:%u (%s, client id %s) em segundo plano...\n",
                       MQTT_HOST, (unsigned int)MQTT_PORT, MQTT_USE_TLS ? "TLS" : "texto puro", clientId_);
  attemptResultPending_ = true;
  connectInProgress_    = true;
  xTaskNotifyGive(connectTaskHandle_);
}

/** Registra no Serial o resultado da tentativa que a tarefa terminou e ajusta a espera até a próxima. */
void MqttLink::reportAttemptResult() {
  attemptResultPending_ = false;
  lastConnectAttemptMs_ = millis();
  if (connectSucceeded_) {
    waitBeforeNextAttemptMs_ = 0;
    nextBackoffMs_           = MQTT_RETRY_INITIAL_MS;
    serialPrintFormatted("[MQTT] Conectado! Status 'online' publicado em %s\n", statusTopic_);
    return;
  }

  waitBeforeNextAttemptMs_ = nextBackoffMs_;
  nextBackoffMs_           = (nextBackoffMs_ * MQTT_RETRY_BACKOFF_FACTOR > MQTT_RETRY_MAX_MS)
                               ? MQTT_RETRY_MAX_MS : nextBackoffMs_ * MQTT_RETRY_BACKOFF_FACTOR;
  const int failureState = client_.state();
  serialPrintFormatted("[MQTT] Falha na conexao (estado=%d: %s). Nova tentativa em %lu s; leituras, LCD e SD seguem normais.\n",
                       failureState, describeMqttState(failureState), waitBeforeNextAttemptMs_ / MILLIS_PER_SECOND_UL);
  printTlsFailureReason();
}

/**
 * Fecha o socket da sessão sem enviar DISCONNECT. Usada quando o Wi-Fi caiu: o pacote não chegaria ao broker, e uma
 * saída "limpa" faria o broker descartar o Last Will. Com a conexão cortada, ele publica "offline" quando o keepalive
 * vencer. A PubSubClient percebe o socket fechado na próxima chamada de connected().
 */
void MqttLink::abortSession() {
  if (MQTT_USE_TLS) {
    secureClient_.stop();
  } else {
    plainClient_.stop();
  }
}

/**
 * Depois de uma falha de conexão com TLS, imprime o último erro do mbedTLS (certificado, nome do servidor, handshake).
 * Sem isso a falha aparece só como "estado -2", sem indicar a causa.
 */
void MqttLink::printTlsFailureReason() {
  if (!MQTT_USE_TLS) return;

  char errorText[TLS_ERROR_TEXT_BUFFER_SIZE];
  const int errorCode = secureClient_.lastError(errorText, sizeof(errorText));
  if (errorCode != 0) {
    serialPrintFormatted("[MQTT] Detalhe do TLS (codigo %d): %s\n", errorCode, errorText);
  }
}

/**
 * Drena até OFFLINE_MQTT_DRAIN_PER_CYCLE (5) mensagens retidas na fila RAM assim que o broker reconecta (RF024).
 * Com as 10 grandezas do ciclo normal, a rajada máxima é de 15 msgs por ciclo: 50% de folga frente ao limite de
 * 30 msgs/s por device_id do mqttBridge.js (MQTT_DEVICE_MAX_PER_SEC). Usa isSessionUp() para respeitar o isolamento
 * da tarefa de conexão no núcleo 0 (#222 + #223).
 */
void MqttLink::drainOfflineQueue() {
  if (!isSessionUp() || offlineQueue_.empty()) return;

  static char topic[MQTT_TOPIC_BUFFER_SIZE];
  static decltype(offlineQueue_)::Entry pending;
  size_t drained = 0;

  while (drained < OFFLINE_MQTT_DRAIN_PER_CYCLE && offlineQueue_.peek(pending)) {
    buildMqttTopic(topic, sizeof(topic), pending.quantity);
    if (!client_.publish(topic, pending.payload)) {
      ++failedPublishes_;
      break;
    }
    offlineQueue_.pop();
    ++drained;
    ++resentMessages_;
    ++publishedMessages_;
  }

  if (drained > 0) {
    serialPrintFormatted("[MQTT REENVIO] %lu leitura(s) drenada(s) da fila RAM (restantes: %lu).\n",
                         (unsigned long)drained, (unsigned long)offlineQueue_.size());
  }
}

/**
 * A cada publishIntervalMs_ (padrão MQTT_PUBLISH_INTERVAL_MS; muda pelo comando intervalo_publicacao) publica as 10
 * grandezas no broker, uma mensagem JSON por leitura (RF005 / RF006). Quando o broker está configurado mas
 * desconectado (ou se uma publicação falhar), retém os payloads em RAM com reenviada=true e reenvia automaticamente
 * assim que isSessionUp() volta (RF024 — #223).
 * QoS: a PubSubClient só publica em QoS 0 (sem confirmação de entrega). A seção 3.3.5 prevê QoS 1; para adotá-lo
 * seria preciso trocar de biblioteca ou ajustar o documento.
 */
void MqttLink::publishIfDue() {
  if (!isMqttConfigured()) return;

  const unsigned long nowMs = millis();
  if (lastPublishMs_ != 0 && nowMs - lastPublishMs_ < publishIntervalMs_) return;
  lastPublishMs_ = nowMs;

  static char topic[MQTT_TOPIC_BUFFER_SIZE];
  static char payload[MQTT_PAYLOAD_BUFFER_SIZE];
  SensorReading readings[MAX_PUBLISHED_READINGS];
  const size_t readingCount = collectSensorReadings(monitor_, readings);

  if (!isSessionUp()) {
    size_t queuedNow = 0;
    for (size_t index = 0; index < readingCount; ++index) {
      if (buildReadingJson(readings[index], payload, sizeof(payload), true) &&
          offlineQueue_.push(readings[index].quantity, payload)) {
        ++queuedNow;
      }
    }
    serialPrintFormatted("[MQTT OFFLINE] %lu leituras retidas na fila RAM (%lu/%lu, descartadas=%lu).\n",
                         (unsigned long)queuedNow, (unsigned long)offlineQueue_.size(),
                         (unsigned long)offlineQueue_.capacity(), (unsigned long)offlineQueue_.droppedCount());
    return;
  }

  // Primeiro drena pendências retidas durante quedas anteriores de rede (RF024)
  drainOfflineQueue();

  uint32_t publishedNow = 0;
  for (size_t index = 0; index < readingCount; ++index) {
    buildMqttTopic(topic, sizeof(topic), readings[index].quantity);

    const bool built = buildReadingJson(readings[index], payload, sizeof(payload), false);
    const bool published = built && client_.publish(topic, payload);
    if (published) {
      ++publishedNow;
      ++publishedMessages_;
    } else {
      ++failedPublishes_;
      if (buildReadingJson(readings[index], payload, sizeof(payload), true)) {
        offlineQueue_.push(readings[index].quantity, payload);
      }
    }

    if (MQTT_LOG_PAYLOADS_TO_SERIAL) {
      Serial.print(published ? "[MQTT PUB] " : "[MQTT PUB FALHOU->FILA] ");
      Serial.print(topic);
      Serial.print(" ");
      Serial.println(payload);
    }
  }
  serialPrintFormatted("[MQTT] %lu/%lu leituras publicadas neste ciclo (fila RAM=%lu).\n",
                       (unsigned long)publishedNow, (unsigned long)readingCount,
                       (unsigned long)offlineQueue_.size());
}

/**
 * Callback da PubSubClient para toda mensagem recebida nos tópicos assinados. Curto e sem delay(): copia o payload
 * (que não vem terminado em '\0'), lê, executa e registra no Serial. Mensagem inválida é descartada e registrada com o
 * motivo, sem alterar o intervalo nem a ciência. Roda dentro de client_.loop(), no loop principal, e não publica nada
 * (a PubSubClient não é reentrante).
 */
void MqttLink::onMessage(char* topic, uint8_t* payload, unsigned int length) {
  if (strcmp(topic, commandTopic_) != 0) return;

  CommandResult result;
  if (length == 0) {
    result = CMD_ERR_EMPTY_PAYLOAD;
  } else if (length > COMMAND_PAYLOAD_MAX_LENGTH) {
    result = CMD_ERR_PAYLOAD_TOO_LARGE;
  } else if (memchr(payload, '\0', length) != nullptr) {
    result = CMD_ERR_MALFORMED_JSON; // um '\0' no meio esconderia o resto da mensagem da leitura
  } else {
    static char commandText[COMMAND_PAYLOAD_MAX_LENGTH + 1];
    memcpy(commandText, payload, length);
    commandText[length] = '\0';

    CommandFields fields;
    result = CommandParser::parse(commandText, fields);
    if (result == CMD_ACCEPTED) result = executeCommand(fields);
  }

  if (result == CMD_ACCEPTED) {
    ++commandsAccepted_;
    return;
  }

  ++commandsRejected_;
  serialPrintFormatted("[CMD REJEITADO] %s | payload (%u B): ", CommandParser::describe(result), length);
  printPayloadPreview(payload, length);
}

/** Despacha o comando já lido para a função do seu nome; nome ausente ou desconhecido é rejeitado. */
CommandResult MqttLink::executeCommand(const CommandFields& fields) {
  if (!fields.hasCommandName) return CMD_ERR_MISSING_FIELD;
  if (fields.commandNameLength > COMMAND_NAME_MAX_LENGTH) return CMD_ERR_UNKNOWN_COMMAND;

  if (strcmp(fields.commandName, COMMAND_SET_PUBLISH_INTERVAL) == 0) return executeSetPublishInterval(fields);
  if (strcmp(fields.commandName, COMMAND_ACKNOWLEDGE_ALERT) == 0) return executeAcknowledgeAlert(fields);
  return CMD_ERR_UNKNOWN_COMMAND;
}

/**
 * Comando intervalo_publicacao (RF030): muda a cadência de publicação, de 1 a 60 s (RNF09), sem reiniciar.
 * Só os campos "comando" e "valor" são aceitos. Valor inválido não altera o intervalo atual.
 */
CommandResult MqttLink::executeSetPublishInterval(const CommandFields& fields) {
  if (fields.hasUserId) return CMD_ERR_UNEXPECTED_FIELD;
  if (!fields.hasValue) return CMD_ERR_MISSING_FIELD;
  if (fields.value < PUBLISH_INTERVAL_MIN_S || fields.value > PUBLISH_INTERVAL_MAX_S) return CMD_ERR_VALUE_OUT_OF_RANGE;

  const unsigned long previousSeconds = publishIntervalMs_ / MILLIS_PER_SECOND_UL;
  publishIntervalMs_ = (unsigned long)fields.value * MILLIS_PER_SECOND_UL;
  serialPrintFormatted("[CMD OK] %s: publicacao a cada %ld s (antes: %lu s), sem reiniciar.\n",
                       COMMAND_SET_PUBLISH_INTERVAL, fields.value, previousSeconds);
  return CMD_ACCEPTED;
}

/**
 * Comando ciencia_alerta (RF031 / RN16): registra que um técnico viu o alerta ativo. Só os campos "comando" e
 * "user_id" são aceitos. Exige alerta ativo e ainda sem ciência; a ciência não apaga o alerta.
 */
CommandResult MqttLink::executeAcknowledgeAlert(const CommandFields& fields) {
  if (fields.hasValue) return CMD_ERR_UNEXPECTED_FIELD;
  if (!fields.hasUserId) return CMD_ERR_MISSING_FIELD;
  if (!CommandParser::isValidUserId(fields.userId, fields.userIdLength)) return CMD_ERR_VALUE_OUT_OF_RANGE;
  return monitor_.acknowledgeAlert(fields.userId);
}
