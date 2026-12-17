/**
 * @file EnergySensor.h
 * @brief Sensores de energia SCT-013 (corrente, GPIO 34) e AC_Voltage_LM358_V3 / ZMPT101B (tensão, GPIO 35):
 *        janela de 1 s com 1000 amostras/s, diagnóstico de curtos e fios soltos, potência e consumo (RF036 / RN09).
 */
#pragma once

#include <cstdint>

#include "types.h"

class EnergySensor {
public:
  /** Configura o ADC (12 bits, atenuação de 11 dB nos dois pinos) e descarta a primeira leitura de cada canal. */
  void begin();

  /**
   * Amostra os dois canais durante 1 segundo exato (1000 amostras/s). A janela só mede: nada de LCD (I²C) nem Serial
   * aqui dentro, para não atrasar as amostras. Os cliques do botão são tratados logo depois, no loop.
   */
  EnergyWindowMeasurement captureWindow() const;

  /** Diagnostica curtos e fios soltos e funde corrente (A) e tensão (V) em potência (W) e consumo acumulado (Wh). */
  void update(const EnergyWindowMeasurement& window, float elapsedSec);

  /** Leitura única dos dois pinos, para conferir a polarização de 1,65 V no boot. */
  void readBiasMillivolts(uint32_t& sctMv, uint32_t& zmptMv) const;

  const EnergyReadings& readings() const { return readings_; }

private:
  EnergyReadings readings_;
};
