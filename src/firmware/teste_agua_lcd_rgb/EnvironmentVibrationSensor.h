/**
 * @file EnvironmentVibrationSensor.h
 * @brief Ambiente (BME280 ou BMP280 no I²C, GPIOs 21 e 22) e vibração (HW-072 no GPIO 27) (RF001 / RF003 / RN12).
 *        Sensor desconectado não trava o loop: as leituras saem como indisponíveis e o sensor é procurado de novo.
 */
#pragma once

#include <Adafruit_BME280.h>
#include <Adafruit_BMP280.h>

#include "types.h"

class EnvironmentVibrationSensor {
public:
  /** Liga a interrupção da vibração e procura o BME/BMP280. Chamar depois de Wire.begin(). */
  void begin();

  /** Zera os pulsos de vibração contados durante o boot. */
  void resetVibrationPulses();

  /** Lê temperatura e umidade e calcula a taxa de vibração do último ciclo (elapsedSec segundos). */
  void update(float elapsedSec);

  const EnvironmentReadings& readings() const { return readings_; }

private:
  bool initSensor();
  void updateEnvironment();
  void updateVibration(float elapsedSec);
  void markEnvironmentUnavailable();

  Adafruit_BME280     bme280_;
  Adafruit_BMP280     bmp280_;
  EnvironmentReadings readings_;
  bool                sensorConnected_  = false;
  bool                loggedDiagnostic_ = false; // Evita repetir no Serial o motivo da falha a cada ciclo
};
