#include "WifiMonitor.h"

#include <Arduino.h>
#include <WiFi.h>
#include <time.h>

#include "Classifications.h"
#include "NetworkCredentials.h"

void WifiMonitor::connectAtBoot() {
  WiFi.mode(WIFI_STA);
  if (isWifiConfigured()) {
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
    const unsigned long startWait = millis();
    while (WiFi.status() != WL_CONNECTED && (millis() - startWait) < WIFI_CONNECT_TIMEOUT_MS) {
      delay(WIFI_CONNECT_POLL_MS);
    }
  }
  measure();
  lastReconnectAttemptMs_ = millis();
  if (readings_.connected) startNtpSyncOnce();
}

void WifiMonitor::update() {
  maintainConnection();
  measure();
}

/** Atualiza o estado da conexão, o RSSI e a classificação (Estavel, Instavel, Critico ou Desconectado). */
void WifiMonitor::measure() {
  readings_.connected    = (WiFi.status() == WL_CONNECTED);
  readings_.rssiDbm      = readings_.connected ? WiFi.RSSI() : 0;
  readings_.qualityLabel = classifyWifiSignal(readings_.connected, readings_.rssiDbm);
}

/**
 * Mantém a conexão sem bloquear o loop (RF004): se a rede caiu, pede uma nova tentativa a cada
 * WIFI_RECONNECT_INTERVAL_MS. Ao conectar, inicia a sincronização do relógio por NTP.
 */
void WifiMonitor::maintainConnection() {
  if (!isWifiConfigured()) return;

  if (WiFi.status() == WL_CONNECTED) {
    startNtpSyncOnce();
    return;
  }

  const unsigned long nowMs = millis();
  if (nowMs - lastReconnectAttemptMs_ < WIFI_RECONNECT_INTERVAL_MS) return;
  lastReconnectAttemptMs_ = nowMs;

  Serial.println("[WIFI] Sem conexao. Nova tentativa de reconexao em segundo plano...");
  WiFi.reconnect();
}

/**
 * Inicia uma única vez a sincronização do relógio interno por NTP, em UTC (o fuso é tratado na plataforma).
 * configTime() não bloqueia: o SNTP sincroniza em segundo plano e mantém o relógio atualizado.
 */
void WifiMonitor::startNtpSyncOnce() {
  if (ntpSyncStarted_) return;
  configTime(0, 0, NTP_PRIMARY_SERVER, NTP_SECONDARY_SERVER);
  ntpSyncStarted_ = true;
  Serial.println("[NTP] Sincronizacao do relogio iniciada (UTC).");
}

bool WifiMonitor::isClockSynchronized() {
  return time(nullptr) >= NTP_VALID_EPOCH_MIN;
}

bool WifiMonitor::formatUtcTimestamp(char* buffer, size_t bufferSize) {
  if (!isClockSynchronized()) return false;
  const time_t now = time(nullptr);
  struct tm utcTime;
  gmtime_r(&now, &utcTime);
  return strftime(buffer, bufferSize, "%Y-%m-%dT%H:%M:%SZ", &utcTime) > 0;
}
