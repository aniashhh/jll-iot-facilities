/**
 * @file NetworkCredentials.h
 * @brief Credenciais do Wi-Fi e do broker MQTT. Os valores vêm do secrets.h (fora do Git, RNF12), lido só em
 *        NetworkCredentials.cpp; sem ele, o firmware compila com o modelo secrets.example.h e roda offline.
 */
#pragma once

#include <cstdint>

extern const char* const WIFI_SSID;
extern const char* const WIFI_PASSWORD;
extern const char* const MQTT_HOST;
extern const uint16_t    MQTT_PORT;
extern const char* const MQTT_USER;     // "" = broker sem autenticação
extern const char* const MQTT_PASSWORD;
extern const bool        MQTT_USE_TLS;  // RNF15: TLS na porta 8883; texto puro só no plano B local
extern const char* const MQTT_CA_CERT;  // CA do broker em PEM; nullptr = TLS sem validar o servidor

/** Indica se o SSID foi preenchido em secrets.h (o modelo vem com "SEU_WIFI_AQUI"). */
bool isWifiConfigured();

/**
 * Indica se o broker foi preenchido em secrets.h: host não vazio e diferente do exemplo, e usuário e senha diferentes
 * dos exemplos. Usuário e senha vazios são válidos (broker público de teste, sem autenticação).
 */
bool isMqttConfigured();
