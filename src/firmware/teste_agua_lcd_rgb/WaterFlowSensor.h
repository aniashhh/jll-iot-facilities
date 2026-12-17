/**
 * @file WaterFlowSensor.h
 * @brief Sensor de vazão YF-S201 no GPIO 25 (RF036 / RN08): conta os pulsos por interrupção e calcula vazão (L/min),
 *        volume acumulado (L) e estado. Mais de WATER_NOISE_MAX_PULSES pulsos no ciclo indicam ruído ou fio solto.
 */
#pragma once

#include "types.h"

class WaterFlowSensor {
public:
  /** Configura o pino e liga a interrupção dos pulsos. */
  void begin();

  /** Zera os pulsos contados durante o boot e começa a contar o tempo do primeiro ciclo. */
  void restart();

  /**
   * Calcula a vazão e o volume com os pulsos do último ciclo.
   * @return Segundos decorridos desde o último cálculo (reaproveitados na energia e na vibração).
   */
  float update();

  const WaterReadings& readings() const { return readings_; }

private:
  WaterReadings readings_;
  unsigned long lastCalcMs_ = 0;
};
