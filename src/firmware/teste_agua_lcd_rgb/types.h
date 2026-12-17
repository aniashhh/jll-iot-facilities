/**
 * @file types.h
 * @brief Tipos comuns do firmware: telas do LCD, códigos de falha, qualidade das leituras, janela de energia e as
 *        leituras que cada sensor expõe (só a classe do sensor escreve nelas; os outros módulos só leem).
 *        Sem Arduino.h, para os testes no PC (#226).
 */
#pragma once

#include <cmath>
#include <cstdint>

#include "WelfordStats.h"
#include "config.h"

enum DisplayMode : uint8_t {
  MODE_WIFI   = 0, // Tela 0 (Estática): Status do Wi-Fi e RSSI (dBm)
  MODE_WATER  = 1, // Tela 1 (Estática): Status da Água + Vazão (L/m) + Consumo Acumulado (L)
  MODE_ENERGY = 2, // Tela 2 (Estática): Fusão SCT-013 + LM358_V3 -> Status + Consumo (Wh) + V, A, W
  MODE_SD     = 3, // Tela 3 (Estática): Status do Cartão SD ou Buffer RAM + Pinos SPI
  MODE_ENV    = 4  // Tela 4 (Estática): Ambiente (BME280: Temp/Umid) + Vibração (HW-072 P27)
};

enum SensorFaultCode : uint8_t {
  FAULT_NONE            = 0,
  FAULT_SCT_SHORT_GND   = 1, // GPIO 34 < 0.30V (Fio solto ou curto para GND)
  FAULT_SCT_SHORT_VCC   = 2, // GPIO 34 > 3.00V (Curto para 3.3V / resistor GND solto)
  FAULT_SCT_BAD_BIAS    = 3, // GPIO 34 fora da janela 1.20V..2.10V (Divisor 10k incorreto)
  FAULT_SCT_CLIPPED     = 4, // Onda cortando nos limites 0V/3.3V
  FAULT_ZMPT_SHORT_VCC  = 5, // GPIO 35 > 3.05V (Curto para 3.3V no pino OUT do LM358)
  FAULT_ZMPT_DISCONN    = 6  // GPIO 35 sem resposta coerente do operacional LM358
};

/** Qualidade de cada leitura publicada (RF003 / RN10 / RN12). */
enum ReadingQuality : uint8_t {
  QUALITY_VALID       = 0, // Dentro da faixa e obtida com o sensor íntegro
  QUALITY_INVALID     = 1, // Obtida, mas com falha elétrica ou ruído detectado no sensor
  QUALITY_UNAVAILABLE = 2  // Não obtida (ex.: sensor de tensão sem rede AC aplicada)
};

enum EnvSensorModel : uint8_t {
  ENV_SENSOR_NONE   = 0,
  ENV_SENSOR_BMP280 = 1, // Chip ID 0x58: mede temperatura (sem umidade)
  ENV_SENSOR_BME280 = 2  // Chip ID 0x60: mede temperatura e umidade
};

/** Janela de 1 s dos sensores de energia (EnergySensor::captureWindow). */
struct EnergyWindowMeasurement {
  uint32_t missedSamples = 0;
  uint32_t maxGapUs      = 0;
  uint32_t firstSampleUs = 0;
  uint32_t lastSampleUs  = 0;

  WelfordStats sct;  // Canal 1: Sensor de Corrente SCT-013 (GPIO 34), em mV
  WelfordStats zmpt; // Canal 2: Sensor de Tensão AC_Voltage_LM358_V3 / ZMPT101B (GPIO 35), em mV

  uint32_t sampleCount() const { return sct.count; }
};

/** Leituras do sensor de vazão YF-S201 (WaterFlowSensor). */
struct WaterReadings {
  float       flowRateLmin = 0.0f;
  float       totalLiters  = 0.0f;
  const char* status       = "PARADO"; // PARADO, LENTO, NORMAL ou LIMITE_EXCEDIDO (RN08)
  bool        sensorFault  = false;    // Ruído elétrico ou fio solto no GPIO 25
};

/** Leituras da fusão SCT-013 + AC_Voltage_LM358_V3 (EnergySensor). */
struct EnergyReadings {
  float           sctOffsetVolts     = ADC_BIAS_MIDSCALE_VOLTS;
  float           sctAcRmsMv         = 0.0f;
  float           nominalAmps        = 0.0f;
  float           zmptOffsetVolts    = ADC_BIAS_MIDSCALE_VOLTS;
  float           zmptAcRmsMv        = 0.0f;
  float           mainsVoltageV      = NAN;
  float           activePowerW       = NAN;
  float           totalEnergyWh      = 0.0f; // Consumo acumulado integrado no tempo (Watt-hora)
  bool            valid              = true;
  bool            powerValid         = false; // Só é true com SCT-013 íntegro E tensão AC efetivamente medida (RN12)
  bool            zmptModuleHealthy  = true;
  bool            zmptMainsEnergized = false;
  SensorFaultCode fault              = FAULT_NONE;
  const char*     status             = "PARADO";
};

/** Leituras do BME280/BMP280 (I²C) e do HW-072 (GPIO 27) (EnvironmentVibrationSensor). */
struct EnvironmentReadings {
  EnvSensorModel model              = ENV_SENSOR_NONE;
  uint8_t        i2cAddress         = BME280_I2C_PRIMARY_ADDR;
  float          temperatureC       = NAN;
  float          humidityPct        = NAN;
  ReadingQuality temperatureQuality = QUALITY_UNAVAILABLE;
  ReadingQuality humidityQuality    = QUALITY_UNAVAILABLE;
  float          vibrationHz        = 0.0f;
  uint8_t        vibrationLevel     = 0; // LOW
  ReadingQuality vibrationQuality   = QUALITY_VALID;
  const char*    vibrationStatus    = "NORMAL";
};

/** Estado da conexão Wi-Fi (WifiMonitor). */
struct WifiReadings {
  bool        connected    = false; // Sempre reflete WiFi.status() real (sem valores assumidos)
  int32_t     rssiDbm      = 0;
  const char* qualityLabel = "Desconectado";
};
