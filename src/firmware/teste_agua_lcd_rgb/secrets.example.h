/**
 * @file secrets.example.h
 * @brief Modelo das credenciais de rede e do broker MQTT (RNF12: nenhuma credencial no código versionado).
 *
 * COMO USAR:
 *   1. Copie este arquivo para "secrets.h", na mesma pasta do teste_agua_lcd_rgb.ino.
 *   2. Preencha secrets.h com os valores reais da rede e do broker.
 *   3. secrets.h está no .gitignore e NUNCA deve ser commitado; só este modelo vai para o repositório.
 *
 * BROKER ADOTADO: EMQX Cloud, plano Serverless (o mesmo da Aula 5). Na página "Overview" do deployment:
 *   - copie o "Address" para SECRET_MQTT_HOST. O Serverless só aceita TLS (porta 8883), então mantenha
 *     SECRET_MQTT_USE_TLS em 1;
 *   - baixe o certificado da CA e cole em SECRET_MQTT_CA_CERT (veja o final do arquivo);
 *   - em Access Control, na autenticação por usuário e senha, crie um usuário só para este dispositivo (RN19)
 *     e preencha SECRET_MQTT_USER e SECRET_MQTT_PASSWORD.
 *   Enquanto o host, o usuário ou a senha forem os valores de exemplo abaixo, o firmware considera o broker
 *   não configurado: avisa no Serial, não tenta conectar e o restante do nó segue funcionando.
 *
 * Observações:
 *   - O ESP32 conecta apenas em redes de 2,4 GHz com senha simples (WPA2-Personal).
 *     Redes com login por usuário (WPA2-Enterprise) não funcionam com WiFi.begin(ssid, senha):
 *     nesse caso use o hotspot do celular em 2,4 GHz.
 *   - A arquitetura (seção 3.3.5) exige MQTT sobre TLS na porta 8883, sem texto puro (RNF15), e usuário e senha
 *     próprios por dispositivo (RN19).
 *   - Para um broker público de testes, sem autenticação, use SECRET_MQTT_HOST "test.mosquitto.org" e deixe
 *     SECRET_MQTT_USER e SECRET_MQTT_PASSWORD vazios (""). Qualquer pessoa pode ler essas mensagens.
 */
#pragma once

// Rede Wi-Fi
#define SECRET_WIFI_SSID      "SEU_WIFI_AQUI"
#define SECRET_WIFI_PASSWORD  "SUA_SENHA_WIFI_AQUI"

// Broker MQTT (EMQX Cloud Serverless): endereço do deployment e credenciais do dispositivo
#define SECRET_MQTT_HOST      "SEU_BROKER_AQUI"
#define SECRET_MQTT_PORT      8883
#define SECRET_MQTT_USER      "SEU_USUARIO_MQTT_AQUI"
#define SECRET_MQTT_PASSWORD  "SUA_SENHA_MQTT_AQUI"

// TLS (1 = criptografado, 0 = texto puro). Use 0 SOMENTE no plano B, com um Mosquitto local na porta 1883:
// texto puro descumpre o RNF15 e não deve ser usado em nenhum outro cenário.
#define SECRET_MQTT_USE_TLS   1

// Certificado da autoridade (CA) do broker, em PEM, para o ESP32 confirmar que está falando com o broker certo.
// Sem esta linha o firmware ainda criptografa a conexão, mas NÃO valida o servidor (vulnerável a um intermediário).
// No EMQX Cloud, baixe o certificado de CA na página Overview do deployment e cole aqui, em uma linha só, com \n
// no lugar de cada quebra de linha:
// #define SECRET_MQTT_CA_CERT   "-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----\n"
