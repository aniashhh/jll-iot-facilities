#include "LcdDashboard.h"

#include <Arduino.h>
#include <Wire.h>
#include <cstring>

#include "AssetMonitor.h"
#include "ModeButton.h"
#include "MqttLink.h"
#include "SdLogger.h"

namespace {
/**
 * Varre o I²C nos endereços padrão do controlador PCF8574 (LCD_I2C_PRIMARY_ADDR e LCD_I2C_FALLBACK_ADDR) e devolve o
 * primeiro que confirmar ACK (RNF03 / RNF13).
 */
uint8_t detectLcdAddress() {
  for (uint8_t addr : {LCD_I2C_PRIMARY_ADDR, LCD_I2C_FALLBACK_ADDR}) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      return addr;
    }
  }
  return LCD_I2C_PRIMARY_ADDR;
}

/** Abreviação de 4 caracteres da classificação do sinal Wi-Fi, para caber nas 16 colunas do LCD. */
const char* getShortWifiQualityLabel(const char* qualityLabel) {
  if (strcmp(qualityLabel, "Estavel") == 0)  return "Estv";
  if (strcmp(qualityLabel, "Instavel") == 0) return "Inst";
  if (strcmp(qualityLabel, "Critico") == 0)  return "Crit";
  return "Desc";
}

/** Mensagem de erro da Tela 2 (Energia) para cada código de falha elétrica do SCT-013 / LM358_V3. */
void formatEnergyFaultScreen(SensorFaultCode fault, float sctOffsetVolts, char* line0, char* line1) {
  switch (fault) {
    case FAULT_SCT_SHORT_GND:
      snprintf(line0, LCD_LINE_BUFFER_SIZE, "ERRO P34:SOLTO/0");
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "Checar SCT e 10k");
      break;
    case FAULT_SCT_SHORT_VCC:
      snprintf(line0, LCD_LINE_BUFFER_SIZE, "ERRO P34:CURTO3V");
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "Checar GND do R5");
      break;
    case FAULT_SCT_BAD_BIAS:
      snprintf(line0, LCD_LINE_BUFFER_SIZE, "ERRO P34:%4.2fV  ", sctOffsetVolts);
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "Ajustar 2x 10k  ");
      break;
    case FAULT_SCT_CLIPPED:
      snprintf(line0, LCD_LINE_BUFFER_SIZE, "ALERTA SCT CLIP!");
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "Checar Plugue P2");
      break;
    case FAULT_ZMPT_SHORT_VCC:
      snprintf(line0, LCD_LINE_BUFFER_SIZE, "ERRO P35:CURTO3V");
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "Checar LM358 OUT");
      break;
    default:
      snprintf(line0, LCD_LINE_BUFFER_SIZE, "ERRO SENS ENERG!");
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "Checar P34 e P35");
      break;
  }
}
}  // namespace

void LcdDashboard::begin() {
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  Wire.setTimeOut(I2C_BUS_TIMEOUT_MS);
  activeAddr_ = detectLcdAddress();
  lcd_ = LiquidCrystal_I2C(activeAddr_, LCD_COLUMN_COUNT, LCD_ROW_COUNT);
  lcd_.init();
  lcd_.backlight();
}

void LcdDashboard::checkI2cHealth() {
  Wire.beginTransmission(activeAddr_);
  const uint8_t i2cError = Wire.endTransmission();
  if (i2cError != 0) {
    wasDisconnected_ = true;
    Serial.println("[ERRO I2C LCD] Falha no GPIO 21 (SDA) / GPIO 22 (SCL)! Verifique os 4 fios do LCD.");
  } else if (wasDisconnected_) {
    wasDisconnected_ = false;
    lcd_.init();
    lcd_.backlight();
    backlightOn_ = true;
    Serial.println("[RECUPERACAO I2C LCD] Display LCD reconectado e reinicializado com sucesso!");
  }
}

void LcdDashboard::handleButtonEvents() {
  const ModeButton::Events events = button_.takeEvents();
  if (events.modeChanged) {
    render();
    Serial.printf("[BOTAO GPIO 32] Modo alterado manualmente para Tela %u\n", (unsigned int)button_.displayMode());
  }
  if (events.longPress) {
    backlightOn_ = !backlightOn_;
    if (backlightOn_) lcd_.backlight(); else lcd_.noBacklight();
    Serial.printf("[BOTAO GPIO 32] Toque longo: luz do LCD %s\n", backlightOn_ ? "ligada" : "desligada");
  }
}

void LcdDashboard::render() {
  char line0[LCD_LINE_BUFFER_SIZE];
  char line1[LCD_LINE_BUFFER_SIZE];

  if (button_.isStuckLow()) {
    printLines("ALERTA P32:CURTO", "Botao Preso GND!");
    return;
  }

  if (monitor_.isAckOverlayVisible()) {
    snprintf(line0, sizeof(line0), "CIENCIA ALERTA  ");
    snprintf(line1, sizeof(line1), "por %-12.12s", monitor_.acknowledgedBy());
    printLines(line0, line1);
    return;
  }

  switch (button_.displayMode()) {
    case MODE_WIFI:   formatWifiScreen(line0, line1);   break;
    case MODE_WATER:  formatWaterScreen(line0, line1);  break;
    case MODE_ENERGY: formatEnergyScreen(line0, line1); break;
    case MODE_SD:     formatSdScreen(line0, line1);     break;
    case MODE_ENV:    formatEnvScreen(line0, line1);    break;
  }
  printLines(line0, line1);
}

void LcdDashboard::showBootScreen(const char* firstLine, const char* secondLine) {
  lcd_.clear();
  printLines(firstLine, secondLine);
}

void LcdDashboard::printLines(const char* line0, const char* line1) {
  lcd_.setCursor(0, 0);
  lcd_.print(line0);
  lcd_.setCursor(0, 1);
  lcd_.print(line1);
}

/**
 * Tela 0: na linha 0, o estado do Wi-Fi, a classificação abreviada e o RSSI (dBm); na linha 1, o estado da conexão
 * com o broker MQTT e o tempo (em segundos) desde a última publicação bem-sucedida (RF039, RN24, RNF03).
 */
void LcdDashboard::formatWifiScreen(char* line0, char* line1) const {
  const WifiReadings& wifi = monitor_.wifi();
  if (wifi.connected) {
    snprintf(line0, LCD_LINE_BUFFER_SIZE, "WiFi:%-4s%4lddBm", getShortWifiQualityLabel(wifi.qualityLabel), (long)wifi.rssiDbm);
  } else {
    snprintf(line0, LCD_LINE_BUFFER_SIZE, "WiFi Desconect. ");
  }

  const bool          brokerConnected = mqtt_.isSessionUp();
  const unsigned long lastPublishMs   = mqtt_.lastPublishMs();
  const bool          hasPublished    = (lastPublishMs > 0);
  unsigned long elapsedSec = hasPublished ? ((millis() - lastPublishMs) / MILLIS_PER_SECOND_UL) : 0UL;
  if (elapsedSec > LCD_ELAPSED_SECONDS_MAX) elapsedSec = LCD_ELAPSED_SECONDS_MAX;

  if (brokerConnected) {
    if (hasPublished) {
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "MQTT:OK Pub:%3lus", elapsedSec);
    } else {
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "MQTT:OK Pub: --s");
    }
  } else if (hasPublished) {
    snprintf(line1, LCD_LINE_BUFFER_SIZE, "MQTT:OFF P:%4lus", elapsedSec);
  } else if (wifi.connected) {
    snprintf(line1, LCD_LINE_BUFFER_SIZE, "MQTT:OFF S/Pub  ");
  } else {
    snprintf(line1, LCD_LINE_BUFFER_SIZE, "MQTT:OFF SemRede");
  }
}

/** Tela 1: sensor de água YF-S201 (vazão em L/m e consumo acumulado em L). */
void LcdDashboard::formatWaterScreen(char* line0, char* line1) const {
  const WaterReadings& water = monitor_.water();
  if (water.sensorFault) {
    snprintf(line0, LCD_LINE_BUFFER_SIZE, "ERRO AGUA (P25)!");
    snprintf(line1, LCD_LINE_BUFFER_SIZE, "Ruido/Fio Solto!");
    return;
  }

  const char* waterShortLabel = (strcmp(water.status, "LIMITE_EXCEDIDO") == 0) ? "LIMITE_EXC" : water.status;
  const bool waterAlertAcknowledged = monitor_.isAlertAcknowledged() && monitor_.isWaterAlertActive();
  char waterLabelBuffer[WATER_LABEL_BUFFER_SIZE];
  snprintf(waterLabelBuffer, sizeof(waterLabelBuffer), "%s%s", waterShortLabel, waterAlertAcknowledged ? "*" : "");
  snprintf(line0, LCD_LINE_BUFFER_SIZE, "Agua:%-11s", waterLabelBuffer); // "*" = alerta ciente (RF031)
  snprintf(line1, LCD_LINE_BUFFER_SIZE, "V:%4.1fL/m C:%3.1fL", water.flowRateLmin, water.totalLiters);
}

/**
 * Tela 2: fusão SCT-013 (corrente, A) + LM358_V3 (tensão, V) -> potência (W) e consumo (Wh).
 * Linha 0: status + consumo acumulado em Wh. Linha 1: tensão, corrente e potência.
 */
void LcdDashboard::formatEnergyScreen(char* line0, char* line1) const {
  const EnergyReadings& energy = monitor_.energy();
  if (energy.fault != FAULT_NONE) {
    formatEnergyFaultScreen(energy.fault, energy.sctOffsetVolts, line0, line1);
    return;
  }

  const char* energyShortLabel = "NORM";
  if (strcmp(energy.status, "PARADO") == 0) energyShortLabel = "PARA";
  else if (strcmp(energy.status, "ALERTA_SOBRECARGA") == 0) {
    // O rótulo tem 4 colunas e a linha toda está ocupada: "SOB*" = sobrecarga com alerta ciente (RF031)
    energyShortLabel = monitor_.isAlertAcknowledged() ? "SOB*" : "SOBR";
  }

  snprintf(line0, LCD_LINE_BUFFER_SIZE, "E:%-4s C:%5.2fWh", energyShortLabel, energy.totalEnergyWh);
  if (energy.zmptModuleHealthy && energy.zmptMainsEnergized && isfinite(energy.mainsVoltageV) && energy.powerValid) {
    snprintf(line1, LCD_LINE_BUFFER_SIZE, "%3.0fV %4.2fA %4dW",
             energy.mainsVoltageV, energy.nominalAmps, (int)roundf(energy.activePowerW));
  } else {
    // Sem tensão AC medida: exibe "---V" e "---W" para diferenciar de 127V/220V reais (RN12 — Card #223)
    snprintf(line1, LCD_LINE_BUFFER_SIZE, "---V %4.2fA ---W ", energy.nominalAmps);
  }
}

/** Tela 3: status do cartão MicroSD SPI ou do contador de buffer em RAM. */
void LcdDashboard::formatSdScreen(char* line0, char* line1) const {
  if (sdLogger_.isReady() && sdLogger_.lastWriteOk()) {
    const float fileSizeKb = sdLogger_.fileBytes() / BYTES_PER_KILOBYTE;
    snprintf(line0, LCD_LINE_BUFFER_SIZE, "SD:OK Gravando1s");
    snprintf(line1, LCD_LINE_BUFFER_SIZE, "Reg:#%03lu %5.1fKB", (unsigned long)sdLogger_.rowCount(), fileSizeKb);
  } else {
    snprintf(line0, LCD_LINE_BUFFER_SIZE, "SD:ERRO SemCabo!");
    snprintf(line1, LCD_LINE_BUFFER_SIZE, "RAM:#%03lu P5..P23", (unsigned long)sdLogger_.ramBufferedRows());
  }
}

/** Tela 4: temperatura e umidade (BME280) na linha 0 e vibração (HW-072 no GPIO 27) na linha 1. */
void LcdDashboard::formatEnvScreen(char* line0, char* line1) const {
  const EnvironmentReadings& environment = monitor_.environment();
  char tempStr[8];
  char humStr[8];
  if (environment.temperatureQuality == QUALITY_VALID) snprintf(tempStr, sizeof(tempStr), "%4.1fC", environment.temperatureC);
  else snprintf(tempStr, sizeof(tempStr), "--.-C");

  if (environment.humidityQuality == QUALITY_VALID) snprintf(humStr, sizeof(humStr), "%4.1f%%", environment.humidityPct);
  else snprintf(humStr, sizeof(humStr), "--.-%%");

  snprintf(line0, LCD_LINE_BUFFER_SIZE, "T:%-5s U:%-5s ", tempStr, humStr);

  if (environment.vibrationQuality != QUALITY_VALID) {
    snprintf(line1, LCD_LINE_BUFFER_SIZE, "Vib:ERRO (P27)! ");
    return;
  }
  const char* vibShort = "NORM";
  if (strcmp(environment.vibrationStatus, "VIBRACAO_ALTA") == 0)      vibShort = "ALTA";
  else if (strcmp(environment.vibrationStatus, "VIBRACAO_LEVE") == 0) vibShort = "LEVE";
  snprintf(line1, LCD_LINE_BUFFER_SIZE, "Vib:%-4s %5.1fHz", vibShort, environment.vibrationHz);
}
