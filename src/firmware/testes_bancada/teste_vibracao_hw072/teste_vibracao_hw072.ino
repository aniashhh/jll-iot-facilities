/**
 * @file teste_vibracao_hw072.ino
 * @brief Teste de bancada do sensor digital de vibração HW-072 (S4) — Plataforma IoT para Gestão de Facilities (G05).
 *
 * Ligação (igual ao firmware oficial e ao esquema_pinagem_protoboard.md):
 *   - DO -> GPIO 27 | VCC -> +3,3 V | GND -> GND.
 *
 * O que observar no Monitor Serial (115200 baud), uma linha por segundo:
 *   - disparos por segundo e a classificação: NORMAL (0 a 0,9), LEVE (1 a 4,9) ou ALTA (5 ou mais);
 *   - bata de leve na mesa ou no sensor: os disparos sobem. Parado, deve ficar em 0.
 *   - Se o valor não sair de 0 nem com batidas, ajuste o trimpot azul do módulo ou confira o fio DO.
 * Mais de 2000 disparos/s indica ruído elétrico ou fio solto (o firmware oficial trata da mesma forma).
 */

#include <Arduino.h>

// ---------------------------------------------------------------------------
// Pinos e constantes (mesmos valores do firmware oficial)
// ---------------------------------------------------------------------------
constexpr uint8_t       PIN_VIBRATION_DO           = 27;
constexpr uint8_t       VIBRATION_ACTIVE_LEVEL     = HIGH;  // Nível ativo da saída DO do HW-072
constexpr unsigned long SERIAL_BAUD_RATE           = 115200UL;
constexpr unsigned long REPORT_INTERVAL_MS         = 1000;
constexpr uint32_t      VIBRATION_NOISE_MAX_PULSES = 2000;  // Acima disso: ruído elétrico ou fio solto
constexpr float         VIBRATION_LOW_MIN_HZ       = 1.0f;  // 1 a 4,9 disparos/s: vibração leve
constexpr float         VIBRATION_HIGH_MIN_HZ      = 5.0f;  // 5 ou mais disparos/s: vibração alta

volatile uint32_t vibrationPulseCount = 0;
unsigned long     lastReportMs = 0;

/**
 * @brief Interrupção chamada a cada disparo da saída digital do HW-072.
 */
void IRAM_ATTR onVibrationPulseISR() {
  vibrationPulseCount = vibrationPulseCount + 1;
}

/**
 * @brief Lê e zera o contador de disparos de forma atômica.
 */
uint32_t takePulseCount() {
  noInterrupts();
  const uint32_t pulses = vibrationPulseCount;
  vibrationPulseCount = 0;
  interrupts();
  return pulses;
}

/**
 * @brief Classifica a vibração com as mesmas faixas do firmware oficial.
 */
const char* classifyVibration(float pulsesPerSecond) {
  if (pulsesPerSecond >= VIBRATION_HIGH_MIN_HZ) return "ALTA";
  if (pulsesPerSecond >= VIBRATION_LOW_MIN_HZ)  return "LEVE";
  return "NORMAL";
}

/**
 * @brief Imprime os disparos da janela e a classificação, ou o aviso de ruído.
 */
void reportVibration(uint32_t pulses, float windowSeconds) {
  if (pulses > VIBRATION_NOISE_MAX_PULSES) {
    Serial.printf("[HW-072] %lu disparos -> ERRO: ruido eletrico ou fio solto no GPIO 27\n", (unsigned long)pulses);
    return;
  }
  const float pulsesPerSecond = pulses / windowSeconds;
  Serial.printf("[HW-072] disparos: %4.1f /s | nivel DO agora: %s | vibracao: %s\n", pulsesPerSecond,
                digitalRead(PIN_VIBRATION_DO) == VIBRATION_ACTIVE_LEVEL ? "ATIVO" : "repouso",
                classifyVibration(pulsesPerSecond));
}

void setup() {
  Serial.begin(SERIAL_BAUD_RATE);
  delay(400);
  Serial.println("\n=== Teste de bancada: sensor de vibracao HW-072 (GPIO 27) ===");
  Serial.println("Bata de leve na mesa perto do sensor e acompanhe os disparos.");

  pinMode(PIN_VIBRATION_DO, INPUT);
  attachInterrupt(digitalPinToInterrupt(PIN_VIBRATION_DO), onVibrationPulseISR,
                  (VIBRATION_ACTIVE_LEVEL == HIGH) ? RISING : FALLING);
  lastReportMs = millis();
}

void loop() {
  const unsigned long nowMs = millis();
  if (nowMs - lastReportMs < REPORT_INTERVAL_MS) return;

  const float windowSeconds = (nowMs - lastReportMs) / 1000.0f;
  lastReportMs = nowMs;
  reportVibration(takePulseCount(), windowSeconds);
}
