/**
 * @file teste_energia_sct_zmpt.ino
 * @brief Teste de bancada da medição de energia: garra de corrente SCT-013-030 (S2) e módulo de tensão
 *        ZMPT101B + LM358 (AC_Voltage_LM358_V3) — Plataforma IoT para Gestão de Facilities (G05).
 *
 * Ligação (igual ao firmware oficial e ao esquema_pinagem_protoboard.md):
 *   - SCT-013-030 (plugue P2) com divisor de 1,65 V -> GPIO 34 (ADC1_CH6).
 *   - Saída OUT do LM358 do módulo de tensão -> GPIO 35 (ADC1_CH7).
 *
 * SEGURANÇA: para conferir a montagem, rode este teste SEM o cabo de força do módulo de tensão na tomada.
 * Só ligue o módulo à rede de 127 V / 220 V seguindo a Seção 3.4 do Manual de Instruções, sem tocar nos
 * bornes verdes do módulo com o cabo na tomada.
 *
 * O que observar no Monitor Serial (115200 baud), uma linha por segundo:
 *   - polarização DC de cada pino (o normal é perto de 1,65 V);
 *   - corrente RMS (A) e tensão RMS (V) com as mesmas calibrações do firmware oficial;
 *   - diagnóstico: curto com GND, curto com 3,3 V ou polarização fora da faixa (fio solto ou resistor errado).
 */

#include <Arduino.h>
#include <math.h>

// ---------------------------------------------------------------------------
// Pinos e constantes (mesmos valores do firmware oficial)
// ---------------------------------------------------------------------------
constexpr uint8_t       PIN_SCT_CURRENT        = 34;
constexpr uint8_t       PIN_ZMPT_VOLTAGE       = 35;
constexpr unsigned long SERIAL_BAUD_RATE       = 115200UL;
constexpr uint8_t       ADC_RESOLUTION_BITS    = 12;
constexpr uint32_t      SAMPLE_WINDOW_US       = 1000000;  // Janela de 1 s
constexpr uint32_t      SAMPLE_PERIOD_US       = 1000;     // 1000 amostras por segundo
constexpr double        MILLIVOLTS_PER_VOLT    = 1000.0;
constexpr double        SCT_AMPS_PER_VOLT      = 30.0;     // SCT-013-030: 30 A equivalem a 1 V RMS
constexpr double        ZMPT_VOLTS_PER_MV_RMS  = 0.44;     // ~500 mV RMS na saída = 220 V AC na entrada
constexpr double        ZMPT_MIN_ACTIVE_MV_RMS = 15.0;     // Abaixo disso, considera o módulo sem rede ligada
constexpr double        SHORT_GND_MAX_MV       = 300.0;    // < 0,30 V: curto com GND ou fio solto
constexpr double        SHORT_VCC_MIN_MV       = 3000.0;   // > 3,00 V: curto com +3,3 V
constexpr double        BIAS_MIN_OK_MV         = 1200.0;   // Faixa aceitável da polarização de 1,65 V
constexpr double        BIAS_MAX_OK_MV         = 2100.0;

/** Média e valor RMS (componente AC) de um canal do ADC numa janela de amostragem. */
struct ChannelStats {
  double meanMv = 0.0;
  double m2     = 0.0;   // Soma dos quadrados dos desvios (algoritmo de Welford)
  double rmsMv  = 0.0;
};

/**
 * @brief Acrescenta uma amostra à média e à variância do canal (Welford: estável e sem guardar as amostras).
 */
void addSample(ChannelStats &stats, uint32_t sampleMv, uint32_t sampleCount) {
  const double delta = (double)sampleMv - stats.meanMv;
  stats.meanMv += delta / sampleCount;
  stats.m2     += delta * ((double)sampleMv - stats.meanMv);
}

/**
 * @brief Amostra os dois canais por 1 s a 1 kHz e calcula a polarização DC e o RMS de cada um.
 */
uint32_t sampleEnergyWindow(ChannelStats &sct, ChannelStats &zmpt) {
  uint32_t sampleCount = 0;
  const uint32_t startUs = micros();
  uint32_t nextSampleUs = startUs;

  while ((uint32_t)(micros() - startUs) < SAMPLE_WINDOW_US) {
    if ((int32_t)(micros() - nextSampleUs) < 0) continue;
    nextSampleUs += SAMPLE_PERIOD_US;

    const uint32_t sctMv  = analogReadMilliVolts(PIN_SCT_CURRENT);
    const uint32_t zmptMv = analogReadMilliVolts(PIN_ZMPT_VOLTAGE);
    ++sampleCount;
    addSample(sct, sctMv, sampleCount);
    addSample(zmpt, zmptMv, sampleCount);
  }

  if (sampleCount > 0) {
    sct.rmsMv  = sqrt(fmax(0.0, sct.m2 / sampleCount));
    zmpt.rmsMv = sqrt(fmax(0.0, zmpt.m2 / sampleCount));
  }
  return sampleCount;
}

/**
 * @brief Diagnostica a ligação de um canal pela polarização DC medida.
 */
const char* diagnoseBias(double meanMv) {
  if (meanMv < SHORT_GND_MAX_MV) return "ERRO: curto com GND ou fio solto";
  if (meanMv > SHORT_VCC_MIN_MV) return "ERRO: curto com +3,3 V";
  if (meanMv < BIAS_MIN_OK_MV || meanMv > BIAS_MAX_OK_MV) return "ATENCAO: polarizacao fora de 1,2-2,1 V";
  return "OK";
}

void setup() {
  Serial.begin(SERIAL_BAUD_RATE);
  delay(400);
  Serial.println("\n=== Teste de bancada: energia SCT-013 (GPIO 34) e ZMPT101B+LM358 (GPIO 35) ===");
  Serial.println("Sem rede ligada, espere polarizacao perto de 1,65 V e corrente/tensao perto de zero.");

  analogReadResolution(ADC_RESOLUTION_BITS);
  analogSetPinAttenuation(PIN_SCT_CURRENT, ADC_11db);
  analogSetPinAttenuation(PIN_ZMPT_VOLTAGE, ADC_11db);
}

void loop() {
  ChannelStats sct;
  ChannelStats zmpt;
  const uint32_t samples = sampleEnergyWindow(sct, zmpt);

  const double currentAmps = sct.rmsMv * SCT_AMPS_PER_VOLT / MILLIVOLTS_PER_VOLT;
  const bool   mainsActive = zmpt.rmsMv >= ZMPT_MIN_ACTIVE_MV_RMS;
  const double voltageRms  = mainsActive ? zmpt.rmsMv * ZMPT_VOLTS_PER_MV_RMS : 0.0;

  Serial.printf("[SCT GPIO 34] bias: %4.2f V (%s) | corrente: %6.3f A\n",
                sct.meanMv / MILLIVOLTS_PER_VOLT, diagnoseBias(sct.meanMv), currentAmps);
  Serial.printf("[ZMPT GPIO 35] bias: %4.2f V (%s) | tensao: %5.1f V %s | amostras: %lu\n",
                zmpt.meanMv / MILLIVOLTS_PER_VOLT, diagnoseBias(zmpt.meanMv), voltageRms,
                mainsActive ? "" : "(sem rede ligada)", (unsigned long)samples);
}
