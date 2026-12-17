#include "SdLogger.h"

#include <Arduino.h>
#include <SD.h>
#include <SPI.h>
#include <esp_task_wdt.h>

#include "AssetMonitor.h"
#include "config.h"

namespace {
// Arquivo e Cabeçalho CSV no Cartão MicroSD (RN03 / RN21 / RN22)
constexpr const char* SD_CSV_FILE = "/dados_sensores.csv";
constexpr const char* CSV_HEADER  = "amostra,device_id,origem,uptime_s,vazao_l_min,volume_acumulado_l,estado_agua,offset_sct_v,corrente_rms_a,tensao_ac_v,potencia_ativa_w,consumo_acumulado_wh,estado_energia,wifi_status,wifi_rssi_dbm,temperatura_c,umidade_pct,vibracao_pulsos_s,estado_vibracao";

/**
 * Escreve em buffer o valor com as casas decimais pedidas (as mesmas do JSON) ou deixa o campo vazio quando a leitura
 * não é válida: no CSV, dado ausente fica como campo vazio, nunca como zero (RN12).
 */
void formatOptionalCsvValue(char* buffer, size_t bufferSize, bool valid, float value, uint8_t decimals) {
  if (valid && isfinite(value)) {
    snprintf(buffer, bufferSize, "%.*f", (int)decimals, value);
  } else {
    buffer[0] = '\0';
  }
}

/** Monta a linha do CSV. Vazão, corrente, tensão, potência, ambiente e vibração só vão preenchidas quando válidas (RN12). */
void formatCsvRow(char* buffer, size_t bufferSize, uint32_t row, const AssetMonitor& monitor) {
  const WaterReadings&       water       = monitor.water();
  const EnergyReadings&      energy      = monitor.energy();
  const EnvironmentReadings& environment = monitor.environment();
  const WifiReadings&        wifi        = monitor.wifi();

  char flowText[CSV_FIELD_BUFFER_SIZE];
  char currentText[CSV_FIELD_BUFFER_SIZE];
  char voltageText[CSV_FIELD_BUFFER_SIZE];
  char powerText[CSV_FIELD_BUFFER_SIZE];
  char tempText[CSV_FIELD_BUFFER_SIZE];
  char humText[CSV_FIELD_BUFFER_SIZE];
  char vibText[CSV_FIELD_BUFFER_SIZE];
  formatOptionalCsvValue(flowText, sizeof(flowText), !water.sensorFault, water.flowRateLmin, JSON_DECIMALS_FLOW_LMIN);
  formatOptionalCsvValue(currentText, sizeof(currentText), energy.valid, energy.nominalAmps, JSON_DECIMALS_CURRENT_A);
  const bool voltageValid = energy.zmptModuleHealthy && energy.zmptMainsEnergized && isfinite(energy.mainsVoltageV);
  formatOptionalCsvValue(voltageText, sizeof(voltageText), voltageValid, energy.mainsVoltageV, JSON_DECIMALS_VOLTAGE_V);
  formatOptionalCsvValue(powerText, sizeof(powerText), energy.powerValid, energy.activePowerW, JSON_DECIMALS_POWER_VA);
  formatOptionalCsvValue(tempText, sizeof(tempText), environment.temperatureQuality == QUALITY_VALID, environment.temperatureC, JSON_DECIMALS_TEMP_C);
  formatOptionalCsvValue(humText, sizeof(humText), environment.humidityQuality == QUALITY_VALID, environment.humidityPct, JSON_DECIMALS_HUMIDITY_PCT);
  formatOptionalCsvValue(vibText, sizeof(vibText), environment.vibrationQuality == QUALITY_VALID, environment.vibrationHz, JSON_DECIMALS_VIBRATION_HZ);

  snprintf(buffer, bufferSize, "%lu,%s,%s,%lu,%s,%.3f,%s,%.3f,%s,%s,%s,%.4f,%s,%s,%ld,%s,%s,%s,%s\n",
           (unsigned long)row, DEVICE_ID, DATA_ORIGIN_LABEL, (unsigned long)monitor.uptimeSeconds(),
           flowText, water.totalLiters, water.status,
           energy.sctOffsetVolts, currentText, voltageText,
           powerText, energy.totalEnergyWh, energy.status,
           wifi.qualityLabel, (long)wifi.rssiDbm,
           tempText, humText, vibText, environment.vibrationStatus);
}
}  // namespace

bool SdLogger::begin() {
  ready_ = initCard();
  return ready_;
}

bool SdLogger::initCard() {
  SPI.begin(PIN_SD_CLK, PIN_SD_MISO, PIN_SD_MOSI, PIN_SD_CS);

  if (!SD.begin(PIN_SD_CS, SPI, SD_SPI_FREQUENCY_HZ)) {
    Serial.println("[SD DIAGNOSTICO] Modulo MicroSD nao reconhecido no barramento SPI (P5,18,19,23).");
    Serial.println("  -> Acao RNF06: Buffer em Memoria RAM ativado sem interromper o sistema!");
    return false;
  }

  if (SD.cardType() == CARD_NONE) {
    Serial.println("[SD DIAGNOSTICO] Nenhum cartao MicroSD inserido no slot!");
    return false;
  }

  if (RESET_CSV_ON_BOOT && rowCount_ == 0) {
    if (SD.exists(SD_CSV_FILE)) SD.remove(SD_CSV_FILE);
  }

  if (!SD.exists(SD_CSV_FILE)) {
    File csv = SD.open(SD_CSV_FILE, FILE_WRITE);
    if (!csv) return false;
    csv.println(CSV_HEADER);
    csv.flush();
    fileBytes_ = csv.size();
    csv.close();
  } else {
    countExistingRows();
  }

  return true;
}

/**
 * Com o CSV mantido entre reinícios, conta as linhas já gravadas para a numeração continuar. Leitura em bloco com teto
 * de tempo + reset do watchdog: CSV grande não trava o setup().
 */
void SdLogger::countExistingRows() {
  File existing = SD.open(SD_CSV_FILE, FILE_READ);
  if (!existing) return;

  fileBytes_ = existing.size();
  if (rowCount_ == 0) {
    uint8_t  block[SD_CSV_COUNT_BLOCK_BYTES];
    uint32_t lineCount = 0;
    uint32_t bytesRead = 0;
    const unsigned long countStartMs = millis();
    bool countComplete = true;
    while (existing.available()) {
      esp_task_wdt_reset();
      if (millis() - countStartMs >= SD_CSV_COUNT_MAX_MS) {
        countComplete = false;
        break;
      }
      const int chunk = existing.read(block, sizeof(block));
      if (chunk <= 0) break;
      for (int i = 0; i < chunk; ++i) {
        if (block[i] == '\n') ++lineCount;
      }
      bytesRead += (uint32_t)chunk;
    }
    if (!countComplete && bytesRead > 0) {
      // Contagem interrompida pelo teto de tempo: extrapola pela proporção de bytes lidos (aproximação).
      lineCount = (uint32_t)(((uint64_t)lineCount * fileBytes_) / bytesRead);
      Serial.println("[SD] CSV extenso: contagem de linhas aproximada para nao bloquear o boot.");
    }
    rowCount_ = (lineCount > 0) ? (lineCount - 1) : 0; // Desconta o cabeçalho CSV
  }
  existing.close();
}

void SdLogger::append(const AssetMonitor& monitor) {
  const uint32_t uptimeSec = monitor.uptimeSeconds();
  const uint32_t nextRow   = rowCount_ + (uint32_t)offlineQueue_.size() + 1;
  static char csvRowBuffer[CSV_ROW_BUFFER_SIZE]; // Estático: o printf do core aloca no heap quando a linha passa de 64 bytes
  formatCsvRow(csvRowBuffer, sizeof(csvRowBuffer), nextRow, monitor);

  if (!ready_) {
    if (uptimeSec - lastRetrySec_ >= SD_RETRY_INTERVAL_S) {
      lastRetrySec_ = uptimeSec;
      ready_ = initCard();
    }
    if (!ready_) {
      lastWriteOk_ = false;
      offlineQueue_.push(csvRowBuffer);
      ramBufferedRows_ = (uint32_t)offlineQueue_.size();
      return;
    }
  }

  File csv = SD.open(SD_CSV_FILE, FILE_APPEND);
  if (!csv) {
    ready_       = false;
    lastWriteOk_ = false;
    offlineQueue_.push(csvRowBuffer);
    ramBufferedRows_ = (uint32_t)offlineQueue_.size();
    return;
  }

  // Primeiro grava no SD as linhas que ficaram retidas em RAM durante ausência do cartão
  while (const char* pendingRow = offlineQueue_.peek()) {
    csv.print(pendingRow);
    offlineQueue_.pop();
    ++rowCount_;
  }

  csv.print(csvRowBuffer);
  csv.flush();
  fileBytes_       = csv.size();
  csv.close();
  ++rowCount_;
  ramBufferedRows_ = (uint32_t)offlineQueue_.size();
  lastWriteOk_     = true;
}
