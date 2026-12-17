#include "SystemHealth.h"

#include <esp_task_wdt.h>
#include <stdarg.h>
#include <stdio.h>

#include "AssetMonitor.h"
#include "Classifications.h"
#include "ModeButton.h"
#include "MqttLink.h"
#include "NetworkCredentials.h"
#include "SdLogger.h"
#include "WifiMonitor.h"

void serialPrintFormatted(const char* format, ...) {
  static char lineBuffer[SERIAL_LINE_BUFFER_SIZE];

  va_list arguments;
  va_start(arguments, format);
  const int length = vsnprintf(lineBuffer, sizeof(lineBuffer), format, arguments);
  va_end(arguments);

  if (length <= 0) return;
  const size_t bytesToSend = ((size_t)length < sizeof(lineBuffer)) ? (size_t)length : sizeof(lineBuffer) - 1;
  Serial.write((const uint8_t*)lineBuffer, bytesToSend);
}

void startLoopWatchdog() {
  if (esp_reset_reason() == ESP_RST_TASK_WDT) {
    Serial.println("[WATCHDOG] O ultimo reinicio veio do watchdog: o loop travou. Totais de agua e energia recomecaram do zero.");
  }

  // O core já liga o watchdog com 5 s, mas vigiando só a tarefa ociosa do núcleo 0; aqui o tempo sobe e a tarefa do
  // loop passa a ser vigiada.
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  const esp_task_wdt_config_t watchdogConfig = {
    .timeout_ms     = (uint32_t)(WATCHDOG_TIMEOUT_S * MILLIS_PER_SECOND_UL),
    .idle_core_mask = 1 << 0, // Mantém a tarefa ociosa do núcleo 0 vigiada, como o core já fazia
    .trigger_panic  = true,
  };
  esp_err_t result = esp_task_wdt_reconfigure(&watchdogConfig);
#else
  esp_err_t result = esp_task_wdt_init(WATCHDOG_TIMEOUT_S, true);
#endif
  if (result == ESP_OK) result = esp_task_wdt_add(nullptr);
  if (result != ESP_OK) {
    serialPrintFormatted("[WATCHDOG] ERRO %d ao ligar o watchdog do loop; o no segue sem ele.\n", (int)result);
    return;
  }
  serialPrintFormatted("[WATCHDOG] Ligado: reinicia o ESP32 se o loop travar por %lu s.\n", (unsigned long)WATCHDOG_TIMEOUT_S);
}

void reportMemoryUsage(TaskHandle_t mqttConnectTask) {
  serialPrintFormatted("[MEMORIA] Heap livre: %lu B | Minimo desde o boot: %lu B | Maior bloco livre: %lu B\n",
                       (unsigned long)ESP.getFreeHeap(),
                       (unsigned long)ESP.getMinFreeHeap(),
                       (unsigned long)ESP.getMaxAllocHeap());
  if (mqttConnectTask != nullptr) {
    serialPrintFormatted("[MEMORIA] Tarefa MQTT: menor sobra de pilha %lu B de %lu B\n",
                         (unsigned long)uxTaskGetStackHighWaterMark(mqttConnectTask),
                         (unsigned long)MQTT_CONNECT_TASK_STACK_BYTES);
  }
}

namespace {

void printEnergyAndWater(const EnergyWindowMeasurement& window, const AssetMonitor& monitor) {
  const EnergyReadings& energy = monitor.energy();
  const WaterReadings&  water  = monitor.water();

  serialPrintFormatted("  [ENERGIA - FUSAO SCT013 + LM358_V3] Status: %s | Diagnostico: %s\n",
                       energy.status, getFaultDescription(energy.fault));
  serialPrintFormatted("    -> SCT-013 (GPIO 34)   : Bias DC = %.3f V (min=%lu mV, max=%lu mV) | Sinal AC = %.2f mV RMS | Corrente I = %.3f A\n",
                       energy.sctOffsetVolts, (unsigned long)window.sct.minMv, (unsigned long)window.sct.maxMv,
                       energy.sctAcRmsMv, energy.nominalAmps);
  char voltageLog[28];
  char powerLog[28];
  if (energy.zmptModuleHealthy && energy.zmptMainsEnergized && isfinite(energy.mainsVoltageV)) {
    snprintf(voltageLog, sizeof(voltageLog), "%.1f V", energy.mainsVoltageV);
  } else {
    snprintf(voltageLog, sizeof(voltageLog), "--- V (indisponivel)");
  }
  if (energy.powerValid && isfinite(energy.activePowerW)) {
    snprintf(powerLog, sizeof(powerLog), "%.1f W", energy.activePowerW);
  } else {
    snprintf(powerLog, sizeof(powerLog), "--- W (indisponivel)");
  }

  serialPrintFormatted("    -> LM358_V3 (GPIO 35)  : Nivel DC = %.3f V (min=%lu mV, max=%lu mV) | Sinal AC = %.2f mV RMS | Tensao V   = %s\n",
                       energy.zmptOffsetVolts, (unsigned long)window.zmpt.minMv, (unsigned long)window.zmpt.maxMv,
                       energy.zmptAcRmsMv, voltageLog);
  serialPrintFormatted("    -> POTENCIA E CONSUMO  : P = V x I = %s | Consumo Acumulado = %.4f Wh (%.6f kWh)\n",
                       powerLog, energy.totalEnergyWh, energy.totalEnergyWh / WATTS_PER_KILOWATT);

  serialPrintFormatted("  [AGUA - YF-S201 (GPIO 25)] Status: %s | Vazao = %.2f L/min | Volume Acumulado = %.3f L\n",
                       water.status, water.flowRateLmin, water.totalLiters);
}

void printEnvironment(const EnvironmentReadings& environment) {
  const char* envModelName = (environment.model == ENV_SENSOR_BME280) ? "BME280"
                           : (environment.model == ENV_SENSOR_BMP280) ? "BMP280" : "BME/BMP280";
  char tempLog[20];
  char humLog[28];
  if (environment.temperatureQuality == QUALITY_VALID) snprintf(tempLog, sizeof(tempLog), "%.1f C", environment.temperatureC);
  else snprintf(tempLog, sizeof(tempLog), "indisponivel");
  if (environment.humidityQuality == QUALITY_VALID) snprintf(humLog, sizeof(humLog), "%.1f %%", environment.humidityPct);
  else if (environment.model == ENV_SENSOR_BMP280) snprintf(humLog, sizeof(humLog), "indisponivel (BMP280)");
  else snprintf(humLog, sizeof(humLog), "indisponivel");

  serialPrintFormatted("  [AMBIENTE - %s (I2C 0x%02X)] Qualidade T/U: %s/%s | Temp = %s | Umid = %s\n",
                       envModelName, environment.i2cAddress,
                       readingQualityLabel(environment.temperatureQuality), readingQualityLabel(environment.humidityQuality),
                       tempLog, humLog);
  serialPrintFormatted("  [VIBRACAO - HW-072 (GPIO 27)] Qualidade: %s | Status: %s | Nivel DO = %u | Taxa = %.1f pulsos/s\n",
                       readingQualityLabel(environment.vibrationQuality), environment.vibrationStatus,
                       (unsigned int)environment.vibrationLevel,
                       isfinite(environment.vibrationHz) ? environment.vibrationHz : 0.0f);
}

void printConnectivity(const AssetMonitor& monitor, MqttLink& mqtt, const SdLogger& sdLogger, const ModeButton& button) {
  const WifiReadings& wifi = monitor.wifi();

  serialPrintFormatted("  [PERIFERICOS] Botao P32: %s | Cartao SD: %s (CSV=%lu, FilaSD=%lu/%lu) | Wi-Fi: %s (%ld dBm)\n",
                       button.isStuckLow() ? "ERRO (Travado em GND!)" : "OK",
                       sdLogger.isReady() ? "CONECTADO (Gravando CSV)" : "AUSENTE (Buffer RAM Ativo)",
                       (unsigned long)sdLogger.rowCount(), (unsigned long)sdLogger.queuedRows(),
                       (unsigned long)sdLogger.queueCapacity(),
                       wifi.qualityLabel, (long)wifi.rssiDbm);
  serialPrintFormatted("  [MQTT] Broker %s:%u: %s | Publicadas: %lu | Reenviadas: %lu | Fila RAM: %lu/%lu | Falhas: %lu | Relogio NTP: %s\n",
                       MQTT_HOST, (unsigned int)MQTT_PORT,
                       mqtt.isConnecting() ? "CONECTANDO" : (mqtt.isSessionUp() ? "CONECTADO" : "DESCONECTADO"),
                       (unsigned long)mqtt.publishedMessages(), (unsigned long)mqtt.resentMessages(),
                       (unsigned long)mqtt.queuedMessages(), (unsigned long)mqtt.queueCapacity(),
                       (unsigned long)mqtt.failedPublishes(),
                       WifiMonitor::isClockSynchronized() ? "SINCRONIZADO" : "AGUARDANDO");
  serialPrintFormatted("  [COMANDOS] Topico %s | Aceitos: %lu | Rejeitados: %lu | Publicacao a cada %lu s | Alerta ciente: %s\n",
                       mqtt.commandTopic(), (unsigned long)mqtt.commandsAccepted(), (unsigned long)mqtt.commandsRejected(),
                       mqtt.publishIntervalMs() / MILLIS_PER_SECOND_UL,
                       monitor.isAlertAcknowledged() ? monitor.acknowledgedBy() : "nao");
}

}  // namespace

void printSystemDiagnostics(const EnergyWindowMeasurement& window, const AssetMonitor& monitor, MqttLink& mqtt,
                            const SdLogger& sdLogger, const ModeButton& button) {
  Serial.println("====================================================================================");
  serialPrintFormatted("[TELEMETRIA #%lu | Uptime: %lu s | Tela LCD Atual: Modo %u | Origem: %s]\n",
                       (unsigned long)(sdLogger.rowCount() + sdLogger.ramBufferedRows() + 1),
                       (unsigned long)monitor.uptimeSeconds(),
                       (unsigned int)button.displayMode(),
                       DATA_ORIGIN_LABEL);
  printEnergyAndWater(window, monitor);
  printEnvironment(monitor.environment());
  printConnectivity(monitor, mqtt, sdLogger, button);
}
