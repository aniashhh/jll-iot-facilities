/**
 * @file StatusLed.h
 * @brief LEDs de sinalização local. LED RGB de estado: cor pela pior severidade ativa (RF038 / RN23 / RNF02).
 *        LED de conectividade no GPIO 26 (RF041): apagado = sem Wi-Fi | piscando 2 Hz = Wi-Fi sem broker |
 *        aceso = sessão MQTT aberta. O pisca usa um Ticker (timer do ESP32), porque o loop fica cerca de 1 s preso na
 *        janela de energia e um pisca por millis() ficaria irregular.
 */
#pragma once

#include <Ticker.h>
#include <cstdint>

class StatusLed {
public:
  /** Configura os pinos; o LED de conectividade começa apagado (sem Wi-Fi) até o primeiro ciclo do loop. */
  void begin();

  void showPurple(); // Falha elétrica ou curto no hardware (RF038 / RNF02)
  void showGreen();  // Operação normal no loop e etapas aprovadas no boot (RF038 / RF042 / RN23)
  void showYellow(); // Vazão lenta no loop e checagem de água no boot (RF038 / RF042 / RN08)
  void showOrange(); // Limite de vazão excedido (RF038 / RN08 / RN23)
  void showRed();    // Repouso no loop ou falha de etapa no boot (RF038 / RF042)
  void showBlue();   // Wi-Fi validado no boot (RF042)
  void showWhite();  // Confirmação da ciência do alerta, por um ciclo (RN16)

  /** Atualiza o LED de conectividade. Só age quando o estado muda. */
  void updateConnectivity(bool wifiUp, bool brokerUp);

private:
  enum ConnectivityState : uint8_t { CONN_OFFLINE, CONN_WIFI_ONLY, CONN_MQTT_OK };

  static void        toggleConnectivityLed();
  static const char* connectivityLabel(ConnectivityState state);
  void               setRgb(uint8_t redPwm, uint8_t greenPwm, uint8_t bluePwm);

  Ticker            blinkTicker_;
  ConnectivityState connectivityState_ = CONN_OFFLINE;
};
