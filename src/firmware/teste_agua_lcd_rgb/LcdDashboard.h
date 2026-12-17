/**
 * @file LcdDashboard.h
 * @brief LCD 16x2 no I²C (GPIOs 21 e 22): as cinco telas estáticas, que só trocam pelo botão do GPIO 32 (RF039 / RNF03),
 *        e as telas do boot. Têm prioridade sobre a tela atual o alerta de botão preso em GND e, por
 *        ACK_OVERLAY_DURATION_MS depois de um comando de ciência, a mensagem "CIENCIA ALERTA" com o user_id.
 */
#pragma once

#include <LiquidCrystal_I2C.h>
#include <cstdint>

#include "config.h"

class AssetMonitor;
class ModeButton;
class MqttLink;
class SdLogger;

class LcdDashboard {
public:
  LcdDashboard(const AssetMonitor& monitor, MqttLink& mqtt, const SdLogger& sdLogger, ModeButton& button)
      : monitor_(monitor), mqtt_(mqtt), sdLogger_(sdLogger), button_(button) {}

  /** Liga o I²C, acha o endereço do LCD (0x27 ou 0x3F) e acende a luz. Chamar antes dos outros sensores do I²C. */
  void begin();

  /** Verifica se o LCD ainda responde no I²C; ao reconectar, reinicializa o display. */
  void checkI2cHealth();

  /**
   * Trata os cliques que a ISR do botão anotou: troca de tela (clique curto) e luz do LCD (toque longo).
   * Roda logo depois da janela de energia, que não pode ser atrasada por I²C nem Serial.
   */
  void handleButtonEvents();

  /** Desenha a tela do modo atual (ou o alerta que tem prioridade sobre ela). */
  void render();

  /** Tela de uma etapa do boot: limpa o LCD e escreve as duas linhas. */
  void showBootScreen(const char* firstLine, const char* secondLine);

private:
  void formatWifiScreen(char* line0, char* line1) const;
  void formatWaterScreen(char* line0, char* line1) const;
  void formatEnergyScreen(char* line0, char* line1) const;
  void formatSdScreen(char* line0, char* line1) const;
  void formatEnvScreen(char* line0, char* line1) const;
  void printLines(const char* line0, const char* line1);

  const AssetMonitor& monitor_;
  MqttLink&           mqtt_;
  const SdLogger&     sdLogger_;
  ModeButton&         button_;
  LiquidCrystal_I2C   lcd_{LCD_I2C_PRIMARY_ADDR, LCD_COLUMN_COUNT, LCD_ROW_COUNT};
  uint8_t             activeAddr_      = LCD_I2C_PRIMARY_ADDR;
  bool                backlightOn_     = true;
  bool                wasDisconnected_ = false;
};
