#include "EnergySensor.h"

#include <Arduino.h>

#include "Classifications.h"

void EnergySensor::begin() {
  analogReadResolution(ADC_RESOLUTION_BITS);
  analogSetPinAttenuation(PIN_SCT_CURRENT,  ADC_11db);
  analogSetPinAttenuation(PIN_ZMPT_VOLTAGE, ADC_11db);
  (void)analogReadMilliVolts(PIN_SCT_CURRENT);
  (void)analogReadMilliVolts(PIN_ZMPT_VOLTAGE);
}

EnergyWindowMeasurement EnergySensor::captureWindow() const {
  EnergyWindowMeasurement measurement;
  const uint32_t startUs = micros();
  uint32_t nextSampleUs  = startUs;

  while ((uint32_t)(micros() - startUs) < SAMPLE_WINDOW_US) {
    const uint32_t nowUs     = micros();
    const int32_t  remaining = (int32_t)(nextSampleUs - nowUs);
    if (remaining > 0) {
      if (remaining > SAMPLE_SPIN_THRESHOLD_US) delayMicroseconds(remaining - SAMPLE_SPIN_GUARD_US);
      continue;
    }

    const uint32_t skipped = (uint32_t)(nowUs - nextSampleUs) / SAMPLE_PERIOD_US;
    measurement.missedSamples += skipped;
    nextSampleUs    += (skipped + 1) * SAMPLE_PERIOD_US;

    const uint32_t beforeUs = micros();
    const uint32_t sctMv    = analogReadMilliVolts(PIN_SCT_CURRENT);
    const uint32_t zmptMv   = analogReadMilliVolts(PIN_ZMPT_VOLTAGE);
    const uint32_t stampUs  = beforeUs + (uint32_t)(micros() - beforeUs) / 2;

    if (measurement.sampleCount() == 0) {
      measurement.firstSampleUs = stampUs;
    } else {
      const uint32_t gapUs = stampUs - measurement.lastSampleUs;
      if (gapUs > measurement.maxGapUs) measurement.maxGapUs = gapUs;
    }
    measurement.lastSampleUs = stampUs;

    measurement.sct.add(sctMv);
    measurement.zmpt.add(zmptMv);
  }
  return measurement;
}

void EnergySensor::update(const EnergyWindowMeasurement& window, float elapsedSec) {
  const MainsVoltageEvaluation mains = evaluateMainsVoltage(window.zmpt.meanMv, window.zmpt.rmsMv());

  readings_.fault              = diagnoseEnergyHardware(window);
  readings_.valid              = (readings_.fault == FAULT_NONE);
  readings_.sctOffsetVolts     = (float)(window.sct.meanMv / MILLIVOLTS_PER_VOLT);
  readings_.sctAcRmsMv         = (float)window.sct.rmsMv();
  readings_.zmptOffsetVolts    = (float)(window.zmpt.meanMv / MILLIVOLTS_PER_VOLT);
  readings_.zmptAcRmsMv        = (float)window.zmpt.rmsMv();
  readings_.zmptModuleHealthy  = mains.moduleHealthy;
  readings_.zmptMainsEnergized = mains.mainsEnergized;
  readings_.mainsVoltageV      = mains.volts;
  readings_.nominalAmps        = readings_.valid ? (float)(window.sct.rmsMv() * SCT_AMPS_PER_VOLT / MILLIVOLTS_PER_VOLT) : 0.0f;

  // Só calcula potência aparente e integra consumo quando a tensão AC foi realmente medida (RN12 — Card #223)
  readings_.powerValid   = readings_.valid && mains.moduleHealthy && mains.mainsEnergized && isfinite(mains.volts);
  readings_.activePowerW = readings_.powerValid ? (readings_.nominalAmps * readings_.mainsVoltageV) : NAN;

  if (readings_.powerValid && readings_.activePowerW > 0.0f) {
    readings_.totalEnergyWh += (readings_.activePowerW * (elapsedSec / SECONDS_PER_HOUR));
  }

  readings_.status = classifyEnergyStatus(readings_.fault, readings_.nominalAmps);
}

void EnergySensor::readBiasMillivolts(uint32_t& sctMv, uint32_t& zmptMv) const {
  sctMv  = analogReadMilliVolts(PIN_SCT_CURRENT);
  zmptMv = analogReadMilliVolts(PIN_ZMPT_VOLTAGE);
}
