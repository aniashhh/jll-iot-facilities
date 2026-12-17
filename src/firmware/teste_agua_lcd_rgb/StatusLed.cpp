#include "StatusLed.h"

#include <Arduino.h>

#include "SystemHealth.h"
#include "config.h"

void StatusLed::begin() {
  pinMode(PIN_RGB_RED,   OUTPUT);
  pinMode(PIN_RGB_GREEN, OUTPUT);
  pinMode(PIN_RGB_BLUE,  OUTPUT);
  pinMode(PIN_LED_CONN,  OUTPUT);
  digitalWrite(PIN_LED_CONN, LOW);
}

void StatusLed::showPurple() { setRgb(RED_PWM_FOR_FAULT, PWM_OFF_DUTY, PWM_MAX_DUTY); }
void StatusLed::showGreen()  { setRgb(PWM_OFF_DUTY, PWM_MAX_DUTY, PWM_OFF_DUTY); }
void StatusLed::showYellow() { setRgb(PWM_MAX_DUTY, GREEN_PWM_FOR_YELLOW, PWM_OFF_DUTY); }
void StatusLed::showOrange() { setRgb(PWM_MAX_DUTY, GREEN_PWM_FOR_ORANGE, PWM_OFF_DUTY); }
void StatusLed::showRed()    { setRgb(PWM_MAX_DUTY, PWM_OFF_DUTY, PWM_OFF_DUTY); }
void StatusLed::showBlue()   { setRgb(PWM_OFF_DUTY, PWM_OFF_DUTY, PWM_MAX_DUTY); }
void StatusLed::showWhite()  { setRgb(PWM_MAX_DUTY, PWM_MAX_DUTY, PWM_MAX_DUTY); }

void StatusLed::updateConnectivity(bool wifiUp, bool brokerUp) {
  ConnectivityState newState = CONN_OFFLINE;
  if (wifiUp) {
    newState = brokerUp ? CONN_MQTT_OK : CONN_WIFI_ONLY;
  }
  if (newState == connectivityState_) return;

  connectivityState_ = newState;
  serialPrintFormatted("[LED P26] Conectividade: %s\n", connectivityLabel(newState));
  blinkTicker_.detach();
  if (newState == CONN_WIFI_ONLY) {
    blinkTicker_.attach_ms(CONN_LED_BLINK_HALF_PERIOD_MS, toggleConnectivityLed);
  } else {
    digitalWrite(PIN_LED_CONN, newState == CONN_MQTT_OK ? HIGH : LOW);
  }
}

/** Inverte o LED de conectividade; chamada pelo Ticker a cada CONN_LED_BLINK_HALF_PERIOD_MS. */
void StatusLed::toggleConnectivityLed() {
  static bool ledOn = false; // Guarda o nível em vez de ler o pino de saída
  ledOn = !ledOn;
  digitalWrite(PIN_LED_CONN, ledOn ? HIGH : LOW);
}

/** Texto do estado do LED de conectividade, usado no registro do Monitor Serial. */
const char* StatusLed::connectivityLabel(ConnectivityState state) {
  switch (state) {
    case CONN_MQTT_OK:   return "ACESO (sessao MQTT aberta)";
    case CONN_WIFI_ONLY: return "PISCANDO 2 Hz (Wi-Fi sem broker)";
    default:             return "APAGADO (sem Wi-Fi)";
  }
}

/** Ciclo de trabalho PWM (0 a PWM_MAX_DUTY) de cada canal, tratando cátodo comum ou ânodo comum (RNF13). */
void StatusLed::setRgb(uint8_t redPwm, uint8_t greenPwm, uint8_t bluePwm) {
  if (RGB_COMMON_ANODE) {
    analogWrite(PIN_RGB_RED,   PWM_MAX_DUTY - redPwm);
    analogWrite(PIN_RGB_GREEN, PWM_MAX_DUTY - greenPwm);
    analogWrite(PIN_RGB_BLUE,  PWM_MAX_DUTY - bluePwm);
  } else {
    analogWrite(PIN_RGB_RED,   redPwm);
    analogWrite(PIN_RGB_GREEN, greenPwm);
    analogWrite(PIN_RGB_BLUE,  bluePwm);
  }
}
