/**
 * @file MqttLink.h
 * @brief Enlace com o broker MQTT (RF005 / RF006 / RF043 / RNF04 / RNF15): sessão TLS aberta numa tarefa do núcleo 0,
 *        para o handshake não travar o loop, publicação das leituras em JSON e comandos remotos (RF030 / RF031).
 */
#pragma once

#include <PubSubClient.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <atomic>

#include "CommandParser.h"
#include "OfflineTelemetryQueue.h"
#include "config.h"

class AssetMonitor;

class MqttLink {
public:
  explicit MqttLink(AssetMonitor& monitor) : monitor_(monitor) {}

  /**
   * Configura o cliente uma única vez (transporte, broker, buffer, keepalive, timeout, client ID único com o final do
   * MAC e tópicos) e cria a tarefa de conexão. Chamar depois do boot: o Wi-Fi já está em modo estação.
   */
  void begin();

  /** Mantém a sessão sem travar o loop (ver MqttLink.cpp). Chamar uma vez por ciclo, depois de medir o Wi-Fi. */
  void maintain();

  /**
   * A cada publishIntervalMs(), publica uma mensagem JSON por leitura em jll/<propriedade>/<device_id>/<grandeza>.
   * Sem sessão com o broker, guarda as mensagens na fila em RAM e as reenvia quando a sessão volta (RF024).
   */
  void publishIfDue();

  /**
   * Sessão MQTT aberta? Use esta função em vez de client_.connected(): enquanto a tarefa de conexão roda, o loop não
   * pode tocar no cliente (connected() pode fechar o socket que a tarefa está usando).
   */
  bool isSessionUp();

  bool          isConnecting() const      { return connectInProgress_; }
  unsigned long lastPublishMs() const     { return lastPublishMs_; }
  unsigned long publishIntervalMs() const { return publishIntervalMs_; }
  uint32_t      publishedMessages() const { return publishedMessages_; }
  uint32_t      failedPublishes() const   { return failedPublishes_; }
  uint32_t      resentMessages() const    { return resentMessages_; }
  size_t        queuedMessages() const    { return offlineQueue_.size(); }
  size_t        queueCapacity() const     { return offlineQueue_.capacity(); }
  uint32_t      commandsAccepted() const  { return commandsAccepted_; }
  uint32_t      commandsRejected() const  { return commandsRejected_; }
  const char*   commandTopic() const      { return commandTopic_; }
  TaskHandle_t  connectTaskHandle() const { return connectTaskHandle_; }

private:
  static void   connectTaskEntry(void* link);
  void          runConnectTask();
  void          startConnectTask();
  void          configureTransport();
  bool          connectToBroker();
  void          reportAttemptResult();
  void          drainOfflineQueue();
  void          abortSession();
  void          printTlsFailureReason();
  void          onMessage(char* topic, uint8_t* payload, unsigned int length);
  CommandResult executeCommand(const CommandFields& fields);
  CommandResult executeSetPublishInterval(const CommandFields& fields);
  CommandResult executeAcknowledgeAlert(const CommandFields& fields);

  AssetMonitor&    monitor_;
  WiFiClientSecure secureClient_; // Usado quando MQTT_USE_TLS é verdadeiro
  WiFiClient       plainClient_;  // Usado só com SECRET_MQTT_USE_TLS 0
  PubSubClient     client_;
  char             clientId_[MQTT_CLIENT_ID_BUFFER_SIZE] = {0};
  char             statusTopic_[MQTT_TOPIC_BUFFER_SIZE]  = {0};
  char             commandTopic_[MQTT_TOPIC_BUFFER_SIZE] = {0};
  unsigned long    lastConnectAttemptMs_    = 0;
  unsigned long    lastPublishMs_           = 0;
  unsigned long    publishIntervalMs_       = MQTT_PUBLISH_INTERVAL_MS; // Muda pelo comando intervalo_publicacao (RF030)
  unsigned long    waitBeforeNextAttemptMs_ = 0;
  unsigned long    nextBackoffMs_           = MQTT_RETRY_INITIAL_MS;
  bool             warnedNotConfigured_     = false;
  bool             attemptResultPending_    = false; // Tentativa entregue à tarefa e ainda não registrada no Serial
  uint32_t         publishedMessages_       = 0;
  uint32_t         failedPublishes_         = 0;
  uint32_t         resentMessages_          = 0;
  uint32_t         commandsAccepted_        = 0;
  uint32_t         commandsRejected_        = 0;

  // Mensagens retidas durante quedas do Wi-Fi ou do broker, reenviadas com "reenviada":true (RF024 / RNF06)
  OfflineTelemetryQueue<OFFLINE_MQTT_QUEUE_CAPACITY, OFFLINE_MQTT_QUANTITY_SIZE, MQTT_PAYLOAD_BUFFER_SIZE> offlineQueue_;

  // Enquanto connectInProgress_ for true, só a tarefa de conexão usa o client_ e o loop não toca nele: a PubSubClient
  // não aguenta duas tarefas ao mesmo tempo.
  TaskHandle_t      connectTaskHandle_ = nullptr;
  std::atomic<bool> connectInProgress_{false};
  std::atomic<bool> connectSucceeded_{false};
};
