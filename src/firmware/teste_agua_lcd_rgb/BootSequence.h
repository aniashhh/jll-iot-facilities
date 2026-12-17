/**
 * @file BootSequence.h
 * @brief Login e autodiagnóstico do boot (RF042): boas-vindas, cartão SD, água, energia e Wi-Fi, cada etapa com sua
 *        tela no LCD e sua cor no LED. No boot normal cada tela avança sozinha em BOOT_STEP_AUTO_ADVANCE_MS (o clique
 *        no GPIO 32 adianta). Segurando o botão ao ligar e soltando antes de 5 s, entra no modo diagnóstico: cada tela
 *        espera o clique por até BOOT_STEP_DIAGNOSTIC_MAX_MS. Assim o nó nunca fica parado no boot depois de uma
 *        queda de energia.
 */
#pragma once

class AssetMonitor;
class LcdDashboard;
class ModeButton;
class SdLogger;
class StatusLed;

class BootSequence {
public:
  BootSequence(LcdDashboard& dashboard, StatusLed& statusLed, ModeButton& button, AssetMonitor& monitor,
               SdLogger& sdLogger)
      : dashboard_(dashboard), statusLed_(statusLed), button_(button), monitor_(monitor), sdLogger_(sdLogger) {}

  /** Executa as cinco etapas e entra nas telas estáticas de monitoramento. */
  void run();

private:
  bool isDiagnosticBootRequested();
  void showStepAndWait(const char* firstLine, const char* secondLine, const char* stepNameSerial);
  void runWelcomeStep();
  void runSdStep();
  void runWaterStep();
  void runEnergyStep();
  void runWifiStep();

  LcdDashboard& dashboard_;
  StatusLed&    statusLed_;
  ModeButton&   button_;
  AssetMonitor& monitor_;
  SdLogger&     sdLogger_;
  bool          diagnosticMode_ = false; // Botão segurado ao ligar: cada tela do boot espera o clique
};
