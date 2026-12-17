#include "WaterFlowSensor.h"

#include <Arduino.h>

#include "Classifications.h"

namespace {
// Contagem dividida com a ISR. Fora da ISR, leitura e zeragem ficam dentro da trava.
volatile uint32_t waterPulseCount = 0;
portMUX_TYPE      waterPulseMux   = portMUX_INITIALIZER_UNLOCKED;

/** ISR de cada pulso do sensor Hall YF-S201 no GPIO 25. */
void IRAM_ATTR onWaterPulseISR() {
  portENTER_CRITICAL_ISR(&waterPulseMux);
  waterPulseCount = waterPulseCount + 1; // Atribuição simples: ++ em volatile é obsoleto no C++20
  portEXIT_CRITICAL_ISR(&waterPulseMux);
}

/** Lê e zera a contagem de pulsos. */
uint32_t takeWaterPulses() {
  portENTER_CRITICAL(&waterPulseMux);
  const uint32_t pulses = waterPulseCount;
  waterPulseCount = 0;
  portEXIT_CRITICAL(&waterPulseMux);
  return pulses;
}
}  // namespace

void WaterFlowSensor::begin() {
  pinMode(PIN_YFS201_PULSE, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PIN_YFS201_PULSE), onWaterPulseISR, FALLING);
}

void WaterFlowSensor::restart() {
  takeWaterPulses();
  lastCalcMs_ = millis();
}

float WaterFlowSensor::update() {
  const unsigned long nowMs = millis();
  float elapsedSec = (nowMs - lastCalcMs_) / MILLIS_PER_SECOND;
  if (elapsedSec <= 0.0f) elapsedSec = 1.0f;
  lastCalcMs_ = nowMs;

  const uint32_t pulses = takeWaterPulses();
  if (pulses > WATER_NOISE_MAX_PULSES) {
    readings_.sensorFault  = true; // O estado anterior fica; o LCD e o LED mostram a falha
    readings_.flowRateLmin = 0.0f;
    return elapsedSec;
  }

  readings_.sensorFault   = false;
  const float deltaLiters = pulses / PULSES_PER_LITER;
  readings_.flowRateLmin  = (deltaLiters / elapsedSec) * SECONDS_PER_MINUTE;
  readings_.totalLiters  += deltaLiters;
  readings_.status        = classifyWaterFlow(readings_.flowRateLmin);
  return elapsedSec;
}
