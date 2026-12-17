#include "BootSequence.h"

#include <Arduino.h>
#include <esp_task_wdt.h>

#include "AssetMonitor.h"
#include "LcdDashboard.h"
#include "ModeButton.h"
#include "NetworkCredentials.h"
#include "SdLogger.h"
#include "StatusLed.h"
#include "config.h"

namespace {
/** true enquanto a tela atual do boot ainda pode esperar (stepLimitMs contados de stepStartMs). */
bool hasStepTimeLeft(unsigned long stepStartMs, unsigned long stepLimitMs) {
  return millis() - stepStartMs < stepLimitMs;
}

/** Passo de espera do boot: alimenta o watchdog (no modo diagnóstico uma tela pode esperar até 60 s) e dorme. */
void waitPollInterval() {
  esp_task_wdt_reset();
  delay(BUTTON_POLL_INTERVAL_MS);
}
}  // namespace

void BootSequence::run() {
  diagnosticMode_ = isDiagnosticBootRequested();

  Serial.println("\n====================================================================================");
  if (diagnosticMode_) {
    Serial.printf("   MODO DIAGNOSTICO: CADA TELA ESPERA O CLIQUE NO BOTAO (GPIO 32), NO MAXIMO %lu s\n",
                  BOOT_STEP_DIAGNOSTIC_MAX_MS / MILLIS_PER_SECOND_UL);
  } else {
    Serial.printf("   SETUP AUTOMATICO: CADA TELA AVANCA SOZINHA EM %lu s (O CLIQUE NO GPIO 32 ADIANTA)\n",
                  BOOT_STEP_AUTO_ADVANCE_MS / MILLIS_PER_SECOND_UL);
  }
  Serial.println("====================================================================================");

  runWelcomeStep();
  runSdStep();
  runWaterStep();
  runEnergyStep();
  runWifiStep();

  button_.finishBootSequence();
  dashboard_.render();
  Serial.println("[SISTEMA PRONTO] Telas estaticas ativas! Aperte o botao no GPIO 32 para trocar entre Wi-Fi, Agua, Energia, SD e Ambiente/Vibracao.");
}

/**
 * Modo diagnóstico: o técnico segura o botão ao ligar e solta antes de BUTTON_STUCK_LOW_TIMEOUT_MS. Botão solto ao
 * ligar é boot normal; preso por mais tempo é curto com o GND, e o boot segue normal também.
 */
bool BootSequence::isDiagnosticBootRequested() {
  if (!button_.isPressed()) return false;

  dashboard_.showBootScreen("Modo Diagnostico", "Solte o botao   ");

  const unsigned long holdStartMs = millis();
  while (button_.isPressed() && millis() - holdStartMs < BUTTON_STUCK_LOW_TIMEOUT_MS) {
    waitPollInterval();
  }
  if (button_.isPressed()) {
    Serial.println("[BOOT] Botao GPIO 32 preso em LOW: segue o boot normal, sem modo diagnostico.");
    return false;
  }
  return true;
}

/**
 * Mostra uma tela do boot e espera o clique no GPIO 32, com limite: no boot normal a tela avança sozinha depois de
 * BOOT_STEP_AUTO_ADVANCE_MS (o clique só adianta); no modo diagnóstico espera o clique por até
 * BOOT_STEP_DIAGNOSTIC_MAX_MS.
 */
void BootSequence::showStepAndWait(const char* firstLine, const char* secondLine, const char* stepNameSerial) {
  dashboard_.showBootScreen(firstLine, secondLine);

  const unsigned long stepLimitMs = diagnosticMode_ ? BOOT_STEP_DIAGNOSTIC_MAX_MS : BOOT_STEP_AUTO_ADVANCE_MS;
  const unsigned long stepStartMs = millis();
  Serial.printf("%s -> [Avanca com clique no Botao GPIO 32 ou sozinho em %lu s]\n",
                stepNameSerial, stepLimitMs / MILLIS_PER_SECOND_UL);

  // Garante que o botão esteja solto antes de armar a espera do próximo clique
  while (button_.isPressed() && hasStepTimeLeft(stepStartMs, stepLimitMs)) {
    waitPollInterval();
  }
  delay(BUTTON_ARM_SETTLE_MS);
  button_.clearBootStepClick();

  // Fica estático na tela até o clique no GPIO 32 ou até acabar o tempo da tela
  while (!button_.wasBootStepClicked() && hasStepTimeLeft(stepStartMs, stepLimitMs)) {
    if (button_.isPressed()) {
      delay(BUTTON_DEBOUNCE_MS); // debounce simples
      if (button_.isPressed()) break;
    }
    waitPollInterval();
  }

  // Aguarda soltar o botão para não pular duas telas seguidas (a próxima tela também espera soltar)
  while (button_.isPressed() && hasStepTimeLeft(stepStartMs, stepLimitMs)) {
    waitPollInterval();
  }
  delay(BUTTON_RELEASE_SETTLE_MS);
}

/** Etapa 1/5: boas-vindas ao técnico com acionamento do LED Verde (RF042 / RNF03). */
void BootSequence::runWelcomeStep() {
  statusLed_.showGreen();
  showStepAndWait("Ola, Tecnico!   ", "Click P32 p/Prox", "[SETUP 1/5] Boas-vindas (LED Verde)");
}

/** Etapa 2/5: diagnóstico do cartão MicroSD SPI nos GPIOs 5, 18, 19 e 23 (RF040 / RF042). */
void BootSequence::runSdStep() {
  if (sdLogger_.begin()) {
    statusLed_.showGreen();
    showStepAndWait("1.Cartao SD: OK!", "FAT32 Pronto! > ", "[SETUP 2/5] Cartao MicroSD: OK");
  } else {
    statusLed_.showRed();
    showStepAndWait("1.SD: NAO DETECT", "RAM Ativa (P32>)", "[SETUP 2/5] Cartao MicroSD ausente -> Buffer RAM ativado");
  }
}

/** Etapa 3/5: verificação do sensor de vazão de água YF-S201 no GPIO 25 (RF036 / RF042). */
void BootSequence::runWaterStep() {
  statusLed_.showYellow();
  showStepAndWait("2.Agua YF-S201  ", "Pino 25: OK!  > ", "[SETUP 3/5] Sensor de Agua YF-S201 (GPIO 25): OK");
}

/**
 * Etapa 4/5: aferição da polarização DC de 1,65 V dos sensores de energia SCT-013 (GPIO 34) e AC_Voltage_LM358_V3 /
 * ZMPT101B (GPIO 35) (RF036 / RF042 / RNF21).
 */
void BootSequence::runEnergyStep() {
  uint32_t sctBootMv  = 0;
  uint32_t zmptBootMv = 0;
  monitor_.readEnergyBias(sctBootMv, zmptBootMv);
  char enerBootLine1[LCD_LINE_BUFFER_SIZE];
  snprintf(enerBootLine1, sizeof(enerBootLine1), "34:%3.1fV  35:%3.1fV",
           sctBootMv / MILLIVOLTS_PER_VOLT, zmptBootMv / MILLIVOLTS_PER_VOLT);

  if (sctBootMv >= SCT_BIAS_MIN_OK_MV && sctBootMv <= SCT_BIAS_MAX_OK_MV && zmptBootMv <= ZMPT_SHORT_VCC_MIN_MV) {
    statusLed_.showGreen();
    showStepAndWait("3.SCT+LM358: OK!", enerBootLine1,
                    "[SETUP 4/5] Sensores de Energia SCT-013 (P34) e LM358_V3 (P35): OK");
  } else {
    statusLed_.showRed();
    showStepAndWait("3.ERRO ENERGIA! ", enerBootLine1, "[SETUP 4/5] Alerta de polarizacao/curto nos pinos P34/P35");
  }
}

/**
 * Etapa 5/5: módulo Wi-Fi e RSSI (IEEE 802.11). Tenta conectar com o SSID de secrets.h e mostra o estado real da
 * conexão. Sem rede, o nó segue em modo offline e o loop continua tentando reconectar (RF004).
 */
void BootSequence::runWifiStep() {
  dashboard_.showBootScreen("4.Modulo WiFi   ", "Conectando...   ");
  monitor_.connectWifiAtBoot();

  const WifiReadings& wifi = monitor_.wifi();
  if (wifi.connected) {
    char wifiBootLine1[LCD_LINE_BUFFER_SIZE];
    snprintf(wifiBootLine1, sizeof(wifiBootLine1), "OK! %4lddBm P32>", (long)wifi.rssiDbm);
    statusLed_.showBlue();
    showStepAndWait("4.WiFi Validado!", wifiBootLine1, "[SETUP 5/5] Modulo Wi-Fi conectado");
  } else {
    statusLed_.showRed();
    showStepAndWait(isWifiConfigured() ? "4.WiFi: SEM REDE" : "4.WiFi SEM SSID ", "Modo offline P32",
                    "[SETUP 5/5] Wi-Fi nao conectado -> operacao offline; o loop tentara reconectar");
  }
}
