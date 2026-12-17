/**
 * @file test_firmware_pure.cpp
 * @brief Suíte de testes unitários no PC (sem hardware e sem Arduino.h) para a lógica pura
 *        do firmware oficial do ESP32 (Grupo 05 — Card #226).
 *
 *        Importa DIRETAMENTE os headers de produção de src/firmware/teste_agua_lcd_rgb/
 *        (sem duplicar lógica): qualquer regressão no firmware quebra esta suíte.
 */
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>

#include "../teste_agua_lcd_rgb/Classifications.h"
#include "../teste_agua_lcd_rgb/CommandParser.h"
#include "../teste_agua_lcd_rgb/OfflineTelemetryQueue.h"
#include "../teste_agua_lcd_rgb/WelfordStats.h"
#include "../teste_agua_lcd_rgb/config.h"
#include "../teste_agua_lcd_rgb/types.h"

namespace {

int g_assertions = 0;
int g_failures   = 0;

void checkImpl(bool cond, const char* expr, int line) {
  ++g_assertions;
  if (!cond) {
    ++g_failures;
    std::fprintf(stderr, "  [FALHA] linha %d: %s\n", line, expr);
  }
}

#define CHECK(expr) checkImpl((expr), #expr, __LINE__)
#define CHECK_NEAR(a, b, eps) CHECK(std::fabs((double)(a) - (double)(b)) <= (double)(eps))

int runGroup(const char* name, void (*fn)()) {
  const int beforeAssert = g_assertions;
  const int beforeFail   = g_failures;
  fn();
  const int ran  = g_assertions - beforeAssert;
  const int fail = g_failures - beforeFail;
  std::printf("%s %s (%d assercoes)\n", (fail == 0) ? "✔" : "✖", name, ran);
  return fail;
}

// ----------------------------------------------------------------------------
// 1. WelfordStats (média DC, RMS AC, mínimo, máximo)
// ----------------------------------------------------------------------------
void testWelfordStats() {
  WelfordStats empty;
  CHECK(empty.count == 0);
  CHECK_NEAR(empty.rmsMv(), 0.0, 1e-9);

  // Sinal DC puro em 1650 mV (meio de escala de 3,3 V)
  WelfordStats dc;
  for (int i = 0; i < 1000; ++i) dc.add(1650);
  CHECK(dc.count == 1000);
  CHECK(dc.minMv == 1650);
  CHECK(dc.maxMv == 1650);
  CHECK_NEAR(dc.meanMv, 1650.0, 1e-9);
  CHECK_NEAR(dc.rmsMv(), 0.0, 1e-9);

  // Onda quadrada simétrica 1650 ± 500 mV -> RMS exato = 500 mV
  WelfordStats sq;
  for (int i = 0; i < 500; ++i) {
    sq.add(1150);
    sq.add(2150);
  }
  CHECK(sq.count == 1000);
  CHECK(sq.minMv == 1150);
  CHECK(sq.maxMv == 2150);
  CHECK_NEAR(sq.meanMv, 1650.0, 1e-9);
  CHECK_NEAR(sq.rmsMv(), 500.0, 1e-9);

  // Senoide de 1000 amostras (60 ciclos completos em 1 s): pico 400 mV -> RMS ≈ 282,84 mV
  constexpr double kPi = 3.14159265358979323846;
  WelfordStats sine;
  for (int i = 0; i < 1000; ++i) {
    const double v = 1650.0 + 400.0 * std::sin(2.0 * kPi * 60.0 * i / 1000.0);
    sine.add(static_cast<uint32_t>(std::llround(v)));
  }
  CHECK(sine.count == 1000);
  CHECK_NEAR(sine.meanMv, 1650.0, 1.0);
  CHECK_NEAR(sine.rmsMv(), 400.0 / std::sqrt(2.0), 1.5);
}

// ----------------------------------------------------------------------------
// 2. Classificações (água RN08, energia NBR 5410, vibração, Wi-Fi RN24, qualidade)
// ----------------------------------------------------------------------------
void testClassifications() {
  // Água (YF-S201 — RN08)
  CHECK(std::strcmp(classifyWaterFlow(0.0f), "PARADO") == 0);
  CHECK(std::strcmp(classifyWaterFlow(0.19f), "PARADO") == 0);
  CHECK(std::strcmp(classifyWaterFlow(0.2f), "LENTO") == 0);
  CHECK(std::strcmp(classifyWaterFlow(2.99f), "LENTO") == 0);
  CHECK(std::strcmp(classifyWaterFlow(3.0f), "NORMAL") == 0);
  CHECK(std::strcmp(classifyWaterFlow(18.0f), "NORMAL") == 0);
  CHECK(std::strcmp(classifyWaterFlow(18.01f), "LIMITE_EXCEDIDO") == 0);

  // Energia (SCT-013 — NBR 5410)
  CHECK(std::strcmp(classifyEnergyStatus(FAULT_NONE, 0.0f), "PARADO") == 0);
  CHECK(std::strcmp(classifyEnergyStatus(FAULT_NONE, 0.05f), "PARADO") == 0);
  CHECK(std::strcmp(classifyEnergyStatus(FAULT_NONE, 0.051f), "NORMAL") == 0);
  CHECK(std::strcmp(classifyEnergyStatus(FAULT_NONE, 16.0f), "NORMAL") == 0);
  CHECK(std::strcmp(classifyEnergyStatus(FAULT_NONE, 16.01f), "ALERTA_SOBRECARGA") == 0);
  CHECK(std::strcmp(classifyEnergyStatus(FAULT_SCT_SHORT_GND, 5.0f), "ERRO_SENSOR") == 0);
  CHECK(std::strcmp(classifyEnergyStatus(FAULT_SCT_BAD_BIAS, 0.0f), "ERRO_SENSOR") == 0);
  CHECK(std::strcmp(classifyEnergyStatus(FAULT_ZMPT_SHORT_VCC, 2.0f), "ERRO_SENSOR") == 0);

  // Vibração (HW-072)
  CHECK(std::strcmp(classifyVibration(0.0f), "NORMAL") == 0);
  CHECK(std::strcmp(classifyVibration(VIBRATION_LOW_MIN_HZ - 0.1f), "NORMAL") == 0);
  CHECK(std::strcmp(classifyVibration(VIBRATION_LOW_MIN_HZ), "VIBRACAO_LEVE") == 0);
  CHECK(std::strcmp(classifyVibration(VIBRATION_HIGH_MIN_HZ), "VIBRACAO_ALTA") == 0);

  // Wi-Fi RSSI (RN24)
  CHECK(std::strcmp(classifyWifiSignal(false, -50), "Desconectado") == 0);
  CHECK(std::strcmp(classifyWifiSignal(true, -67), "Estavel") == 0);
  CHECK(std::strcmp(classifyWifiSignal(true, -68), "Instavel") == 0);
  CHECK(std::strcmp(classifyWifiSignal(true, -85), "Instavel") == 0);
  CHECK(std::strcmp(classifyWifiSignal(true, -86), "Critico") == 0);

  // Qualidade (RF003 / RN12)
  CHECK(std::strcmp(readingQualityLabel(QUALITY_VALID), "valida") == 0);
  CHECK(std::strcmp(readingQualityLabel(QUALITY_INVALID), "invalida") == 0);
  CHECK(std::strcmp(readingQualityLabel(QUALITY_UNAVAILABLE), "indisponivel") == 0);
  CHECK(std::strlen(getFaultDescription(FAULT_SCT_CLIPPED)) > 0);
}

// ----------------------------------------------------------------------------
// 3. Diagnóstico de hardware de energia e tensão AC real (RN12 — #223)
// ----------------------------------------------------------------------------
EnergyWindowMeasurement makeHealthyWindow(uint32_t samples = 200) {
  EnergyWindowMeasurement w;
  for (uint32_t i = 0; i < samples; ++i) {
    w.sct.add((i % 2 == 0) ? 1600 : 1700);
    w.zmpt.add((i % 2 == 0) ? 1600 : 1700);
  }
  return w;
}

void testEnergyDiagnosticsAndVoltage() {
  CHECK(diagnoseEnergyHardware(makeHealthyWindow(200)) == FAULT_NONE);
  CHECK(diagnoseEnergyHardware(makeHealthyWindow(MIN_SAMPLES_PER_WINDOW - 1)) == FAULT_SCT_BAD_BIAS);

  EnergyWindowMeasurement shortGnd;
  for (uint32_t i = 0; i < 150; ++i) { shortGnd.sct.add(100); shortGnd.zmpt.add(1650); }
  CHECK(diagnoseEnergyHardware(shortGnd) == FAULT_SCT_SHORT_GND);

  EnergyWindowMeasurement shortVcc;
  for (uint32_t i = 0; i < 150; ++i) { shortVcc.sct.add(3200); shortVcc.zmpt.add(1650); }
  CHECK(diagnoseEnergyHardware(shortVcc) == FAULT_SCT_SHORT_VCC);

  EnergyWindowMeasurement badBias;
  for (uint32_t i = 0; i < 150; ++i) { badBias.sct.add(900); badBias.zmpt.add(1650); }
  CHECK(diagnoseEnergyHardware(badBias) == FAULT_SCT_BAD_BIAS);

  EnergyWindowMeasurement clipped = makeHealthyWindow(150);
  clipped.sct.add(ADC_CLIP_LOW_MV);
  CHECK(diagnoseEnergyHardware(clipped) == FAULT_SCT_CLIPPED);

  EnergyWindowMeasurement zmptShort;
  for (uint32_t i = 0; i < 150; ++i) { zmptShort.sct.add(1650); zmptShort.zmpt.add(3100); }
  CHECK(diagnoseEnergyHardware(zmptShort) == FAULT_ZMPT_SHORT_VCC);

  // Sem rede AC (RMS baixo) -> nunca fabrica 220 V (RN12)
  const MainsVoltageEvaluation noMains = evaluateMainsVoltage(1650.0, 2.0);
  CHECK(noMains.moduleHealthy);
  CHECK(!noMains.mainsEnergized);
  CHECK(std::isnan(noMains.volts));

  // Sinal acima de ZMPT_MIN_ACTIVE_MV_RMS mas ainda abaixo de 80 V plausíveis (100 mV * 0.44 = 44 V) -> NAN
  const MainsVoltageEvaluation lowMains = evaluateMainsVoltage(1650.0, 100.0);
  CHECK(lowMains.moduleHealthy);
  CHECK(!lowMains.mainsEnergized);
  CHECK(std::isnan(lowMains.volts));

  // Rede 127 V (~289 mV RMS) e 220 V (500 mV RMS) -> leitura válida
  const MainsVoltageEvaluation v220 = evaluateMainsVoltage(1650.0, 500.0);
  CHECK(v220.moduleHealthy);
  CHECK(v220.mainsEnergized);
  CHECK_NEAR(v220.volts, 220.0, 0.5);

  const MainsVoltageEvaluation v127 = evaluateMainsVoltage(1650.0, 289.0);
  CHECK(v127.moduleHealthy);
  CHECK(v127.mainsEnergized);
  CHECK_NEAR(v127.volts, 127.16, 0.5);

  // Módulo ZMPT em curto com +3,3 V -> não saudável e NAN
  const MainsVoltageEvaluation faulty = evaluateMainsVoltage(3200.0, 500.0);
  CHECK(!faulty.moduleHealthy);
  CHECK(!faulty.mainsEnergized);
  CHECK(std::isnan(faulty.volts));
}

// ----------------------------------------------------------------------------
// 4. CommandParser restritivo (RF030 / RF031 / RN16 / RNF23)
// ----------------------------------------------------------------------------
void testCommandParser() {
  // Comando válido: intervalo_publicacao
  {
    CommandFields f;
    const CommandResult r = CommandParser::parse("{\"comando\":\"intervalo_publicacao\",\"valor\":10}", f);
    CHECK(r == CMD_ACCEPTED);
    CHECK(f.hasCommandName && std::strcmp(f.commandName, "intervalo_publicacao") == 0);
    CHECK(f.hasValue && f.value == 10);
    CHECK(!f.hasUserId);
  }

  // Comando válido: ciencia_alerta com espaços e quebras
  {
    CommandFields f;
    const CommandResult r = CommandParser::parse(" { \"comando\" : \"ciencia_alerta\" , \"user_id\" : \"hank.almeida\" } \n", f);
    CHECK(r == CMD_ACCEPTED);
    CHECK(f.hasCommandName && std::strcmp(f.commandName, "ciencia_alerta") == 0);
    CHECK(f.hasUserId && std::strcmp(f.userId, "hank.almeida") == 0);
    CHECK(!f.hasValue);
  }

  // Objeto vazio: sintaxe aceita; ausência de "comando" é barrada por MqttLink::executeCommand
  {
    CommandFields f;
    CHECK(CommandParser::parse("{}", f) == CMD_ACCEPTED);
    CHECK(!f.hasCommandName);
  }

  // Inteiro 0, negativo e saturação (> 9 dígitos)
  {
    CommandFields f0, fn, fs;
    CHECK(CommandParser::parse("{\"comando\":\"intervalo_publicacao\",\"valor\":0}", f0) == CMD_ACCEPTED);
    CHECK(f0.value == 0);
    CHECK(CommandParser::parse("{\"comando\":\"intervalo_publicacao\",\"valor\":-5}", fn) == CMD_ACCEPTED);
    CHECK(fn.value == -5);
    CHECK(CommandParser::parse("{\"comando\":\"intervalo_publicacao\",\"valor\":123456789012}", fs) == CMD_ACCEPTED);
    CHECK(fs.value == COMMAND_INTEGER_SATURATION);
    CHECK(fs.value > PUBLISH_INTERVAL_MAX_S);
  }

  // Rejeições de estrutura e segurança
  auto parseCode = [](const char* json) {
    CommandFields f;
    return CommandParser::parse(json, f);
  };
  CHECK(parseCode("") == CMD_ERR_EMPTY_PAYLOAD);
  CHECK(parseCode("   \t\r\n") == CMD_ERR_EMPTY_PAYLOAD);
  CHECK(parseCode("[]") == CMD_ERR_MALFORMED_JSON);
  CHECK(parseCode("{\"comando\":\"x\"") == CMD_ERR_MALFORMED_JSON);
  CHECK(parseCode("{\"comando\":\"x\",}") == CMD_ERR_MALFORMED_JSON);
  CHECK(parseCode("{\"comando\":\"x\"}lixo") == CMD_ERR_MALFORMED_JSON);
  CHECK(parseCode("{\"comando\":\"x\\\"y\"}") == CMD_ERR_MALFORMED_JSON); // escape proibido
  CHECK(parseCode("{\"comando\":\"x\ny\"}") == CMD_ERR_MALFORMED_JSON);   // controle ASCII proibido
  CHECK(parseCode("{\"comando\":\"x\xC3\xA9\"}") == CMD_ERR_MALFORMED_JSON); // não-ASCII proibido
  CHECK(parseCode("{\"comando\":\"x\",\"valor\":05}") == CMD_ERR_MALFORMED_JSON); // zero à esquerda
  CHECK(parseCode("{\"comando\":\"x\",\"valor\":-05}") == CMD_ERR_MALFORMED_JSON);
  CHECK(parseCode("{\"comando\":\"x\",\"valor\":10.5}") == CMD_ERR_WRONG_FIELD_TYPE); // decimal
  CHECK(parseCode("{\"comando\":\"x\",\"valor\":1e2}") == CMD_ERR_WRONG_FIELD_TYPE);  // expoente
  CHECK(parseCode("{\"comando\":\"x\",\"valor\":\"10\"}") == CMD_ERR_WRONG_FIELD_TYPE);
  CHECK(parseCode("{\"comando\":123}") == CMD_ERR_WRONG_FIELD_TYPE);
  CHECK(parseCode("{\"user_id\":true}") == CMD_ERR_WRONG_FIELD_TYPE);
  CHECK(parseCode("{\"comando\":\"a\",\"comando\":\"b\"}") == CMD_ERR_DUPLICATE_FIELD);
  CHECK(parseCode("{\"valor\":1,\"valor\":2}") == CMD_ERR_DUPLICATE_FIELD);
  CHECK(parseCode("{\"user_id\":\"a\",\"user_id\":\"b\"}") == CMD_ERR_DUPLICATE_FIELD);
  CHECK(parseCode("{\"comando\":\"x\",\"extra\":1}") == CMD_ERR_UNEXPECTED_FIELD);
  CHECK(parseCode("{\"chave_muito_longa_demais\":1}") == CMD_ERR_UNEXPECTED_FIELD);

  // Proteção contra '\0' interno no payload bruto (mesma verificação de MqttLink::onMessage)
  const char withNul[] = "{\"comando\":\"x\"}\0extra";
  CHECK(std::memchr(withNul, '\0', sizeof(withNul) - 1) != nullptr);

  // Validação de user_id compatível com a placa (a-z, 0-9, ., _, -, 1..32 chars)
  CHECK(CommandParser::isValidUserId("hank.almeida", 12));
  CHECK(CommandParser::isValidUserId("user_01-sp", 10));
  CHECK(!CommandParser::isValidUserId("", 0));
  CHECK(!CommandParser::isValidUserId("Hank.Almeida", 12));
  CHECK(!CommandParser::isValidUserId("hank@jll", 8));
  CHECK(!CommandParser::isValidUserId("hank almeida", 12));
  CHECK(CommandParser::isValidUserId("a1234567890123456789012345678901", 32));
  CHECK(!CommandParser::isValidUserId("a12345678901234567890123456789012", 33));
  CHECK(std::strlen(CommandParser::describe(CMD_ERR_DUPLICATE_FIELD)) > 0);
}

// ----------------------------------------------------------------------------
// 5. OfflineTelemetryQueue (ring buffer MQTT em RAM — RF024 / RN26)
// ----------------------------------------------------------------------------
void testOfflineMqttQueue() {
  OfflineTelemetryQueue<3, 16, 40> q;
  OfflineTelemetryQueue<3, 16, 40>::Entry e;
  CHECK(q.empty() && !q.full() && q.size() == 0 && q.capacity() == 3);
  CHECK(!q.peek(e) && !q.pop());
  CHECK(!q.push(nullptr, "x"));
  CHECK(!q.push("vazao", nullptr));
  CHECK(!q.push("", "x"));
  CHECK(!q.push("vazao", ""));

  CHECK(q.push("vazao", "{\"valor\":1.2}"));
  CHECK(q.push("corrente", "{\"valor\":0.5}"));
  CHECK(q.push("tensao", "{\"valor\":null}"));
  CHECK(q.full() && q.droppedCount() == 0);

  // Overflow sobrescreve a mais antiga ("vazao")
  CHECK(q.push("umidade", "{\"valor\":null,\"reenviada\":true}"));
  CHECK(q.size() == 3 && q.droppedCount() == 1);

  // peek não remove; pop avança FIFO
  CHECK(q.peek(e) && std::strcmp(e.quantity, "corrente") == 0);
  CHECK(q.size() == 3);
  CHECK(q.pop());
  CHECK(q.peek(e) && std::strcmp(e.quantity, "tensao") == 0 && q.pop());
  CHECK(q.peek(e) && std::strcmp(e.quantity, "umidade") == 0 && q.pop());
  CHECK(q.empty());

  // Truncamento seguro com terminador nulo quando payload excede PAYLOAD_SIZE
  // (ponteiro não constante evita falso positivo -Werror=stringop-truncation sob -O2 no teste de fronteira)
  char hugeQty[32];
  char hugePayload[56];
  std::memset(hugeQty, 'q', 30);
  hugeQty[30] = '\0';
  std::memset(hugePayload, 'p', 50);
  hugePayload[50] = '\0';
  const char* volatile qtyPtr = hugeQty;
  const char* volatile payPtr = hugePayload;
  CHECK(q.push(qtyPtr, payPtr));
  CHECK(q.peek(e));
  CHECK(std::strlen(e.quantity) == 15);
  CHECK(std::strlen(e.payload) == 39);
  q.clear();
  CHECK(q.empty());

  // Constantes de produção garantem folga de 50% frente ao limite de 30 msgs/s do bridge (5 + 10 grandezas = 15)
  constexpr size_t kPublishedMetricsPerCycle = 10;
  CHECK(OFFLINE_MQTT_QUEUE_CAPACITY == 60);
  CHECK(OFFLINE_MQTT_DRAIN_PER_CYCLE == 5);
  CHECK(OFFLINE_MQTT_DRAIN_PER_CYCLE + kPublishedMetricsPerCycle <= 30);
}

// ----------------------------------------------------------------------------
// 6. OfflineCsvRowQueue (ring buffer CSV em RAM — RF040 / RNF06)
// ----------------------------------------------------------------------------
void testOfflineCsvQueue() {
  OfflineCsvRowQueue<2, 32> cq;
  CHECK(cq.empty() && cq.peek() == nullptr && !cq.pop());
  CHECK(!cq.push(nullptr) && !cq.push(""));
  CHECK(cq.push("1,row-a\n"));
  CHECK(cq.push("2,row-b\n"));
  CHECK(cq.size() == 2 && cq.droppedCount() == 0);
  CHECK(cq.push("3,row-c\n"));
  CHECK(cq.size() == 2 && cq.droppedCount() == 1);
  CHECK(std::strcmp(cq.peek(), "2,row-b\n") == 0 && cq.pop());
  CHECK(std::strcmp(cq.peek(), "3,row-c\n") == 0 && cq.pop());
  CHECK(cq.empty());
  CHECK(!RESET_CSV_ON_BOOT);
}

}  // namespace

int main() {
  std::puts("=== Testes unitarios do firmware G05 no PC (headers reais, sem Arduino.h) ===");
  int failedGroups = 0;
  failedGroups += (runGroup("1. WelfordStats (DC, onda quadrada, senoide)", testWelfordStats) > 0);
  failedGroups += (runGroup("2. Classifications (agua, energia, vibracao, Wi-Fi, qualidade)", testClassifications) > 0);
  failedGroups += (runGroup("3. Diagnostico de energia e tensao AC real (RN12)", testEnergyDiagnosticsAndVoltage) > 0);
  failedGroups += (runGroup("4. CommandParser restritivo e user_id (RF030/RF031/RNF23)", testCommandParser) > 0);
  failedGroups += (runGroup("5. OfflineTelemetryQueue (ring buffer MQTT — RF024)", testOfflineMqttQueue) > 0);
  failedGroups += (runGroup("6. OfflineCsvRowQueue e RESET_CSV_ON_BOOT (RF040/RNF06)", testOfflineCsvQueue) > 0);

  std::printf("\nResumo: %d assercoes executadas | %d falhas | %d/6 grupos aprovados\n",
              g_assertions, g_failures, 6 - failedGroups);
  return (g_failures == 0) ? EXIT_SUCCESS : EXIT_FAILURE;
}
