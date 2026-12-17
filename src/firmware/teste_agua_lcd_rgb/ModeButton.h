/**
 * @file ModeButton.h
 * @brief Botão de modo no GPIO 32, com pull-up externo de 10 kΩ (R10) e capacitor de 2,2 µF (C2): τ = 22 ms.
 *        A ISR roda toda na IRAM e só anota os eventos; o loop os trata depois da janela de energia (takeEvents).
 *        - No boot: cada aperto avança uma etapa.
 *        - No loop, decide ao soltar, pelo tempo segurado: clique curto troca a tela do LCD (0 -> 1 -> 2 -> 3 -> 4 -> 0);
 *          toque longo (BUTTON_LONG_PRESS_MS até 5 s) liga ou desliga a luz do LCD.
 *          Segurar 5 s ou mais é tratado como botão preso (checkHealth) e não vira comando.
 */
#pragma once

#include "types.h"

class ModeButton {
public:
  /** Eventos anotados pela ISR desde a última leitura. */
  struct Events {
    bool modeChanged; // Clique curto: displayMode() já avançou para a próxima tela
    bool longPress;   // Toque longo: liga ou desliga a luz do LCD
  };

  /** Configura o pino e liga a interrupção no aperto e na soltura (mede o tempo segurado). */
  void begin();

  /** Leitura direta do pino (LOW = apertado), usada nas esperas do boot. */
  bool isPressed() const;

  /** Clique anotado pela ISR durante o boot. */
  bool wasBootStepClicked() const;
  void clearBootStepClick();

  /** Encerra o boot: daqui em diante os cliques trocam a tela, a partir da tela 0 (Wi-Fi). */
  void finishBootSequence();

  /** Lê e zera os eventos anotados pela ISR. */
  Events takeEvents();

  DisplayMode displayMode() const;

  /** Detecta botão preso em nível baixo (curto com GND) por mais de BUTTON_STUCK_LOW_TIMEOUT_MS. */
  void checkHealth();
  bool isStuckLow() const { return stuckLowFault_; }

private:
  bool          stuckLowFault_ = false;
  unsigned long lowStartMs_    = 0;
};
