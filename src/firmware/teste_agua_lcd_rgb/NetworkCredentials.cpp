#include "NetworkCredentials.h"

#include <cstring>

// Único arquivo que lê o secrets.h: o aviso abaixo aparece uma vez só na compilação.
#if __has_include("secrets.h")
#include "secrets.h"
#else
#warning "secrets.h nao encontrado: compilando com secrets.example.h (Wi-Fi e MQTT desligados ate criar o secrets.h)."
#include "secrets.example.h"
#endif

const char* const WIFI_SSID     = SECRET_WIFI_SSID;
const char* const WIFI_PASSWORD = SECRET_WIFI_PASSWORD;
const char* const MQTT_HOST     = SECRET_MQTT_HOST;
const uint16_t    MQTT_PORT     = SECRET_MQTT_PORT;
const char* const MQTT_USER     = SECRET_MQTT_USER;
const char* const MQTT_PASSWORD = SECRET_MQTT_PASSWORD;
const bool        MQTT_USE_TLS  = (SECRET_MQTT_USE_TLS != 0);
#ifdef SECRET_MQTT_CA_CERT
const char* const MQTT_CA_CERT  = SECRET_MQTT_CA_CERT;
#else
const char* const MQTT_CA_CERT  = nullptr;
#endif

namespace {
// Valores de exemplo do secrets.example.h: enquanto estiverem no secrets.h, o broker é considerado não configurado
constexpr const char* MQTT_HOST_PLACEHOLDER     = "SEU_BROKER_AQUI";
constexpr const char* MQTT_USER_PLACEHOLDER     = "SEU_USUARIO_MQTT_AQUI";
constexpr const char* MQTT_PASSWORD_PLACEHOLDER = "SUA_SENHA_MQTT_AQUI";
}  // namespace

bool isWifiConfigured() {
  return strlen(WIFI_SSID) > 0 && strcmp(WIFI_SSID, "SEU_WIFI_AQUI") != 0;
}

bool isMqttConfigured() {
  if (strlen(MQTT_HOST) == 0 || strcmp(MQTT_HOST, MQTT_HOST_PLACEHOLDER) == 0) return false;
  if (strcmp(MQTT_USER, MQTT_USER_PLACEHOLDER) == 0 || strcmp(MQTT_PASSWORD, MQTT_PASSWORD_PLACEHOLDER) == 0) return false;
  return true;
}
