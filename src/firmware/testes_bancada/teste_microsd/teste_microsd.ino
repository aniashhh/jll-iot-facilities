/**
 * @file teste_microsd.ino
 * @brief Teste de bancada do módulo leitor de cartão MicroSD (SPI) — Plataforma IoT para Gestão de Facilities (G05).
 *
 * Ligação (igual ao firmware oficial e ao esquema_pinagem_protoboard.md):
 *   - CS -> GPIO 5 | SCK -> GPIO 18 | MISO -> GPIO 19 | MOSI -> GPIO 23 | 3V3 -> 3,3 V | GND -> GND.
 *   - Cartão formatado em FAT32.
 *
 * O teste grava, lê e apaga um arquivo próprio (teste_bancada.txt). Ele NÃO mexe no dados_sensores.csv
 * gravado pelo firmware oficial, então pode ser rodado com o cartão de uso normal.
 *
 * O que observar no Monitor Serial (115200 baud):
 *   - tipo e tamanho do cartão e o resultado de cada etapa (montagem, gravação, leitura e remoção);
 *   - em caso de falha, o teste repete a montagem a cada 10 s, como o firmware oficial.
 */

#include <Arduino.h>
#include <SPI.h>
#include <SD.h>

// ---------------------------------------------------------------------------
// Pinos e constantes (mesmos valores do firmware oficial)
// ---------------------------------------------------------------------------
constexpr uint8_t       PIN_SD_CS           = 5;
constexpr uint8_t       PIN_SD_CLK          = 18;
constexpr uint8_t       PIN_SD_MISO         = 19;
constexpr uint8_t       PIN_SD_MOSI         = 23;
constexpr uint32_t      SD_SPI_FREQUENCY_HZ = 4000000;  // 4 MHz
constexpr unsigned long SERIAL_BAUD_RATE    = 115200UL;
constexpr unsigned long RETRY_INTERVAL_MS   = 10000;    // Mesma espera do firmware oficial
constexpr uint64_t      BYTES_PER_MEGABYTE  = 1024ULL * 1024ULL;
const char* const       TEST_FILE_PATH      = "/teste_bancada.txt";
const char* const       TEST_LINE           = "teste de bancada G05: gravacao e leitura OK";

bool testPassed = false;
unsigned long lastAttemptMs = 0;

/**
 * @brief Converte o tipo de cartão informado pela biblioteca em texto.
 */
const char* describeCardType(uint8_t cardType) {
  switch (cardType) {
    case CARD_MMC:  return "MMC";
    case CARD_SD:   return "SDSC";
    case CARD_SDHC: return "SDHC/SDXC";
    default:        return "desconhecido";
  }
}

/**
 * @brief Monta o cartão no barramento SPI com os pinos oficiais e mostra tipo e tamanho.
 */
bool mountCard() {
  SPI.begin(PIN_SD_CLK, PIN_SD_MISO, PIN_SD_MOSI, PIN_SD_CS);
  if (!SD.begin(PIN_SD_CS, SPI, SD_SPI_FREQUENCY_HZ)) {
    Serial.println("[SD] ERRO: modulo nao respondeu. Confira os 6 fios do leitor e o encaixe do cartao.");
    return false;
  }
  const uint8_t cardType = SD.cardType();
  if (cardType == CARD_NONE) {
    Serial.println("[SD] ERRO: nenhum cartao inserido no slot.");
    SD.end();
    return false;
  }
  Serial.printf("[SD] Cartao %s montado: %llu MB.\n", describeCardType(cardType),
                (unsigned long long)(SD.cardSize() / BYTES_PER_MEGABYTE));
  return true;
}

/**
 * @brief Grava uma linha de teste no arquivo próprio do teste.
 */
bool writeTestFile() {
  File file = SD.open(TEST_FILE_PATH, FILE_WRITE);
  if (!file) return false;
  const size_t written = file.println(TEST_LINE);
  file.close();
  return written > 0;
}

/**
 * @brief Lê a primeira linha do arquivo e confere se é igual à gravada.
 */
bool readBackTestFile() {
  File file = SD.open(TEST_FILE_PATH, FILE_READ);
  if (!file) return false;
  String line = file.readStringUntil('\n');
  file.close();
  line.trim();
  Serial.printf("[SD] Lido: \"%s\"\n", line.c_str());
  return line == TEST_LINE;
}

/**
 * @brief Executa as etapas do teste em ordem e informa a primeira que falhar.
 */
bool runCardTest() {
  if (!mountCard()) return false;
  if (!writeTestFile()) {
    Serial.println("[SD] ERRO na gravacao: confira se o cartao esta em FAT32 e sem trava de escrita.");
    SD.end();
    return false;
  }
  Serial.println("[SD] Gravacao OK.");
  if (!readBackTestFile()) {
    Serial.println("[SD] ERRO na leitura: o conteudo lido nao confere com o gravado.");
    SD.end();
    return false;
  }
  Serial.println("[SD] Leitura OK.");
  SD.remove(TEST_FILE_PATH);
  Serial.println("[SD] Arquivo de teste removido. Teste concluido com sucesso.");
  SD.end();
  return true;
}

void setup() {
  Serial.begin(SERIAL_BAUD_RATE);
  delay(400);
  Serial.println("\n=== Teste de bancada: leitor MicroSD (SPI, GPIO 5/18/19/23) ===");
  testPassed = runCardTest();
  lastAttemptMs = millis();
}

void loop() {
  if (testPassed || millis() - lastAttemptMs < RETRY_INTERVAL_MS) return;
  lastAttemptMs = millis();
  Serial.println("[SD] Nova tentativa...");
  testPassed = runCardTest();
}
