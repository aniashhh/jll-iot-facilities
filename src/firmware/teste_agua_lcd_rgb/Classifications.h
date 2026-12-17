/**
 * @file Classifications.h
 * @brief Regras de classificação das leituras: água, energia, tensão da rede, vibração, sinal Wi-Fi e qualidade.
 *        Funções puras: só recebem valores e devolvem a classificação. Sem Arduino.h, para os testes no PC (#226).
 */
#pragma once

#include <cmath>
#include <cstdint>

#include "config.h"
#include "types.h"

/** Estado da vazão do YF-S201 (RN08): PARADO, LENTO (alerta de vazamento), NORMAL ou LIMITE_EXCEDIDO. */
inline const char* classifyWaterFlow(float flowRateLmin) {
  if (flowRateLmin < FLOW_STOPPED_MAX_LMIN) return "PARADO";
  if (flowRateLmin < FLOW_SLOW_MAX_LMIN)    return "LENTO";
  if (flowRateLmin <= FLOW_NORMAL_MAX_LMIN) return "NORMAL";
  return "LIMITE_EXCEDIDO";
}

/** Estado do subsistema elétrico pela corrente eficaz medida (NBR 5410, circuito de 20 A). */
inline const char* classifyEnergyStatus(SensorFaultCode fault, float currentAmps) {
  if (fault != FAULT_NONE) return "ERRO_SENSOR";
  if (currentAmps <= CURRENT_STOPPED_MAX_A) return "PARADO";
  if (currentAmps <= CURRENT_NORMAL_MAX_A)  return "NORMAL";
  return "ALERTA_SOBRECARGA";
}

/** Descrição textual detalhada do código de falha elétrica para o Monitor Serial. */
inline const char* getFaultDescription(SensorFaultCode fault) {
  switch (fault) {
    case FAULT_NONE:           return "OK (Sem falhas eletricas)";
    case FAULT_SCT_SHORT_GND:  return "ERRO P34: Tensao < 0.30V (Fio do SCT-013 solto ou em curto com GND)";
    case FAULT_SCT_SHORT_VCC:  return "ERRO P34: Tensao > 3.00V (Curto com +3.3V ou resistor R5 sem GND)";
    case FAULT_SCT_BAD_BIAS:   return "ERRO P34: Divisor de 1.65V fora da faixa (Verifique os 2 resistores de 10kOhm)";
    case FAULT_SCT_CLIPPED:    return "ALERTA P34: Sinal saturado nos limites do ADC (Sobrecorrente ou mau contato P2)";
    case FAULT_ZMPT_SHORT_VCC: return "ERRO P35: Curto com +3.3V no pino OUT do sensor AC_Voltage_LM358_V3";
    case FAULT_ZMPT_DISCONN:   return "ERRO P35: Sensor de tensao AC_Voltage_LM358_V3 desconectado";
    default:                   return "ERRO DESCONHECIDO";
  }
}

/** Integridade elétrica da malha do SCT-013 (GPIO 34) e do LM358_V3 (GPIO 35) na janela de 1 s. */
inline SensorFaultCode diagnoseEnergyHardware(const EnergyWindowMeasurement& measurement) {
  if (measurement.sampleCount() < MIN_SAMPLES_PER_WINDOW) return FAULT_SCT_BAD_BIAS;

  if (measurement.sct.meanMv < SCT_SHORT_GND_MAX_MV) return FAULT_SCT_SHORT_GND;
  if (measurement.sct.meanMv > SCT_SHORT_VCC_MIN_MV) return FAULT_SCT_SHORT_VCC;
  if (measurement.sct.meanMv < SCT_BIAS_MIN_OK_MV || measurement.sct.meanMv > SCT_BIAS_MAX_OK_MV) {
    return FAULT_SCT_BAD_BIAS;
  }
  if (measurement.sct.minMv <= ADC_CLIP_LOW_MV || measurement.sct.maxMv >= ADC_CLIP_HIGH_MV) return FAULT_SCT_CLIPPED;
  if (measurement.zmpt.meanMv > ZMPT_SHORT_VCC_MIN_MV) return FAULT_ZMPT_SHORT_VCC;
  return FAULT_NONE;
}

/** Tensão medida e estado do sensor de tensão. */
struct MainsVoltageEvaluation {
  float volts;          // NAN quando não há rede AC medida
  bool  moduleHealthy;  // Saída do LM358 sem curto com +3,3 V
  bool  mainsEnergized; // Rede ligada no borne L/N, com tensão plausível
};

/**
 * Tensão eficaz da rede pelo AC_Voltage_LM358_V3 / ZMPT101B (GPIO 35), a partir do nível DC e do RMS do sinal (mV).
 * Sem rede AC plausível (>= MAINS_MIN_PLAUSIBLE_VOLTS), marca mainsEnergized = false e devolve NAN: nunca assume 220 V
 * nominais (RN12 — Card #223).
 */
inline MainsVoltageEvaluation evaluateMainsVoltage(double zmptMeanMv, double zmptRmsMv) {
  const bool healthy = (zmptMeanMv <= ZMPT_SHORT_VCC_MIN_MV);
  if (healthy && zmptRmsMv >= ZMPT_MIN_ACTIVE_MV_RMS) {
    const float measuredV = (float)(zmptRmsMv * ZMPT_VOLTS_PER_MV_RMS);
    if (measuredV >= MAINS_MIN_PLAUSIBLE_VOLTS) return {measuredV, healthy, true};
  }
  return {NAN, healthy, false};
}

/** Estado da vibração do HW-072 pela taxa de disparos (pulsos/s). */
inline const char* classifyVibration(float vibrationHz) {
  if (vibrationHz >= VIBRATION_HIGH_MIN_HZ) return "VIBRACAO_ALTA";
  if (vibrationHz >= VIBRATION_LOW_MIN_HZ)  return "VIBRACAO_LEVE";
  return "NORMAL";
}

/** Classificação do sinal Wi-Fi conforme os limiares da RN24 (seção 3.3.2). */
inline const char* classifyWifiSignal(bool connected, int32_t rssiDbm) {
  if (!connected) return "Desconectado";
  if (rssiDbm >= WIFI_RSSI_STABLE_MIN_DBM) return "Estavel";
  if (rssiDbm >= WIFI_RSSI_WEAK_MIN_DBM)   return "Instavel";
  return "Critico";
}

/** Texto da qualidade da leitura usado no JSON (RF003). */
inline const char* readingQualityLabel(ReadingQuality quality) {
  switch (quality) {
    case QUALITY_VALID:   return "valida";
    case QUALITY_INVALID: return "invalida";
    default:              return "indisponivel";
  }
}
