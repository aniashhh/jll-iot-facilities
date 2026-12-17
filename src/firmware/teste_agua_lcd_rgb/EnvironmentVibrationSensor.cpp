#include "EnvironmentVibrationSensor.h"

#include <Arduino.h>
#include <Wire.h>

#include "Classifications.h"
#include "SystemHealth.h"

namespace {
// Registrador de identificação do chip Bosch BMP280 (0x58) / BME280 (0x60)
constexpr uint8_t BME280_CHIP_ID_REG      = 0xD0;
constexpr uint8_t BMP280_EXPECTED_CHIP_ID = 0x58;
constexpr uint8_t BME280_EXPECTED_CHIP_ID = 0x60;

// Contagem dividida com a ISR. Fora da ISR, leitura e zeragem ficam dentro da trava.
volatile uint32_t vibrationPulseCount = 0;
portMUX_TYPE      vibrationPulseMux   = portMUX_INITIALIZER_UNLOCKED;

/** ISR de cada disparo da saída digital DO do HW-072 no GPIO 27. */
void IRAM_ATTR onVibrationPulseISR() {
  portENTER_CRITICAL_ISR(&vibrationPulseMux);
  vibrationPulseCount = vibrationPulseCount + 1;
  portEXIT_CRITICAL_ISR(&vibrationPulseMux);
}

/** Lê e zera a contagem de pulsos de vibração. */
uint32_t takeVibrationPulses() {
  portENTER_CRITICAL(&vibrationPulseMux);
  const uint32_t pulses = vibrationPulseCount;
  vibrationPulseCount = 0;
  portEXIT_CRITICAL(&vibrationPulseMux);
  return pulses;
}

/**
 * Lê o registrador Chip ID (0xD0) de um dispositivo Bosch no endereço I2C informado.
 * @return Byte lido (0x60 = BME280, 0x58 = BMP280) ou 0x00 em caso de falha.
 */
uint8_t readBoschChipId(uint8_t i2cAddr) {
  Wire.beginTransmission(i2cAddr);
  Wire.write(BME280_CHIP_ID_REG);
  if (Wire.endTransmission(false) != 0) return 0x00;
  if (Wire.requestFrom(i2cAddr, (uint8_t)1) != 1) return 0x00;
  return (uint8_t)Wire.read();
}
}  // namespace

void EnvironmentVibrationSensor::begin() {
  pinMode(PIN_VIBRATION_DO, INPUT);
  attachInterrupt(digitalPinToInterrupt(PIN_VIBRATION_DO), onVibrationPulseISR,
                  (VIBRATION_ACTIVE_LEVEL == HIGH) ? RISING : FALLING);

  if (!initSensor()) {
    Serial.println("[BME280] Nao encontrado no I2C (0x76/0x77) no boot; novas tentativas ocorrerao no loop.");
  }
}

void EnvironmentVibrationSensor::resetVibrationPulses() {
  takeVibrationPulses();
}

void EnvironmentVibrationSensor::update(float elapsedSec) {
  updateEnvironment();
  updateVibration(elapsedSec);
}

/**
 * Varre os endereços I2C padrão (0x76 e 0x77) e inicializa automaticamente BME280 (0x60) ou BMP280 (0x58).
 * Em caso de falha, registra no Serial o motivo sem repetir o log.
 */
bool EnvironmentVibrationSensor::initSensor() {
  bool anyAddressAcked = false;

  for (uint8_t addr : {BME280_I2C_PRIMARY_ADDR, BME280_I2C_FALLBACK_ADDR}) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() != 0) continue;

    anyAddressAcked = true;
    const uint8_t chipId = readBoschChipId(addr);
    if (chipId == BME280_EXPECTED_CHIP_ID && bme280_.begin(addr, &Wire)) {
      readings_.i2cAddress = addr;
      readings_.model      = ENV_SENSOR_BME280;
      sensorConnected_     = true;
      loggedDiagnostic_    = false;
      serialPrintFormatted("[AMBIENTE] BME280 inicializado no endereco I2C 0x%02X (Chip ID=0x60: Temp + Umid).\n",
                           readings_.i2cAddress);
      return true;
    }
    if (chipId == BMP280_EXPECTED_CHIP_ID && bmp280_.begin(addr, BMP280_EXPECTED_CHIP_ID)) {
      readings_.i2cAddress = addr;
      readings_.model      = ENV_SENSOR_BMP280;
      sensorConnected_     = true;
      loggedDiagnostic_    = false;
      serialPrintFormatted("[AMBIENTE] BMP280 inicializado no endereco I2C 0x%02X (Chip ID=0x58: somente Temp; Umid=indisponivel).\n",
                           readings_.i2cAddress);
      return true;
    }
    if (!loggedDiagnostic_) {
      loggedDiagnostic_ = true;
      serialPrintFormatted("[AMBIENTE] Endereco 0x%02X respondeu no I2C, mas Chip ID=0x%02X nao e BME280 (0x60) nem BMP280 (0x58).\n",
                           (unsigned int)addr, (unsigned int)chipId);
    }
  }

  if (!anyAddressAcked && !loggedDiagnostic_) {
    loggedDiagnostic_ = true;
    Serial.println("[AMBIENTE] Nenhum dispositivo respondeu em 0x76 ou 0x77. Verifique VIN (3,3V), GND, SDA (GPIO 21), SCL (GPIO 22) e CSB.");
  }

  readings_.model  = ENV_SENSOR_NONE;
  sensorConnected_ = false;
  return false;
}

void EnvironmentVibrationSensor::markEnvironmentUnavailable() {
  readings_.temperatureC       = NAN;
  readings_.humidityPct        = NAN;
  readings_.temperatureQuality = QUALITY_UNAVAILABLE;
  readings_.humidityQuality    = QUALITY_UNAVAILABLE;
}

/**
 * Lê temperatura (C) e, quando o chip for BME280, umidade (%) no barramento I2C compartilhado, classificando cada
 * grandeza (valida, invalida, indisponivel) sem travar o loop em caso de desconexão física (RF001, RF003, RN12, RNF06).
 */
void EnvironmentVibrationSensor::updateEnvironment() {
  Wire.beginTransmission(readings_.i2cAddress);
  if (Wire.endTransmission() != 0) {
    if (sensorConnected_) {
      Serial.println("[ERRO I2C AMBIENTE] Sensor desconectado! Leituras marcadas como indisponivel.");
    }
    if (!initSensor()) {
      markEnvironmentUnavailable();
      return;
    }
  } else if (!sensorConnected_) {
    if (!initSensor()) {
      markEnvironmentUnavailable();
      return;
    }
  }

  const float tempC = (readings_.model == ENV_SENSOR_BME280) ? bme280_.readTemperature() : bmp280_.readTemperature();
  if (isfinite(tempC) && tempC >= BME280_TEMP_MIN_C && tempC <= BME280_TEMP_MAX_C) {
    readings_.temperatureC       = tempC;
    readings_.temperatureQuality = QUALITY_VALID;
  } else {
    readings_.temperatureC       = NAN;
    readings_.temperatureQuality = QUALITY_INVALID;
  }

  if (readings_.model != ENV_SENSOR_BME280) {
    readings_.humidityPct     = NAN;
    readings_.humidityQuality = QUALITY_UNAVAILABLE; // BMP280 não possui sensor físico de umidade (RN12)
    return;
  }
  const float humPct = bme280_.readHumidity();
  if (isfinite(humPct) && humPct >= BME280_HUM_MIN_PCT && humPct <= BME280_HUM_MAX_PCT) {
    readings_.humidityPct     = humPct;
    readings_.humidityQuality = QUALITY_VALID;
  } else {
    readings_.humidityPct     = NAN;
    readings_.humidityQuality = QUALITY_INVALID;
  }
}

/**
 * Calcula a taxa de disparos (pulsos/s) e classifica a vibração do HW-072, tratando excesso de ruído como leitura
 * inválida (RF001, RF003, RN12).
 */
void EnvironmentVibrationSensor::updateVibration(float elapsedSec) {
  const uint32_t pulses = takeVibrationPulses();
  readings_.vibrationLevel = (uint8_t)digitalRead(PIN_VIBRATION_DO);

  if (pulses > VIBRATION_NOISE_MAX_PULSES) {
    readings_.vibrationQuality = QUALITY_INVALID;
    readings_.vibrationHz      = NAN;
    readings_.vibrationStatus  = "ERRO_RUIDO";
    return;
  }

  readings_.vibrationQuality = QUALITY_VALID;
  readings_.vibrationHz      = (float)pulses / elapsedSec;
  if (pulses == 0 && readings_.vibrationLevel == VIBRATION_ACTIVE_LEVEL) {
    readings_.vibrationHz = 1.0f; // Sinal mantido ativo durante toda a janela
  }
  readings_.vibrationStatus = classifyVibration(readings_.vibrationHz);
}
