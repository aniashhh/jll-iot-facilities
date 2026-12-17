/**
 * @file SystemHealth.h
 * @brief Saúde do sistema: watchdog do loop (RNF06), memória livre e relatório de telemetria no Monitor Serial.
 */
#pragma once

#include <Arduino.h>

#include "types.h"

class AssetMonitor;
class ModeButton;
class MqttLink;
class SdLogger;

/**
 * Formata uma linha em buffer fixo e a envia ao Monitor Serial. O printf do core ESP32 usa 64 bytes de pilha e aloca
 * no heap (malloc) quando a linha passa disso; com buffer estático nenhuma alocação ocorre a cada volta do loop.
 * O buffer é um só: use apenas na tarefa do loop (a tarefa de conexão MQTT usa Serial.printf).
 */
void serialPrintFormatted(const char* format, ...) __attribute__((format(printf, 1, 2)));

/**
 * Liga o watchdog de tarefas para o loop (RNF06): se o loop() passar WATCHDOG_TIMEOUT_S sem chamar
 * esp_task_wdt_reset(), o ESP32 reinicia sozinho. Também avisa quando o reinício anterior veio do watchdog.
 */
void startLoopWatchdog();

/**
 * Memória disponível: heap livre agora, menor valor desde o boot e maior bloco contíguo. Heap livre caindo ao longo do
 * tempo indica vazamento; maior bloco caindo com heap livre estável indica fragmentação. Também mostra a menor sobra
 * de pilha da tarefa de conexão MQTT: perto de zero, aumente MQTT_CONNECT_TASK_STACK_BYTES.
 */
void reportMemoryUsage(TaskHandle_t mqttConnectTask);

/** Relatório completo de telemetria e diagnóstico de falhas no Monitor Serial (115200 bps). */
void printSystemDiagnostics(const EnergyWindowMeasurement& window, const AssetMonitor& monitor, MqttLink& mqtt,
                            const SdLogger& sdLogger, const ModeButton& button);
