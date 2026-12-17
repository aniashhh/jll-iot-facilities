/**
 * @file teste_temperatura_bmp280.ino
 * @brief Teste de bancada do sensor de temperatura GY-BME/BMP280 (S1) no barramento I²C
 *        — Plataforma IoT para Gestão de Facilities (G05).
 *
 * Ligação (igual ao firmware oficial e ao esquema_pinagem_protoboard.md):
 *   - SDA -> GPIO 21 | SCL -> GPIO 22 | VIN -> +3,3 V | GND -> GND (barramento compartilhado com o LCD).
 *   - Endereço 0x76 (SDO no GND); 0x77 como reserva.
 *
 * O módulo da bancada usa o chip BMP280, que mede só temperatura e pressão. Se o chip for um BME280,
 * o teste também mostra a umidade. Sem umidade, o valor aparece como "--.-", nunca como 0 (RN12).
 *
 * O que observar no Monitor Serial (115200 baud):
 *   - a varredura do I²C (esperado: 0x27 do LCD e 0x76 do sensor);
 *   - o chip identificado e, a cada 2 s, a temperatura; segure o sensor entre os dedos e veja o valor subir.
 */

#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_BMP280.h>
#include <Adafruit_BME280.h>

// ---------------------------------------------------------------------------
// Pinos e constantes (mesmos valores do firmware oficial)
// ---------------------------------------------------------------------------
constexpr uint8_t       PIN_I2C_SDA          = 21;
constexpr uint8_t       PIN_I2C_SCL          = 22;
constexpr uint8_t       SENSOR_PRIMARY_ADDR  = 0x76;
constexpr uint8_t       SENSOR_FALLBACK_ADDR = 0x77;
constexpr uint8_t       CHIP_ID_REGISTER     = 0xD0;
constexpr uint8_t       CHIP_ID_BMP280_FIRST = 0x56;  // 0x56 e 0x57: amostras de engenharia do BMP280
constexpr uint8_t       CHIP_ID_BMP280       = 0x58;
constexpr uint8_t       CHIP_ID_BME280       = 0x60;
constexpr unsigned long SERIAL_BAUD_RATE     = 115200UL;
constexpr uint16_t      I2C_BUS_TIMEOUT_MS   = 50;
constexpr unsigned long READ_INTERVAL_MS     = 2000;
constexpr float         TEMP_MIN_C           = -40.0f;  // Faixa válida do sensor (RN03)
constexpr float         TEMP_MAX_C           = 85.0f;

Adafruit_BMP280 bmp;
Adafruit_BME280 bme;
uint8_t sensorAddr = 0;
uint8_t chipId = 0;
unsigned long lastReadMs = 0;

/**
 * @brief Lista no Monitor Serial todos os endereços que respondem no barramento I²C.
 */
void scanI2cBus() {
  Serial.print("[I2C] Enderecos encontrados:");
  uint8_t found = 0;
  for (uint8_t addr = 1; addr < 127; ++addr) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      Serial.printf(" 0x%02X", addr);
      ++found;
    }
  }
  Serial.println(found ? "" : " nenhum (confira SDA, SCL, VIN e GND)");
}

/**
 * @brief Lê o registrador de identificação do chip (0x56 a 0x58 = BMP280, 0x60 = BME280); 0 se não responder.
 */
uint8_t readChipId(uint8_t addr) {
  Wire.beginTransmission(addr);
  Wire.write(CHIP_ID_REGISTER);
  if (Wire.endTransmission(false) != 0) return 0;
  if (Wire.requestFrom(addr, (uint8_t)1) != 1) return 0;
  return Wire.read();
}

/**
 * @brief Procura o sensor no endereço principal e no de reserva e inicializa a biblioteca certa para o chip.
 */
bool initTemperatureSensor() {
  for (uint8_t addr : {SENSOR_PRIMARY_ADDR, SENSOR_FALLBACK_ADDR}) {
    const uint8_t id = readChipId(addr);
    const bool isBmp280 = (id >= CHIP_ID_BMP280_FIRST && id <= CHIP_ID_BMP280);
    if (isBmp280 && bmp.begin(addr, id)) {
      sensorAddr = addr;
      chipId = id;
      return true;
    }
    if (id == CHIP_ID_BME280 && bme.begin(addr, &Wire)) {
      sensorAddr = addr;
      chipId = id;
      return true;
    }
  }
  return false;
}

/**
 * @brief Lê a temperatura (e a umidade, se o chip for BME280) e imprime com indicação de valor inválido.
 */
void reportEnvironment() {
  const bool isBme = (chipId == CHIP_ID_BME280);
  const float tempC = isBme ? bme.readTemperature() : bmp.readTemperature();
  const float humidityPct = isBme ? bme.readHumidity() : NAN;
  const bool tempValid = isfinite(tempC) && tempC >= TEMP_MIN_C && tempC <= TEMP_MAX_C;

  if (tempValid) Serial.printf("[%s 0x%02X] temperatura: %5.1f C", isBme ? "BME280" : "BMP280", sensorAddr, tempC);
  else           Serial.printf("[%s 0x%02X] temperatura: --.- C (leitura invalida)", isBme ? "BME280" : "BMP280", sensorAddr);

  if (isfinite(humidityPct)) Serial.printf(" | umidade: %5.1f %%\n", humidityPct);
  else                       Serial.println(" | umidade: --.- % (chip sem sensor de umidade)");
}

void setup() {
  Serial.begin(SERIAL_BAUD_RATE);
  delay(400);
  Serial.println("\n=== Teste de bancada: sensor de temperatura BMP280 (I2C, GPIO 21/22) ===");

  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  Wire.setTimeOut(I2C_BUS_TIMEOUT_MS);
  scanI2cBus();

  if (initTemperatureSensor()) {
    Serial.printf("[SENSOR] Chip 0x%02X (%s) encontrado no endereco 0x%02X.\n", chipId,
                  chipId == CHIP_ID_BME280 ? "BME280" : "BMP280", sensorAddr);
  } else {
    Serial.println("[SENSOR] ERRO: sensor nao encontrado em 0x76 nem 0x77. Confira os 4 fios do modulo.");
  }
}

void loop() {
  if (sensorAddr == 0 || millis() - lastReadMs < READ_INTERVAL_MS) return;
  lastReadMs = millis();
  reportEnvironment();
}
