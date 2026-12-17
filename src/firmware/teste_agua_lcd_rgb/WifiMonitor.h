/**
 * @file WifiMonitor.h
 * @brief Conexão Wi-Fi (RF004), qualidade do sinal pelos limiares da RN24 e relógio NTP em UTC (RF002 / RN02).
 *        A reconexão não bloqueia o loop: WiFi.reconnect() retorna na hora e a associação ocorre em segundo plano.
 */
#pragma once

#include <cstddef>

#include "types.h"

class WifiMonitor {
public:
  /**
   * Conecta no boot com o SSID de secrets.h, esperando até WIFI_CONNECT_TIMEOUT_MS, e mede o sinal. Sem rede, o nó
   * segue offline e update() continua tentando reconectar; nenhum valor de sinal é assumido.
   */
  void connectAtBoot();

  /** Pede reconexão em segundo plano se a rede caiu e atualiza o estado, o RSSI (dBm) e a classificação. */
  void update();

  const WifiReadings& readings() const { return readings_; }

  /** true quando o relógio já foi sincronizado por NTP (data posterior a 01/01/2024). */
  static bool isClockSynchronized();

  /**
   * Escreve a data/hora atual em ISO 8601 UTC (ex.: 2026-11-10T17:32:05Z).
   * @return false se o relógio ainda não foi sincronizado (a leitura sai com timestamp null e ts_confiavel false, RN02).
   */
  static bool formatUtcTimestamp(char* buffer, size_t bufferSize);

private:
  void measure();
  void maintainConnection();
  void startNtpSyncOnce();

  WifiReadings  readings_;
  unsigned long lastReconnectAttemptMs_ = 0;
  bool          ntpSyncStarted_         = false;
};
