/**
 * @file teste_leds_botao.ino
 * @brief Teste de bancada das saídas e da entrada do nó: LED RGB de severidade, LED de conectividade
 *        e botão de troca de telas — Plataforma IoT para Gestão de Facilities (G05).
 *
 * Ligação (igual ao firmware oficial e ao esquema_pinagem_protoboard.md):
 *   - LED RGB cátodo comum: R -> GPIO 4 | G -> GPIO 16 | B -> GPIO 17 (cada canal com resistor de 220 Ω).
 *   - LED de conectividade (LED2): GPIO 26 -> R11 220 Ω -> LED vermelho -> GND.
 *   - Botão (SW1): GPIO 32 com pull-up externo R10 10 kΩ e capacitor C2 2,2 µF (debounce por hardware, τ = 22 ms).
 *
 * O que observar:
 *   - o LED RGB percorre as cores usadas pelo firmware (vermelho, verde, amarelo, laranja, azul, roxo e branco),
 *     uma por segundo, e o LED de conectividade pisca a 2 Hz, como no estado "Wi-Fi sem broker";
 *   - no Monitor Serial (115200 baud), a cor atual e cada toque no botão: um toque curto conta exatamente 1;
 *   - segurar o botão por mais de 5 s mostra o aviso de botão preso, como no firmware oficial.
 */

#include <Arduino.h>

// ---------------------------------------------------------------------------
// Pinos e constantes (mesmos valores do firmware oficial)
// ---------------------------------------------------------------------------
constexpr uint8_t       PIN_RGB_RED              = 4;
constexpr uint8_t       PIN_RGB_GREEN            = 16;
constexpr uint8_t       PIN_RGB_BLUE             = 17;
constexpr uint8_t       PIN_LED_CONN             = 26;
constexpr uint8_t       PIN_BTN_MODE             = 32;
constexpr bool          RGB_COMMON_ANODE         = false;  // LED da bancada é cátodo comum
constexpr uint8_t       PWM_MAX_DUTY             = 255;
constexpr unsigned long SERIAL_BAUD_RATE         = 115200UL;
constexpr unsigned long COLOR_STEP_MS            = 1000;
constexpr unsigned long CONN_LED_HALF_PERIOD_MS  = 250;    // 2 Hz, como no firmware oficial
constexpr unsigned long BUTTON_ISR_DEBOUNCE_MS   = 50;     // Filtro por software complementar ao RC
constexpr unsigned long BUTTON_STUCK_LOW_TIMEOUT_MS = 5000;

/** Uma cor do LED RGB com o nome mostrado no Monitor Serial. */
struct RgbColor {
  const char* name;
  uint8_t red;
  uint8_t green;
  uint8_t blue;
};

// Mesmas combinações de PWM do firmware oficial (amarelo e laranja usam verde reduzido).
const RgbColor TEST_COLORS[] = {
  {"vermelho (repouso)",        255,   0,   0},
  {"verde (operacao normal)",     0, 255,   0},
  {"amarelo (vazao lenta)",     255,  50,   0},
  {"laranja (vazao critica)",   255,  14,   0},
  {"azul (Wi-Fi na partida)",     0,   0, 255},
  {"roxo (falha de sensor)",    180,   0, 255},
  {"branco (ciencia de alerta)", 255, 255, 255},
};
constexpr size_t COLOR_COUNT = sizeof(TEST_COLORS) / sizeof(TEST_COLORS[0]);

volatile uint32_t buttonPressCount = 0;
volatile unsigned long lastButtonIrqMs = 0;
size_t colorIndex = 0;
unsigned long lastColorMs = 0;
unsigned long lastConnToggleMs = 0;
unsigned long buttonLowSinceMs = 0;
uint32_t reportedPresses = 0;
bool connLedOn = false;
bool stuckReported = false;

/**
 * @brief Interrupção do botão: conta um toque por borda de descida, ignorando repiques dentro de 50 ms.
 */
void IRAM_ATTR onModeButtonISR() {
  const unsigned long nowMs = millis();
  if (nowMs - lastButtonIrqMs < BUTTON_ISR_DEBOUNCE_MS) return;
  lastButtonIrqMs = nowMs;
  buttonPressCount = buttonPressCount + 1;
}

/**
 * @brief Aplica uma cor ao LED RGB por PWM, invertendo o sinal se o LED for ânodo comum.
 */
void setRgbColor(const RgbColor &color) {
  analogWrite(PIN_RGB_RED,   RGB_COMMON_ANODE ? PWM_MAX_DUTY - color.red   : color.red);
  analogWrite(PIN_RGB_GREEN, RGB_COMMON_ANODE ? PWM_MAX_DUTY - color.green : color.green);
  analogWrite(PIN_RGB_BLUE,  RGB_COMMON_ANODE ? PWM_MAX_DUTY - color.blue  : color.blue);
}

/**
 * @brief Avança para a próxima cor do teste a cada segundo.
 */
void updateRgbSequence(unsigned long nowMs) {
  if (nowMs - lastColorMs < COLOR_STEP_MS) return;
  lastColorMs = nowMs;
  setRgbColor(TEST_COLORS[colorIndex]);
  Serial.printf("[LED RGB] %s\n", TEST_COLORS[colorIndex].name);
  colorIndex = (colorIndex + 1) % COLOR_COUNT;
}

/**
 * @brief Pisca o LED de conectividade a 2 Hz.
 */
void updateConnectivityLed(unsigned long nowMs) {
  if (nowMs - lastConnToggleMs < CONN_LED_HALF_PERIOD_MS) return;
  lastConnToggleMs = nowMs;
  connLedOn = !connLedOn;
  digitalWrite(PIN_LED_CONN, connLedOn ? HIGH : LOW);
}

/**
 * @brief Mostra cada toque novo do botão e avisa quando ele fica preso em nível baixo por mais de 5 s.
 */
void checkButton(unsigned long nowMs) {
  noInterrupts();
  const uint32_t presses = buttonPressCount;
  interrupts();
  if (presses != reportedPresses) {
    reportedPresses = presses;
    Serial.printf("[BOTAO GPIO 32] Toque %lu registrado.\n", (unsigned long)presses);
  }

  if (digitalRead(PIN_BTN_MODE) == HIGH) {
    buttonLowSinceMs = 0;
    if (stuckReported) Serial.println("[BOTAO GPIO 32] Botao liberado.");
    stuckReported = false;
    return;
  }
  if (buttonLowSinceMs == 0) buttonLowSinceMs = nowMs;
  if (!stuckReported && nowMs - buttonLowSinceMs > BUTTON_STUCK_LOW_TIMEOUT_MS) {
    stuckReported = true;
    Serial.println("[BOTAO GPIO 32] ALERTA: botao preso em GND ha mais de 5 s (ALERTA P32:CURTO no firmware).");
  }
}

void setup() {
  Serial.begin(SERIAL_BAUD_RATE);
  delay(400);
  Serial.println("\n=== Teste de bancada: LED RGB (GPIO 4/16/17), LED de conectividade (GPIO 26) e botao (GPIO 32) ===");
  Serial.println("Aperte o botao com toques curtos: cada toque deve contar exatamente 1.");

  pinMode(PIN_RGB_RED, OUTPUT);
  pinMode(PIN_RGB_GREEN, OUTPUT);
  pinMode(PIN_RGB_BLUE, OUTPUT);
  pinMode(PIN_LED_CONN, OUTPUT);
  pinMode(PIN_BTN_MODE, INPUT);  // Pull-up externo R10; o interno em paralelo mudaria o τ do filtro RC
  attachInterrupt(digitalPinToInterrupt(PIN_BTN_MODE), onModeButtonISR, FALLING);
}

void loop() {
  const unsigned long nowMs = millis();
  updateRgbSequence(nowMs);
  updateConnectivityLed(nowMs);
  checkButton(nowMs);
}
