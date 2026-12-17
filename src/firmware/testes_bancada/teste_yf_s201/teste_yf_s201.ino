/**
 * @file teste_yf_s201.ino
 * @brief Teste de bancada do sensor de vazão de água YF-S201 (S3) — Plataforma IoT para Gestão de Facilities (G05).
 *
 * Ligação (igual ao firmware oficial e ao esquema_pinagem_protoboard.md):
 *   - Saída de pulsos (fio amarelo) -> divisor 5 V -> 3,3 V -> GPIO 25.
 *
 * O que observar no Monitor Serial (115200 baud), uma linha por segundo:
 *   - pulsos no último segundo, vazão em L/min, volume acumulado em L e situação da água;
 *   - sopre de leve no sensor ou passe água: os pulsos sobem e a situação muda de PARADO para LENTO ou NORMAL.
 * Mais de 600 pulsos/s indica ruído elétrico ou fio solto (o firmware oficial trata da mesma forma).
 */

#include <Arduino.h>

// ---------------------------------------------------------------------------
// Pinos e constantes (mesmos valores do firmware oficial)
// ---------------------------------------------------------------------------
constexpr uint8_t       PIN_YFS201_PULSE       = 25;
constexpr unsigned long SERIAL_BAUD_RATE       = 115200UL;
constexpr unsigned long REPORT_INTERVAL_MS     = 1000;     // Janela de contagem de 1 s
constexpr float         PULSES_PER_LITER       = 450.0f;   // YF-S201: 450 pulsos por litro
constexpr float         SECONDS_PER_MINUTE     = 60.0f;
constexpr float         FLOW_STOPPED_MAX_LMIN  = 0.2f;     // < 0,2 L/min: PARADO
constexpr float         FLOW_SLOW_MAX_LMIN     = 3.0f;     // 0,2 a 2,9 L/min: LENTO (possível vazamento)
constexpr float         FLOW_NORMAL_MAX_LMIN   = 18.0f;    // 3,0 a 18,0 L/min: NORMAL; acima: LIMITE_EXCEDIDO
constexpr uint32_t      WATER_NOISE_MAX_PULSES = 600;      // > 600 pulsos/s: ruído elétrico ou fio solto

volatile uint32_t waterPulseCount = 0;
unsigned long     lastReportMs    = 0;
float             totalVolumeLiters = 0.0f;

/**
 * @brief Interrupção chamada a cada pulso do sensor Hall do YF-S201.
 */
void IRAM_ATTR onWaterPulseISR() {
  waterPulseCount = waterPulseCount + 1;
}

/**
 * @brief Lê e zera o contador de pulsos de forma atômica (sem perder pulsos durante a leitura).
 */
uint32_t takePulseCount() {
  noInterrupts();
  const uint32_t pulses = waterPulseCount;
  waterPulseCount = 0;
  interrupts();
  return pulses;
}

/**
 * @brief Classifica a vazão com as mesmas faixas do firmware oficial (RN08).
 */
const char* classifyFlow(float flowLitersPerMinute) {
  if (flowLitersPerMinute < FLOW_STOPPED_MAX_LMIN) return "PARADO";
  if (flowLitersPerMinute < FLOW_SLOW_MAX_LMIN)    return "LENTO";
  if (flowLitersPerMinute <= FLOW_NORMAL_MAX_LMIN) return "NORMAL";
  return "LIMITE_EXCEDIDO";
}

/**
 * @brief Converte os pulsos da janela em vazão e volume e imprime uma linha no Monitor Serial.
 */
void reportWaterReading(uint32_t pulses, float windowSeconds) {
  if (pulses > WATER_NOISE_MAX_PULSES) {
    Serial.printf("[YF-S201] %lu pulsos/s -> ERRO: ruido eletrico ou fio solto no GPIO 25\n", (unsigned long)pulses);
    return;
  }
  const float liters = pulses / PULSES_PER_LITER;
  const float flowLitersPerMinute = liters / windowSeconds * SECONDS_PER_MINUTE;
  totalVolumeLiters += liters;
  Serial.printf("[YF-S201] pulsos: %3lu | vazao: %5.2f L/min | acumulado: %7.3f L | situacao: %s\n",
                (unsigned long)pulses, flowLitersPerMinute, totalVolumeLiters, classifyFlow(flowLitersPerMinute));
}

void setup() {
  Serial.begin(SERIAL_BAUD_RATE);
  delay(400);
  Serial.println("\n=== Teste de bancada: sensor de vazao YF-S201 (GPIO 25) ===");
  Serial.println("Passe agua ou sopre de leve no sensor e acompanhe a vazao.");

  pinMode(PIN_YFS201_PULSE, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PIN_YFS201_PULSE), onWaterPulseISR, FALLING);
  lastReportMs = millis();
}

void loop() {
  const unsigned long nowMs = millis();
  if (nowMs - lastReportMs < REPORT_INTERVAL_MS) return;

  const float windowSeconds = (nowMs - lastReportMs) / 1000.0f;
  lastReportMs = nowMs;
  reportWaterReading(takePulseCount(), windowSeconds);
}
