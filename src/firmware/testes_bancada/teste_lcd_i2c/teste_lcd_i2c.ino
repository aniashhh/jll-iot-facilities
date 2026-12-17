/**
 * @file teste_lcd_i2c.ino
 * @brief Teste de bancada do visor LCD 16x2 com módulo I²C — Plataforma IoT para Gestão de Facilities (G05).
 *
 * Ligação (igual ao firmware oficial e ao esquema_pinagem_protoboard.md):
 *   - LCD no lado HV do conversor de nível LS1 (5 V): SDA e SCL do módulo I²C -> HV do LS1 | VCC -> 5 V | GND -> GND.
 *   - ESP32 no lado LV do LS1 (3,3 V): LV1 -> GPIO 21 (SDA) | LV2 -> GPIO 22 (SCL). O conversor mantém os pinos
 *     do ESP32 abaixo de 3,6 V (RNF21).
 *   - Endereço 0x27; 0x3F como reserva (alguns módulos PCF8574A saem de fábrica com ele).
 *
 * O que observar:
 *   - Monitor Serial (115200 baud): a varredura do I²C e o endereço em que o LCD respondeu;
 *   - no visor: o texto de teste nas duas linhas, um contador subindo a cada segundo e a luz de fundo
 *     piscando a cada 5 s. Se o visor acender sem texto, gire o trimpot azul do módulo I²C (contraste).
 */

#include <Arduino.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

// ---------------------------------------------------------------------------
// Pinos e constantes (mesmos valores do firmware oficial)
// ---------------------------------------------------------------------------
constexpr uint8_t       PIN_I2C_SDA           = 21;
constexpr uint8_t       PIN_I2C_SCL           = 22;
constexpr uint8_t       LCD_I2C_PRIMARY_ADDR  = 0x27;
constexpr uint8_t       LCD_I2C_FALLBACK_ADDR = 0x3F;
constexpr uint8_t       LCD_COLUMN_COUNT      = 16;
constexpr uint8_t       LCD_ROW_COUNT         = 2;
constexpr uint16_t      I2C_BUS_TIMEOUT_MS    = 50;
constexpr unsigned long SERIAL_BAUD_RATE      = 115200UL;
constexpr unsigned long COUNTER_INTERVAL_MS   = 1000;
constexpr unsigned long BACKLIGHT_TOGGLE_MS   = 5000;

LiquidCrystal_I2C* lcd = nullptr;
unsigned long lastCounterMs = 0;
unsigned long lastBacklightMs = 0;
uint32_t secondsCounter = 0;
bool backlightOn = true;

/**
 * @brief Retorna true se algum dispositivo responder no endereço I²C informado.
 */
bool i2cDeviceResponds(uint8_t addr) {
  Wire.beginTransmission(addr);
  return Wire.endTransmission() == 0;
}

/**
 * @brief Lista no Monitor Serial todos os endereços que respondem no barramento I²C.
 */
void scanI2cBus() {
  Serial.print("[I2C] Enderecos encontrados:");
  uint8_t found = 0;
  for (uint8_t addr = 1; addr < 127; ++addr) {
    if (i2cDeviceResponds(addr)) {
      Serial.printf(" 0x%02X", addr);
      ++found;
    }
  }
  Serial.println(found ? "" : " nenhum (confira SDA, SCL, VCC e GND)");
}

/**
 * @brief Procura o LCD em 0x27 e em 0x3F e o inicializa no endereço que responder.
 */
bool initLcd() {
  for (uint8_t addr : {LCD_I2C_PRIMARY_ADDR, LCD_I2C_FALLBACK_ADDR}) {
    if (!i2cDeviceResponds(addr)) continue;
    lcd = new LiquidCrystal_I2C(addr, LCD_COLUMN_COUNT, LCD_ROW_COUNT);
    lcd->init();
    lcd->backlight();
    Serial.printf("[LCD] Visor encontrado no endereco 0x%02X.\n", addr);
    return true;
  }
  return false;
}

/**
 * @brief Escreve o texto fixo de teste e o contador na segunda linha.
 */
void drawTestScreen() {
  lcd->setCursor(0, 0);
  lcd->print("Teste LCD G05 OK");
  lcd->setCursor(0, 1);
  lcd->printf("Contador: %6lu", (unsigned long)secondsCounter);
}

void setup() {
  Serial.begin(SERIAL_BAUD_RATE);
  delay(400);
  Serial.println("\n=== Teste de bancada: visor LCD 16x2 I2C (GPIO 21/22) ===");

  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  Wire.setTimeOut(I2C_BUS_TIMEOUT_MS);
  scanI2cBus();

  if (!initLcd()) {
    Serial.println("[LCD] ERRO: visor nao encontrado em 0x27 nem 0x3F. Confira os 4 fios do modulo I2C e o conversor LS1.");
    return;
  }
  lcd->clear();
  drawTestScreen();
  lastCounterMs = lastBacklightMs = millis();
}

void loop() {
  if (lcd == nullptr) return;
  const unsigned long nowMs = millis();

  if (nowMs - lastCounterMs >= COUNTER_INTERVAL_MS) {
    lastCounterMs = nowMs;
    ++secondsCounter;
    drawTestScreen();
  }

  if (nowMs - lastBacklightMs >= BACKLIGHT_TOGGLE_MS) {
    lastBacklightMs = nowMs;
    backlightOn = !backlightOn;
    if (backlightOn) lcd->backlight(); else lcd->noBacklight();
    Serial.printf("[LCD] Luz de fundo %s.\n", backlightOn ? "ligada" : "desligada");
  }
}
