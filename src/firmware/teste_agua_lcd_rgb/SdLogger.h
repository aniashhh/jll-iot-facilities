/**
 * @file SdLogger.h
 * @brief Cartão MicroSD no SPI (GPIOs 5, 18, 19 e 23): uma linha de telemetria por ciclo em /dados_sensores.csv.
 *        Sem cartão, o nó segue normal e guarda as linhas numa fila em RAM, gravada quando o cartão volta
 *        (RF024 / RN17 / RNF06).
 */
#pragma once

#include <cstddef>
#include <cstdint>

#include "OfflineTelemetryQueue.h"
#include "config.h"

class AssetMonitor;

class SdLogger {
public:
  /**
   * Monta o cartão. Mantém o CSV entre reinícios (RESET_CSV_ON_BOOT) e conta as linhas já gravadas; grava o
   * cabeçalho quando o arquivo não existe.
   */
  bool begin();

  /**
   * Acrescenta uma linha ao CSV. Sem cartão, guarda a linha na fila em RAM e tenta remontá-lo a cada
   * SD_RETRY_INTERVAL_S segundos; quando ele volta, grava primeiro as linhas da fila. Leitura inválida vai como campo
   * vazio, nunca como zero (RN12).
   */
  void append(const AssetMonitor& monitor);

  bool     isReady() const         { return ready_; }
  bool     lastWriteOk() const     { return lastWriteOk_; }
  uint32_t rowCount() const        { return rowCount_; }
  uint32_t fileBytes() const       { return fileBytes_; }
  uint32_t ramBufferedRows() const { return ramBufferedRows_; }
  size_t   queuedRows() const      { return offlineQueue_.size(); }
  size_t   queueCapacity() const   { return offlineQueue_.capacity(); }

private:
  bool initCard();
  void countExistingRows();

  bool     ready_           = false;
  bool     lastWriteOk_     = false;
  uint32_t rowCount_        = 0;
  uint32_t fileBytes_       = 0;
  uint32_t ramBufferedRows_ = 0;
  uint32_t lastRetrySec_    = 0;
  OfflineCsvRowQueue<OFFLINE_CSV_QUEUE_CAPACITY, CSV_ROW_BUFFER_SIZE> offlineQueue_;
};
