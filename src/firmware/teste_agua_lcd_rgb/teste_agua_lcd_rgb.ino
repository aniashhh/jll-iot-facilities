/**
 * @file teste_agua_lcd_rgb.ino
 * @brief Firmware Físico Oficial (Sprints 2 e 3) — Plataforma IoT para Gestão de Facilities (JLL x Inteli - Grupo 05)
 *
 * Microcontrolador alvo: ESP32-WROOM-32U (T26-G5, 38 pinos) montado na protoboard única de bancada.
 *
 * ============================================================================================================
 * COMPORTAMENTO DE NAVEGAÇÃO ESTÁTICA POR BOTÃO (GPIO 32):
 * ============================================================================================================
 *   1. No Setup (Inicialização e Autodiagnóstico):
 *      - Boot normal: cada etapa de verificação de hardware fica BOOT_STEP_AUTO_ADVANCE_MS (2 s) no LCD 16x2 e
 *        avança sozinha; um clique no GPIO 32 adianta. Depois de uma queda de energia o nó volta a operar sozinho.
 *      - Modo diagnóstico: segurar o botão ao ligar e soltar antes de 5 s. Cada etapa espera o clique do técnico
 *        (no máximo BOOT_STEP_DIAGNOSTIC_MAX_MS, 60 s), para leitura calma e gravação das evidências.
 *
 *   2. No Loop Principal (5 Modos Estáticos e Únicos):
 *      - As telas NÃO alternam sozinhas por tempo. Cada modo é único e estático no visor, trocando
 *        EXCLUSIVAMENTE quando o técnico aperta o botão no GPIO 32:
 *        * Modo 0 (MODE_WIFI)  : Status do Wi-Fi + RSSI (dBm) + Estado do Broker MQTT + Tempo da última publicação
 *        * Modo 1 (MODE_WATER) : Status da Água + Vazão Instantânea (L/min) + Volume Acumulado (L)
 *        * Modo 2 (MODE_ENERGY): Fusão SCT-013 (A) + LM358_V3 (V) -> Status + Consumo (Wh) + V + A + W
 *        * Modo 3 (MODE_SD)    : Status do Cartão MicroSD SPI (ou Buffer RAM + Diagnóstico de Pinos)
 *        * Modo 4 (MODE_ENV)   : Ambiente (BME280: Temperatura em C e Umidade em %) + Vibração (HW-072 no GPIO 27)
 *      - Toque longo (segurar de 3 s a 5 s e soltar): liga ou desliga a luz de fundo do LCD, sem trocar a tela.
 *
 * ============================================================================================================
 * TELEMETRIA MQTT (Sprint 3 — RF005, RF006, RN04, RN11):
 * ============================================================================================================
 *   - Depois do Wi-Fi, conecta ao broker MQTT numa tarefa separada (núcleo 0), com espera crescente entre tentativas:
 *     o handshake TLS leva segundos e não trava o loop, o botão nem o LCD.
 *   - Conexão ao broker sobre TLS (porta 8883) com usuário e senha, conforme a arquitetura da seção 3.3.5 (RNF15).
 *     Broker adotado no protótipo de bancada: EMQX Cloud (plano Serverless), que só aceita conexões TLS.
 *   - A cada intervalo de publicação (padrão MQTT_PUBLISH_INTERVAL_MS, ajustável por comando) publica uma mensagem JSON por leitura em
 *     jll/<propriedade>/<device_id>/<grandeza> (ex.: jll/prop-01/ESP32-T26-G05/vazao), com device_id, sensor_id,
 *     grandeza, valor, unidade, data/hora (UTC via NTP), qualidade, origem e reenviada.
 *   - Status do nó em jll/<propriedade>/<device_id>/status ("online" / "offline" via Last Will), com retain.
 *   - QoS: a PubSubClient só publica em QoS 0 (não confirma a entrega); a arquitetura alvo prevê QoS 1 (ver comentário
 *     em publishReadingsIfDue). Para leituras repetidas a cada 5 s, QoS 0 é suficiente e o SD guarda a cópia local a
 *     1 Hz (RN26). O Last Will usa QoS 1 com retain e a assinatura do tópico de comandos usa QoS 1.
 *   - Sem Wi-Fi ou sem broker, leitura, LCD, LED e SD seguem funcionando normalmente.
 *   - Watchdog de tarefas (RNF06): se o loop ficar WATCHDOG_TIMEOUT_S (30 s) sem voltar, o ESP32 reinicia sozinho.
 *   - Credenciais em secrets.h (fora do Git); modelo versionado em secrets.example.h (RNF12). Sem secrets.h o
 *     firmware compila com o modelo e recusa os valores de exemplo: roda offline, só com LCD, LED e SD.
 *
 * ============================================================================================================
 * LED DE CONECTIVIDADE (GPIO 26) E BOTÃO COM DEBOUNCE RC (Sprint 3 — RF041, RNF02, RNF03):
 * ============================================================================================================
 *   - LED vermelho no GPIO 26: apagado = sem Wi-Fi | piscando (2 Hz) = Wi-Fi sem broker | aceso = MQTT conectado.
 *   - O pisca usa um Ticker (timer do ESP32) porque o loop fica cerca de 1 s preso na janela de energia.
 *   - O LED RGB continua mostrando só a severidade das medições (RF038 / RN23).
 *   - Botão com pull-up externo de 10 kΩ (R10) e capacitor de 2,2 µF (C2): τ = 22 ms. O filtro por software
 *     caiu de 260 ms para 50 ms, para cada toque trocar uma tela sem perder toques rápidos.
 *
 * ============================================================================================================
 * COMANDOS REMOTOS (Sprint 3 — RF030, RF031, RN16):
 * ============================================================================================================
 *   - O nó assina jll/<propriedade>/<device_id>/cmd (QoS 1, sem retain) a cada nova conexão ao broker.
 *   - Comandos aceitos (JSON plano; qualquer outro formato é rejeitado e registrado no Serial, sem alterar o estado):
 *       {"comando":"intervalo_publicacao","valor":10}              valor inteiro de 1 a 60 (segundos)  [RF030]
 *       {"comando":"ciencia_alerta","user_id":"hank.almeida"}      só vale com alerta ativo            [RF031 / RN16]
 *   - A ciência NÃO apaga o alerta: o LCD e o LED continuam indicando a condição. Ela mostra "CIENCIA ALERTA" no LCD
 *     por alguns segundos, acende o LED RGB em branco por um ciclo e deixa um "*" ao lado do status até o alerta
 *     terminar (3 ciclos normais seguidos, como a RN15).
 *   - O callback é curto e sem delay(): só valida e atualiza o estado; o restante roda no loop principal.
 */

#if __has_include("secrets.h")
#include "secrets.h"
#else
#warning "secrets.h nao encontrado: compilando com secrets.example.h (Wi-Fi e MQTT desligados ate criar o secrets.h)."
#include "secrets.example.h"
#endif

#include <Arduino.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <PubSubClient.h>
#include <Ticker.h>
#include <time.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <Adafruit_BME280.h>
#include <Adafruit_BMP280.h>
#include <SPI.h>
#include <SD.h>
#include <math.h>
#include <stdarg.h>
#include <stdio.h>
#include <atomic>
#include <esp_task_wdt.h>
#include <hal/gpio_ll.h> // gpio_ll_get_level(): lê o pino sem sair da IRAM (ISR do botão)
#include "OfflineTelemetryQueue.h"

// ============================================================================
// 1. CONFIGURAÇÕES DE REDE WI-FI E IDENTIFICAÇÃO DO DISPOSITIVO (RN01 / RN22)
// ============================================================================
const char* const WIFI_SSID         = SECRET_WIFI_SSID;     // Definido em secrets.h (RNF12)
const char* const WIFI_PASSWORD     = SECRET_WIFI_PASSWORD; // Definido em secrets.h (RNF12)
const char* const DEVICE_ID         = "ESP32-T26-G05";
const char* const DATA_ORIGIN_LABEL = "bancada_fisica"; // RN22 / RNF27: identifica dados reais de bancada (CSV e Serial)

// Broker MQTT (RF006): endereço e credenciais vêm de secrets.h
const char* const MQTT_HOST         = SECRET_MQTT_HOST;
const uint16_t    MQTT_PORT         = SECRET_MQTT_PORT;
const char* const MQTT_USER         = SECRET_MQTT_USER;     // "" = broker sem autenticação
const char* const MQTT_PASSWORD     = SECRET_MQTT_PASSWORD;
constexpr bool    MQTT_USE_TLS      = (SECRET_MQTT_USE_TLS != 0); // RNF15: TLS na porta 8883; texto puro só no plano B local
const char* const MQTT_TOPIC_ROOT   = "jll";                // Tópicos: jll/<propriedade>/<device_id>/<grandeza> (seção 3.3.5)
const char* const MQTT_PROPERTY_ID  = "prop-01";            // Propriedade (edifício) onde o nó está instalado

// Preserva o histórico /dados_sensores.csv entre reinícios do ESP32 (RF040 / RN26 — Card #223).
constexpr bool RESET_CSV_ON_BOOT = false;

// ============================================================================
// 2. MAPEAMENTO DE PINOS NA PROTOBOARD FÍSICA (ESP32-WROOM-32U 38 PINOS)
// ============================================================================
// Entradas de Sensores (ADC1 para sensores analógicos, 100% compatível com Wi-Fi ativo)
constexpr uint8_t PIN_YFS201_PULSE  = 25; // Coluna 11 Inf — Pulso Digital Água (com divisor 5V -> 3.3V)
constexpr uint8_t PIN_VIBRATION_DO  = 27; // Coluna 9 Inf (c9): saída digital DO do sensor de vibração HW-072 (3,3 V)
constexpr uint8_t PIN_SCT_CURRENT   = 34; // Coluna 15 Inf — Corrente AC SCT-013 (ADC1_CH6)
constexpr uint8_t PIN_ZMPT_VOLTAGE  = 35; // Coluna 14 Inf — Tensão AC AC_Voltage_LM358_V3 (ADC1_CH7)

// Entrada Digital de Interação Humana (Botão de Modos do LCD)
constexpr uint8_t PIN_BTN_MODE      = 32; // Coluna 13 Inf — Pushbutton com pull-up externo R10 (10 kΩ) + C2 (2,2 µF)

// Barramento I²C — Display LCD 16x2
constexpr uint8_t PIN_I2C_SDA       = 21; // Coluna 14 Sup — Dados I²C (Fio Vermelho do LCD)
constexpr uint8_t PIN_I2C_SCL       = 22; // Coluna 17 Sup — Clock I²C (Fio Cinza/Branco do LCD)

// Saídas PWM — LED RGB Cátodo Comum (Perna maior no -GND)
constexpr uint8_t PIN_RGB_RED       = 4;  // Coluna 7 Sup  — Canal Vermelho (R) via resistor 220 Ω
constexpr uint8_t PIN_RGB_GREEN     = 16; // Coluna 8 Sup  — Canal Verde (G) via resistor 220 Ω
constexpr uint8_t PIN_RGB_BLUE      = 17; // Coluna 9 Sup  — Canal Azul (B) via resistor 220 Ω

// Saída Digital — LED de Conectividade (vermelho 5 mm, LED2)
constexpr uint8_t PIN_LED_CONN      = 26; // Coluna 10 Inf — jumper até e37 | R11 220 Ω (c37↔d34) | LED2 b34(+) / b32(−)

// Barramento SPI (VSPI Nativo) — Módulo Cartão MicroSD
constexpr uint8_t PIN_SD_CS         = 5;  // Coluna 10 Sup — Chip Select (CS)
constexpr uint8_t PIN_SD_CLK        = 18; // Coluna 11 Sup — Serial Clock (SCK)
constexpr uint8_t PIN_SD_MISO       = 19; // Coluna 12 Sup — Master In Slave Out (MISO)
constexpr uint8_t PIN_SD_MOSI       = 23; // Coluna 18 Sup — Master Out Slave In (MOSI)

// ============================================================================
// 3. CONSTANTES FÍSICAS, CALIBRAÇÃO E DETECÇÃO DE FALHAS (RN03, RN08..RN12)
// ============================================================================
constexpr uint32_t SAMPLE_WINDOW_US       = 1000000; // Janela de amostragem de 1 segundo (1.000.000 us)
constexpr uint32_t SAMPLE_PERIOD_US       = 1000;    // Período de 1000 us = 1000 amostras/s
constexpr double   SCT_AMPS_PER_VOLT      = 30.0;    // SCT-013-030: 30 A equivalem a 1 V RMS (1000 mV)
constexpr float    ZMPT_VOLTS_PER_MV_RMS  = 0.44f;   // Ganho ZMPT101B: ~500 mV RMS na saída = 220 V AC na entrada
constexpr double   ZMPT_MIN_ACTIVE_MV_RMS = 15.0;    // Acima de 15 mV RMS indica alta tensão AC ativa no borne L/N

// Limiares de Diagnóstico Elétrico dos Pinos Analógicos (Detecção de Curto e Fio Solto)
constexpr float    ADC_BIAS_MIDSCALE_VOLTS = 1.65f;  // Polarização DC nominal das malhas de 1,65 V (metade de 3,3 V)
constexpr double   SCT_SHORT_GND_MAX_MV   = 300.0;   // < 0.30V no GPIO 34: Curto com GND ou Fio P34 Solto
constexpr double   SCT_SHORT_VCC_MIN_MV   = 3000.0;  // > 3.00V no GPIO 34: Curto com +3.3V (Fio GND do R5 solto)
constexpr double   SCT_BIAS_MIN_OK_MV     = 1200.0;  // Limite inferior aceitável para o divisor de 1.65V
constexpr double   SCT_BIAS_MAX_OK_MV     = 2100.0;  // Limite superior aceitável para o divisor de 1.65V

constexpr double   ZMPT_SHORT_VCC_MIN_MV  = 3050.0;  // > 3.05V no GPIO 35: Curto com +3.3V na saída do LM358

// Limiares de Corrente Elétrica (ABNT NBR 5410 — Circuito de 20 A)
constexpr float CURRENT_STOPPED_MAX_A     = 0.050f;  // <= 0.050 A (50 mA): PARADO
constexpr float CURRENT_NORMAL_MAX_A      = 16.000f; // 0.051 a 16.000 A: NORMAL | > 16.000 A: ALERTA_SOBRECARGA

// Limiares de Vazão Hídrica YF-S201 (450 pulsos por litro)
constexpr float    PULSES_PER_LITER       = 450.0f;
constexpr float    FLOW_STOPPED_MAX_LMIN  = 0.2f;    // < 0.2 L/min: PARADO
constexpr float    FLOW_SLOW_MAX_LMIN     = 3.0f;    // 0.2 a 2.9 L/min: LENTO (alerta de vazamento/gotejamento)
constexpr float    FLOW_NORMAL_MAX_LMIN   = 18.0f;   // 3.0 a 18.0 L/min: NORMAL | > 18.0 L/min: LIMITE_EXCEDIDO
constexpr uint32_t WATER_NOISE_MAX_PULSES = 600;     // > 600 pulsos/s (> 80 L/min): Ruído elétrico / Fio solto

// Limiares de Qualidade de Sinal Wi-Fi (IEEE 802.11 RSSI em dBm)
constexpr int32_t WIFI_RSSI_STABLE_MIN_DBM = -67;    // >= -67 dBm: Estavel
constexpr int32_t WIFI_RSSI_WEAK_MIN_DBM   = -85;    // -68 a -85 dBm: Instavel | < -85 dBm: Critico

// Configuração PWM do LED RGB Cátodo Comum (RF038 / RN23 / RNF02)
constexpr bool    RGB_COMMON_ANODE        = false;
constexpr uint8_t PWM_MAX_DUTY            = 255;
constexpr uint8_t PWM_OFF_DUTY            = 0;
constexpr uint8_t RED_PWM_FOR_FAULT       = 180;
constexpr uint8_t GREEN_PWM_FOR_YELLOW    = 50;
constexpr uint8_t GREEN_PWM_FOR_ORANGE    = 14;

// Geometria, endereçamento I²C do Display LCD 16x2 e contagem de telas (RF039 / RNF03)
constexpr uint8_t  LCD_I2C_PRIMARY_ADDR    = 0x27;
constexpr uint8_t  LCD_I2C_FALLBACK_ADDR   = 0x3F;
constexpr uint16_t I2C_BUS_TIMEOUT_MS      = 50;   // Timeout do barramento I2C para evitar travamento do loop (RNF06)
constexpr uint8_t  LCD_COLUMN_COUNT        = 16;
constexpr uint8_t  LCD_ROW_COUNT           = 2;
constexpr uint8_t  DISPLAY_MODE_COUNT      = 5;

// Parâmetros do sensor de temperatura e umidade BME280 no barramento I²C (RF001 / RN03 / RN12)
constexpr uint8_t  BME280_I2C_PRIMARY_ADDR  = 0x76;
constexpr uint8_t  BME280_I2C_FALLBACK_ADDR = 0x77;
constexpr float    BME280_TEMP_MIN_C        = -40.0f;
constexpr float    BME280_TEMP_MAX_C        = 85.0f;
constexpr float    BME280_HUM_MIN_PCT       = 0.0f;
constexpr float    BME280_HUM_MAX_PCT       = 100.0f;

// Parâmetros do sensor digital de vibração HW-072 no GPIO 27 (RF001 / RF003 / RN12)
constexpr uint8_t  VIBRATION_ACTIVE_LEVEL     = HIGH; // Nível lógico ativo na saída DO do módulo HW-072
constexpr uint32_t VIBRATION_NOISE_MAX_PULSES = 2000; // Acima disso indica ruído elétrico ou fio solto no GPIO 27
constexpr float    VIBRATION_LOW_MIN_HZ       = 1.0f; // 1 a 4 pulsos/s: vibração leve detectada
constexpr float    VIBRATION_HIGH_MIN_HZ      = 5.0f; // >= 5 pulsos/s: vibração alta detectada

// Parâmetros de hardware da UART Serial, conversor ADC e espera fina de amostragem (RNF13)
constexpr unsigned long SERIAL_BAUD_RATE          = 115200UL;
constexpr uint8_t       ADC_RESOLUTION_BITS       = 12;
constexpr int32_t       SAMPLE_SPIN_THRESHOLD_US  = 80;
constexpr int32_t       SAMPLE_SPIN_GUARD_US      = 40;

// Fatores de conversão de grandezas físicas no Sistema Internacional (RN03)
constexpr float         MILLIVOLTS_PER_VOLT       = 1000.0f;
constexpr float         MILLIS_PER_SECOND         = 1000.0f;
constexpr unsigned long MILLIS_PER_SECOND_UL      = 1000UL;
constexpr float         WATTS_PER_KILOWATT        = 1000.0f;
constexpr float         SECONDS_PER_MINUTE        = 60.0f;
constexpr float         SECONDS_PER_HOUR          = 3600.0f;
constexpr float         BYTES_PER_KILOBYTE        = 1024.0f;

// Temporização do botão de modo (GPIO 32) e da espera durante o boot
// O debounce principal do botão é o filtro RC (R10 10 kΩ × C2 2,2 µF, τ = 22 ms; volta a HIGH ~30 ms após soltar).
// O filtro por software caiu de 260 ms para 50 ms e fica só como proteção contra bordas falsas na subida lenta do RC.
constexpr unsigned long BUTTON_ISR_DEBOUNCE_MS      = 50;   // Intervalo mínimo entre dois acionamentos aceitos na ISR
constexpr unsigned long BUTTON_STUCK_LOW_TIMEOUT_MS = 5000; // Botão em LOW por mais tempo que isso indica curto com GND
constexpr unsigned long BUTTON_LONG_PRESS_MS        = 3000; // Segurar ao menos isso (e soltar antes de 5 s) liga/desliga a luz do LCD
constexpr unsigned long BUTTON_POLL_INTERVAL_MS     = 20;   // Passo de leitura do botão nas esperas do boot
constexpr unsigned long BUTTON_DEBOUNCE_MS          = 40;   // Confirmação do clique (debounce simples)
constexpr unsigned long BUTTON_ARM_SETTLE_MS        = 80;   // Pausa antes de armar a espera do próximo clique
constexpr unsigned long BUTTON_RELEASE_SETTLE_MS    = 120;  // Pausa após soltar o botão
constexpr unsigned long SERIAL_START_DELAY_MS       = 400;  // Tempo para o Monitor Serial abrir após Serial.begin()

// Boot sem clique (RF042): no boot normal cada tela avança sozinha; segurando o botão ao ligar, entra no modo diagnóstico
constexpr unsigned long BOOT_STEP_AUTO_ADVANCE_MS   = 2000;  // Tempo de cada tela no boot normal (o clique adianta)
constexpr unsigned long BOOT_STEP_DIAGNOSTIC_MAX_MS = 60000; // Limite de cada tela no modo diagnóstico: o boot nunca trava

// Watchdog de tarefas (RNF06): reinicia o ESP32 se o loop travar. Folgado de propósito: um reinício por engano zera os
// totais de água e energia guardados na RAM, e uma publicação com rede ruim pode levar alguns segundos.
constexpr uint32_t WATCHDOG_TIMEOUT_S = 30;

// LED de conectividade (GPIO 26)
constexpr uint32_t CONN_LED_BLINK_HALF_PERIOD_MS = 250; // Meio período do pisca (2 Hz) no estado "Wi-Fi sem broker"

// Wi-Fi: espera no boot e reconexão automática no loop (RF004)
constexpr unsigned long WIFI_CONNECT_TIMEOUT_MS    = 4000;  // Tempo máximo de espera pela conexão no boot
constexpr unsigned long WIFI_CONNECT_POLL_MS       = 200;   // Passo de verificação da conexão no boot
constexpr unsigned long WIFI_RECONNECT_INTERVAL_MS = 15000; // Intervalo entre tentativas de reconexão no loop

// Relógio de calendário via NTP (RF002 / RN02): data e hora em UTC nas mensagens MQTT
const char* const NTP_PRIMARY_SERVER   = "pool.ntp.org";
const char* const NTP_SECONDARY_SERVER = "time.google.com";
constexpr time_t  NTP_VALID_EPOCH_MIN  = 1704067200; // 01/01/2024: antes disso o relógio ainda não foi sincronizado

// MQTT: publicação e reconexão não bloqueante (RF006 / RN11 / RNF04)
constexpr unsigned long MQTT_PUBLISH_INTERVAL_MS     = 5000;  // Publicação padrão a cada 5 s (RN11 / RNF09)
constexpr unsigned long MQTT_RETRY_INITIAL_MS        = 5000;  // Primeira espera após uma falha de conexão
constexpr unsigned long MQTT_RETRY_MAX_MS            = 60000; // Espera máxima entre tentativas (dobra a cada falha)
constexpr uint16_t      MQTT_SOCKET_TIMEOUT_S        = 2;     // Limite de espera pela resposta do broker
constexpr unsigned long MQTT_TLS_HANDSHAKE_TIMEOUT_S = 8;     // Limite do handshake TLS (o ESP32 leva alguns segundos)
constexpr uint32_t      MQTT_TLS_IO_TIMEOUT_MS       = 5000;  // Abrir o TCP e cada envio TLS; o padrão do core (30 s) pararia o loop até o watchdog
constexpr uint16_t      MQTT_KEEPALIVE_S             = 15;    // Keepalive da sessão MQTT
constexpr uint16_t      MQTT_PACKET_BUFFER_SIZE      = 512;   // O padrão da PubSubClient (256 B) é pequeno para o JSON
constexpr size_t        MQTT_TOPIC_BUFFER_SIZE       = 96;
constexpr size_t        MQTT_PAYLOAD_BUFFER_SIZE     = 384;
constexpr uint8_t       MQTT_LWT_QOS                 = 1;     // QoS 1 no Last Will conforme OASIS MQTT 3.1.1 (RN11)
constexpr bool          MQTT_RETAIN_STATUS           = true;  // Mensagem retida no tópico de status (RF043)
const char* const       MQTT_STATUS_ONLINE_PAYLOAD   = "online";
const char* const       MQTT_STATUS_OFFLINE_PAYLOAD  = "offline";
constexpr bool          MQTT_LOG_PAYLOADS_TO_SERIAL  = true;  // Imprime cada mensagem publicada (evidência da 3.4.3)

constexpr size_t        MQTT_CLIENT_ID_BUFFER_SIZE   = 40;    // "ESP32-T26-G05-" + 6 dígitos hexadecimais do MAC + terminador
constexpr unsigned long MQTT_RETRY_BACKOFF_FACTOR    = 2;     // A espera entre tentativas dobra a cada falha (backoff exponencial)
constexpr uint32_t      MQTT_CONNECT_TASK_STACK_BYTES = 8192; // Pilha da tarefa de conexão (TLS); o relatório [MEMORIA] mostra a sobra
constexpr UBaseType_t   MQTT_CONNECT_TASK_PRIORITY    = 1;    // Mesma prioridade do loop do Arduino
constexpr BaseType_t    MQTT_CONNECT_TASK_CORE        = 0;    // Núcleo 0, o do Wi-Fi; o loop do Arduino roda no núcleo 1
constexpr size_t        MAC_ADDRESS_LENGTH           = 6;     // Bytes de um endereço MAC IEEE 802
constexpr size_t        MAC_NIC_FIRST_BYTE           = 3;     // Os 3 últimos bytes do MAC identificam a placa (parte NIC)

// Mensagens JSON: buffers de formatação e casas decimais publicadas por grandeza (RN03 / RN04)
constexpr size_t  JSON_VALUE_TEXT_BUFFER_SIZE     = 24;  // Valor numérico formatado ou "null"
constexpr size_t  JSON_TIMESTAMP_TEXT_BUFFER_SIZE = 32;  // Timestamp entre aspas ou "null"
constexpr size_t  UTC_TIMESTAMP_BUFFER_SIZE       = 24;  // "AAAA-MM-DDTHH:MM:SSZ" (20 caracteres) + terminador
constexpr uint8_t JSON_DECIMALS_FLOW_LMIN         = 2;   // Vazão (L/min)
constexpr uint8_t JSON_DECIMALS_VOLUME_L          = 3;   // Volume acumulado (L)
constexpr uint8_t JSON_DECIMALS_CURRENT_A         = 3;   // Corrente eficaz (A)
constexpr uint8_t JSON_DECIMALS_VOLTAGE_V         = 1;   // Tensão eficaz (V)
constexpr uint8_t JSON_DECIMALS_POWER_VA          = 1;   // Potência aparente (VA)
constexpr uint8_t JSON_DECIMALS_ENERGY_KWH        = 6;   // Consumo acumulado (kWh)
constexpr uint8_t JSON_DECIMALS_RSSI_DBM          = 0;   // RSSI (dBm), inteiro
constexpr uint8_t JSON_DECIMALS_TEMP_C            = 1;   // Temperatura ambiente (°C)
constexpr uint8_t JSON_DECIMALS_HUMIDITY_PCT      = 1;   // Umidade relativa (%)
constexpr uint8_t JSON_DECIMALS_VIBRATION_HZ      = 1;   // Taxa de disparos de vibração (pulsos/s)

// Comandos remotos recebidos por MQTT (RF030 / RF031 / RN16): formato, limites e comportamento da ciência
const char* const MQTT_COMMAND_TOPIC_SUFFIX      = "cmd";                  // Tópico: jll/<propriedade>/<device_id>/cmd (seção 3.3.5)
constexpr uint8_t MQTT_COMMAND_QOS               = 1;                      // QoS 1 na assinatura: o broker reentrega até o nó confirmar (PUBACK)
const char* const COMMAND_SET_PUBLISH_INTERVAL   = "intervalo_publicacao"; // {"comando":"intervalo_publicacao","valor":10}
const char* const COMMAND_ACKNOWLEDGE_ALERT      = "ciencia_alerta";       // {"comando":"ciencia_alerta","user_id":"hank.almeida"}
constexpr size_t  COMMAND_PAYLOAD_MAX_LENGTH     = 160;  // Acima disso a mensagem é rejeitada sem ser lida
constexpr size_t  COMMAND_KEY_MAX_LENGTH         = 15;   // Maior nome de campo aceito
constexpr size_t  COMMAND_NAME_MAX_LENGTH        = 23;   // Maior nome de comando guardado (os válidos têm até 20)
constexpr size_t  COMMAND_USER_ID_MAX_LENGTH     = 32;   // Maior user_id aceito
constexpr size_t  COMMAND_INTEGER_MAX_DIGITS     = 9;    // Mais dígitos que isso satura o valor (sempre fora da faixa)
constexpr long    DECIMAL_BASE                   = 10;   // Base da conversão do texto do inteiro JSON
constexpr long    COMMAND_INTEGER_SATURATION     = 999999999L;
constexpr long    PUBLISH_INTERVAL_MIN_S         = 1;    // RF030 / RNF09: publicação configurável de 1 a 60 s
constexpr long    PUBLISH_INTERVAL_MAX_S         = 60;
constexpr uint8_t ALERT_CLEAR_CYCLES             = 3;    // Ciclos normais seguidos que encerram a ciência (RN15)
constexpr unsigned long ACK_OVERLAY_DURATION_MS  = 3000; // Tempo da mensagem "CIENCIA ALERTA" no LCD
constexpr size_t  COMMAND_LOG_PREVIEW_LENGTH     = 80;   // Quanto do payload rejeitado aparece no Serial
constexpr size_t  ACK_TIMESTAMP_BUFFER_SIZE      = 32;

// Validação elétrica e fusão dos sensores de energia
constexpr uint32_t MIN_SAMPLES_PER_WINDOW               = 100;   // Abaixo disso a janela de 1 s é considerada inválida
constexpr uint32_t ADC_CLIP_LOW_MV                      = 50;    // Mínimo <= 50 mV: onda cortada no limite inferior
constexpr uint32_t ADC_CLIP_HIGH_MV                     = 3250;  // Máximo >= 3250 mV: onda cortada no limite superior
constexpr float    MAINS_MIN_PLAUSIBLE_VOLTS            = 80.0f; // Tensão medida abaixo disso não é considerada confiável
constexpr float    ACTIVE_POWER_IN_USE_MIN_W            = 5.0f;  // Acima disso a energia é considerada em uso (LED verde)

// Cartão MicroSD
constexpr uint32_t SD_RETRY_INTERVAL_S  = 10;      // Intervalo entre tentativas de remontar o cartão
constexpr uint32_t SD_SPI_FREQUENCY_HZ  = 4000000; // Frequência do barramento SPI do cartão (4 MHz)

// Buffers fixos de formatação (evitam alocação no heap a cada volta do loop)
constexpr size_t LCD_LINE_BUFFER_SIZE    = 17;  // 16 colunas do LCD + terminador
constexpr unsigned long LCD_ELAPSED_SECONDS_MAX = 999; // Tempo desde a última publicação cabe em 3 dígitos na tela Wi-Fi
constexpr size_t WATER_LABEL_BUFFER_SIZE = 12;  // Rótulo da tela de água ("%-11s" da linha 0, até "LIMITE_EXC*") + terminador
constexpr size_t SERIAL_LINE_BUFFER_SIZE = 256; // Maior linha de telemetria impressa no Monitor Serial
constexpr size_t CSV_ROW_BUFFER_SIZE     = 320; // Maior linha gravada no CSV
constexpr size_t CSV_FIELD_BUFFER_SIZE   = 16;  // Um campo numérico opcional do CSV (valor formatado ou vazio)

// Relatório periódico de memória no Monitor Serial
constexpr uint32_t MEMORY_REPORT_INTERVAL_S = 30;

// Arquivo e Cabeçalho CSV no Cartão MicroSD (RN03 / RN21 / RN22)
const char* const SD_CSV_FILE = "/dados_sensores.csv";
const char* const CSV_HEADER  = "amostra,device_id,origem,uptime_s,vazao_l_min,volume_acumulado_l,estado_agua,offset_sct_v,corrente_rms_a,tensao_ac_v,potencia_ativa_w,consumo_acumulado_wh,estado_energia,wifi_status,wifi_rssi_dbm,temperatura_c,umidade_pct,vibracao_pulsos_s,estado_vibracao";

LiquidCrystal_I2C lcd(LCD_I2C_PRIMARY_ADDR, LCD_COLUMN_COUNT, LCD_ROW_COUNT);
uint8_t activeLcdAddr = LCD_I2C_PRIMARY_ADDR;

Adafruit_BME280 bme280;
Adafruit_BMP280 bmp280;
uint8_t activeBmeAddr = BME280_I2C_PRIMARY_ADDR;

enum EnvSensorModel : uint8_t {
  ENV_SENSOR_NONE   = 0,
  ENV_SENSOR_BMP280 = 1, // Chip ID 0x58: mede temperatura (sem umidade)
  ENV_SENSOR_BME280 = 2  // Chip ID 0x60: mede temperatura e umidade
};
EnvSensorModel activeEnvSensorModel = ENV_SENSOR_NONE;

// ============================================================================
// 4. ESTRUTURAS E VARIÁVEIS DE ESTADO E DIAGNÓSTICO DO SISTEMA
// ============================================================================
enum DisplayMode : uint8_t {
  MODE_WIFI   = 0, // Tela 0 (Estática): Status do Wi-Fi e RSSI (dBm)
  MODE_WATER  = 1, // Tela 1 (Estática): Status da Água + Vazão (L/m) + Consumo Acumulado (L)
  MODE_ENERGY = 2, // Tela 2 (Estática): Fusão SCT-013 + LM358_V3 -> Status + Consumo (Wh) + V, A, W
  MODE_SD     = 3, // Tela 3 (Estática): Status do Cartão SD ou Buffer RAM + Pinos SPI
  MODE_ENV    = 4  // Tela 4 (Estática): Ambiente (BME280: Temp/Umid) + Vibração (HW-072 P27)
};

enum SensorFaultCode : uint8_t {
  FAULT_NONE            = 0,
  FAULT_SCT_SHORT_GND   = 1, // GPIO 34 < 0.30V (Fio solto ou curto para GND)
  FAULT_SCT_SHORT_VCC   = 2, // GPIO 34 > 3.00V (Curto para 3.3V / resistor GND solto)
  FAULT_SCT_BAD_BIAS    = 3, // GPIO 34 fora da janela 1.20V..2.10V (Divisor 10k incorreto)
  FAULT_SCT_CLIPPED     = 4, // Onda cortando nos limites 0V/3.3V
  FAULT_ZMPT_SHORT_VCC  = 5, // GPIO 35 > 3.05V (Curto para 3.3V no pino OUT do LM358)
  FAULT_ZMPT_DISCONN    = 6  // GPIO 35 sem resposta coerente do operacional LM358
};

struct EnergyWindowMeasurement {
  uint32_t sampleCount      = 0;
  uint32_t missedSamples    = 0;
  uint32_t maxGapUs         = 0;
  uint32_t firstSampleUs    = 0;
  uint32_t lastSampleUs     = 0;

  // Canal 1: Sensor de Corrente SCT-013 (GPIO 34)
  uint32_t sctMinMv         = UINT32_MAX;
  uint32_t sctMaxMv         = 0;
  double   sctMeanMv        = 0.0;
  double   sctM2            = 0.0;
  double   sctRmsMv         = 0.0;

  // Canal 2: Sensor de Tensão AC_Voltage_LM358_V3 / ZMPT101B (GPIO 35)
  uint32_t zmptMinMv        = UINT32_MAX;
  uint32_t zmptMaxMv        = 0;
  double   zmptMeanMv       = 0.0;
  double   zmptM2           = 0.0;
  double   zmptRmsMv        = 0.0;
};

// Tipos da telemetria MQTT. Ficam aqui, antes da primeira função, porque o Arduino IDE gera os protótipos
// automáticos nesse ponto e eles precisam enxergar estes tipos.

/** Qualidade de cada leitura publicada (RF003 / RN10 / RN12). */
enum ReadingQuality : uint8_t {
  QUALITY_VALID       = 0, // Dentro da faixa e obtida com o sensor íntegro
  QUALITY_INVALID     = 1, // Obtida, mas com falha elétrica ou ruído detectado no sensor
  QUALITY_UNAVAILABLE = 2  // Não obtida (ex.: sensor de tensão sem rede AC aplicada)
};

/** Uma leitura de sensor pronta para virar mensagem JSON. */
struct SensorReading {
  const char*    sensorId;  // Referência do sensor na lista de materiais (S1 a S5, U1)
  const char*    quantity;  // Grandeza medida (RN04) e último nível do tópico MQTT
  const char*    unit;      // Unidade padronizada (RN03)
  float          value;     // Publicado só quando a qualidade é válida; caso contrário vai como null (RN12)
  uint8_t        decimals;  // Casas decimais no JSON
  ReadingQuality quality;
};

constexpr size_t   MAX_PUBLISHED_READINGS         = 10;
constexpr size_t   OFFLINE_MQTT_QUEUE_CAPACITY    = 60;   // 6 ciclos completos de 10 grandezas em RAM (RF024 / RNF06)
constexpr size_t   OFFLINE_MQTT_DRAIN_PER_CYCLE   = 5;    // Reenvio por ciclo: 5 + 10 novas = rajada máx. 15 msgs (bridge: 30/s)
constexpr size_t   SD_CSV_COUNT_BLOCK_BYTES       = 64;   // Leitura em bloco ao contar linhas do CSV existente no boot
constexpr uint32_t SD_CSV_COUNT_MAX_MS            = 1500; // Teto de tempo da contagem: não bloqueia o setup() nem o watchdog
constexpr size_t   OFFLINE_CSV_QUEUE_CAPACITY     = 16;   // Linhas CSV retidas em RAM quando o MicroSD está ausente

// Tipos dos comandos remotos (RF030 / RF031). Ficam aqui pelo mesmo motivo dos tipos da telemetria.

/** Resultado da leitura, validação e execução de um comando recebido por MQTT. */
enum CommandResult : uint8_t {
  CMD_ACCEPTED = 0,                  // Comando válido e executado
  CMD_ERR_EMPTY_PAYLOAD,             // Mensagem vazia ou só com espaços
  CMD_ERR_PAYLOAD_TOO_LARGE,         // Maior que COMMAND_PAYLOAD_MAX_LENGTH
  CMD_ERR_MALFORMED_JSON,            // JSON quebrado ou fora do formato aceito (objeto plano, sem escapes)
  CMD_ERR_DUPLICATE_FIELD,           // Mesmo campo repetido
  CMD_ERR_UNEXPECTED_FIELD,          // Campo que o comando não prevê
  CMD_ERR_MISSING_FIELD,             // Campo obrigatório ausente
  CMD_ERR_WRONG_FIELD_TYPE,          // Campo com tipo errado (texto onde se espera número ou o contrário)
  CMD_ERR_UNKNOWN_COMMAND,           // Nome de comando que o firmware não conhece
  CMD_ERR_VALUE_OUT_OF_RANGE,        // Valor fora da faixa ou com caracteres inválidos
  CMD_ERR_NO_ACTIVE_ALERT,           // Ciência pedida sem alerta ativo (RN16)
  CMD_ERR_ALERT_ALREADY_ACKNOWLEDGED // Ciência pedida para um alerta que já está ciente
};

/** Campos lidos de um comando. Os tamanhos reais ficam em *Length, porque o texto guardado é truncado. */
struct CommandFields {
  bool   hasCommandName = false;
  bool   hasValue       = false;
  bool   hasUserId      = false;
  char   commandName[COMMAND_NAME_MAX_LENGTH + 1] = {0};
  size_t commandNameLength = 0;
  long   value          = 0;
  char   userId[COMMAND_USER_ID_MAX_LENGTH + 1] = {0};
  size_t userIdLength   = 0;
};

volatile DisplayMode   currentDisplayMode = MODE_WIFI;
volatile bool          modeChangedFlag    = false;
volatile bool          bootStepClicked    = false;
volatile bool          inBootSequence     = true;
volatile TickType_t    lastBtnIrqTick      = 0;     // Ticks do FreeRTOS: millis() fica na flash e não roda na ISR em IRAM
volatile TickType_t    btnPressStartTick   = 0;     // Instante em que o botão desceu (0 = solto)
volatile bool          longPressFlag       = false; // Toque longo detectado, tratado fora da ISR
bool                   lcdBacklightOn      = true;
bool                   bootDiagnosticMode  = false; // Botão segurado ao ligar: cada tela do boot espera o clique
volatile uint32_t      waterPulseCount     = 0;
volatile uint32_t      vibrationPulseCount = 0;
portMUX_TYPE           isrStateMux         = portMUX_INITIALIZER_UNLOCKED; // Trava do que as ISRs e o loop dividem

// Estado consolidado de Ambiente (BME280: temperatura e umidade)
bool           bmeSensorConnected     = false;
float          currentTemperatureC    = NAN;
float          currentHumidityPct     = NAN;
ReadingQuality temperatureQuality     = QUALITY_UNAVAILABLE;
ReadingQuality humidityQuality        = QUALITY_UNAVAILABLE;

// Estado consolidado de Vibração (HW-072 no GPIO 27)
float          currentVibrationHz     = 0.0f;
uint8_t        currentVibrationLevel  = LOW;
ReadingQuality vibrationQuality       = QUALITY_VALID;
const char*    currentVibrationStatus = "NORMAL";

// Estado consolidado de Água
float       totalWaterLiters            = 0.0f;
float       currentFlowRateLmin         = 0.0f;
const char* currentWaterStatus          = "PARADO";
bool        waterSensorFault            = false;
unsigned long lastWaterCalcMs           = 0;

// Estado consolidado de Energia (Fusão SCT-013 + AC_Voltage_LM358_V3)
float           currentSctOffsetVolts   = ADC_BIAS_MIDSCALE_VOLTS;
float           currentSctAcRmsMv       = 0.0f;
float           currentNominalAmps      = 0.0f;
float           currentZmptOffsetVolts  = ADC_BIAS_MIDSCALE_VOLTS;
float           currentZmptAcRmsMv      = 0.0f;
float           currentMainsVoltageV    = NAN;
float           currentActivePowerW     = NAN;
float           totalEnergyWh           = 0.0f; // Consumo acumulado integrado no tempo (Watt-hora)
bool            currentEnergyValid      = true;
bool            currentPowerValid       = false; // Só é true com SCT-013 íntegro E tensão AC efetivamente medida (RN12)
bool            zmptModuleHealthy       = true;
bool            zmptMainsEnergized      = false;
SensorFaultCode currentEnergyFault      = FAULT_NONE;
const char*     currentEnergyStatus     = "PARADO";

// Monitoramento do Botão Físico no GPIO 32 (Detecção de curto com GND)
bool          buttonStuckLowFault       = false;
unsigned long buttonLowStartMs          = 0;

// Estado consolidado de Conectividade Wi-Fi e Cartão MicroSD / Buffer RAM
bool          wifiConnected              = false; // Sempre reflete WiFi.status() real (sem valores assumidos)
int32_t       wifiRssiDbm                = 0;
const char*   wifiQualityLabel           = "Desconectado";

// LED de conectividade (GPIO 26) — mapa de estados (RF041 / RNF02):
//   CONN_OFFLINE   -> LED apagado  : sem Wi-Fi
//   CONN_WIFI_ONLY -> LED piscando : Wi-Fi conectado, broker MQTT inacessível
//   CONN_MQTT_OK   -> LED aceso    : sessão MQTT aberta
enum ConnectivityLedState : uint8_t { CONN_OFFLINE, CONN_WIFI_ONLY, CONN_MQTT_OK };
Ticker               connLedBlinkTicker;
ConnectivityLedState connLedState = CONN_OFFLINE;
unsigned long lastWifiReconnectAttemptMs = 0;

// Relógio NTP (data/hora de calendário para as mensagens MQTT)
bool          ntpSyncStarted             = false;

// Cliente MQTT: transporte TLS (padrão, RNF15) ou TCP puro (plano B local) e estado da reconexão não bloqueante
WiFiClientSecure mqttSecureClient; // Usado quando MQTT_USE_TLS é verdadeiro
WiFiClient       mqttPlainClient;  // Usado só com SECRET_MQTT_USE_TLS 0
PubSubClient     mqttClient;
char          mqttClientId[MQTT_CLIENT_ID_BUFFER_SIZE];
char          mqttStatusTopic[MQTT_TOPIC_BUFFER_SIZE];
char          mqttCommandTopic[MQTT_TOPIC_BUFFER_SIZE];
unsigned long lastMqttConnectAttemptMs   = 0;
unsigned long lastMqttPublishMs          = 0;
unsigned long mqttPublishIntervalMs      = MQTT_PUBLISH_INTERVAL_MS; // Muda em tempo de execução pelo comando intervalo_publicacao (RF030)
uint32_t      mqttPublishedMessages      = 0;
uint32_t      mqttFailedPublishes        = 0;
uint32_t      mqttResentMessages         = 0;
OfflineTelemetryQueue<OFFLINE_MQTT_QUEUE_CAPACITY, 24, MQTT_PAYLOAD_BUFFER_SIZE> offlineMqttQueue;

// A conexão ao broker roda numa tarefa própria (mqttConnectTask). Enquanto mqttConnectInProgress for true, só ela usa
// o mqttClient e o loop não toca nele: a PubSubClient não aguenta duas tarefas ao mesmo tempo.
TaskHandle_t      mqttConnectTaskHandle = nullptr;
std::atomic<bool> mqttConnectInProgress{false};
std::atomic<bool> mqttConnectSucceeded{false};

// Comandos recebidos e ciência do alerta (RF031 / RN16)
uint32_t      commandsAccepted           = 0;
uint32_t      commandsRejected           = 0;
bool          alertAcknowledged          = false; // Alerta ativo já visto por um técnico (não o apaga: só marca como "ciente")
char          acknowledgedByUserId[COMMAND_USER_ID_MAX_LENGTH + 1] = {0};
char          acknowledgedAtText[ACK_TIMESTAMP_BUFFER_SIZE]        = {0};
uint8_t       alertNormalCycles          = 0;     // Ciclos normais seguidos desde a ciência
bool          ackOverlayActive           = false; // Mensagem "CIENCIA ALERTA" visível no LCD
unsigned long ackOverlayStartedMs        = 0;

bool        sdCardReady                 = false;
bool        lastSdWriteOk               = false;
uint32_t    csvRowCount                 = 0;
uint32_t    csvFileBytes                = 0;
uint32_t    ramBufferedRows             = 0;
OfflineCsvRowQueue<OFFLINE_CSV_QUEUE_CAPACITY, CSV_ROW_BUFFER_SIZE> offlineCsvQueue;
uint32_t    uptimeSecondsCounter        = 0;

void renderCurrentLcdScreen();
void serialPrintFormatted(const char* format, ...) __attribute__((format(printf, 1, 2)));

// ============================================================================
// 5. INTERRUPÇÕES DE HARDWARE (PULSOS DE ÁGUA, VIBRAÇÃO E BOTÃO DE MODO)
// ============================================================================

/**
 * @brief Rotina de interrupção (ISR) acionada a cada pulso do sensor Hall YF-S201 no GPIO 25.
 */
void IRAM_ATTR onWaterPulseISR() {
  portENTER_CRITICAL_ISR(&isrStateMux);
  waterPulseCount = waterPulseCount + 1; // Atribuição simples: ++ em volatile é obsoleto no C++20
  portEXIT_CRITICAL_ISR(&isrStateMux);
}

/**
 * @brief Rotina de interrupção (ISR) acionada a cada disparo da saída digital DO do HW-072 no GPIO 27.
 */
void IRAM_ATTR onVibrationPulseISR() {
  portENTER_CRITICAL_ISR(&isrStateMux);
  vibrationPulseCount = vibrationPulseCount + 1;
  portEXIT_CRITICAL_ISR(&isrStateMux);
}

/**
 * @brief Lê o botão do GPIO 32 direto do registrador de entrada. No core 3.x, digitalRead() e gpio_get_level() ficam
 *        na flash e não podem rodar numa ISR em IRAM; gpio_ll_get_level() é sempre inline.
 */
static inline bool IRAM_ATTR isModeButtonPressedFromIsr() {
  return gpio_ll_get_level(&GPIO, PIN_BTN_MODE) == 0;
}

/**
 * @brief Regras do botão no GPIO 32, chamadas pela ISR já dentro da trava isrStateMux.
 *        - Durante o setup (inBootSequence == true): o aperto avança para a próxima etapa do diagnóstico.
 *        - Durante o loop (inBootSequence == false), decide ao soltar, pelo tempo segurado:
 *          clique curto muda para o próximo modo do LCD (0 -> 1 -> 2 -> 3 -> 4 -> 0);
 *          toque longo (BUTTON_LONG_PRESS_MS até 5 s) liga ou desliga a luz do LCD.
 *          Segurar 5 s ou mais é tratado como botão preso (checkButtonHealth) e não vira comando.
 */
static void IRAM_ATTR updateModeButtonFromIsr(bool pressed, TickType_t nowTick) {
  constexpr TickType_t DEBOUNCE_TICKS   = pdMS_TO_TICKS(BUTTON_ISR_DEBOUNCE_MS); // constexpr: conta feita na compilação
  constexpr TickType_t STUCK_LOW_TICKS  = pdMS_TO_TICKS(BUTTON_STUCK_LOW_TIMEOUT_MS);
  constexpr TickType_t LONG_PRESS_TICKS = pdMS_TO_TICKS(BUTTON_LONG_PRESS_MS);

  if (nowTick - lastBtnIrqTick < DEBOUNCE_TICKS) return;
  lastBtnIrqTick = nowTick;

  if (inBootSequence) {
    if (pressed) bootStepClicked = true;
    return;
  }
  if (pressed) {
    btnPressStartTick = nowTick;
    return;
  }
  if (btnPressStartTick == 0) return;

  const TickType_t heldTicks = nowTick - btnPressStartTick;
  btnPressStartTick = 0;
  if (heldTicks >= STUCK_LOW_TICKS) return;
  if (heldTicks >= LONG_PRESS_TICKS) {
    longPressFlag = true;
  } else {
    currentDisplayMode = (DisplayMode)(((uint8_t)currentDisplayMode + 1) % DISPLAY_MODE_COUNT);
    modeChangedFlag    = true;
  }
}

/**
 * @brief Rotina de interrupção (ISR) do botão no GPIO 32, chamada ao apertar e ao soltar. Roda toda na IRAM: o tempo
 *        vem do contador do FreeRTOS (millis() fica na flash) e o pino é lido por gpio_ll_get_level().
 */
void IRAM_ATTR onModeButtonISR() {
  const TickType_t nowTick = xTaskGetTickCountFromISR();
  const bool       pressed = isModeButtonPressedFromIsr();

  portENTER_CRITICAL_ISR(&isrStateMux);
  updateModeButtonFromIsr(pressed, nowTick);
  portEXIT_CRITICAL_ISR(&isrStateMux);
}

// ============================================================================
// 6. CONTROLE DO LED RGB DE SINALIZAÇÃO LOCAL (RNF02 / RNF03 / RNF10)
// ============================================================================

/**
 * @brief Define o ciclo de trabalho PWM (0 a PWM_MAX_DUTY) dos canais Vermelho, Verde e Azul do LED RGB,
 *        tratando a polaridade elétrica de cátodo comum ou ânodo comum (RNF13).
 */
void setRgbColorPwm(uint8_t redPwm, uint8_t greenPwm, uint8_t bluePwm) {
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

/**
 * @brief Acende o LED RGB na cor Roxa/Magenta (usado para sinalizar falha elétrica ou curto no hardware — RF038 / RNF02).
 */
void setLedPurpleColor() {
  setRgbColorPwm(RED_PWM_FOR_FAULT, PWM_OFF_DUTY, PWM_MAX_DUTY);
}

/**
 * @brief Acende o LED RGB na cor Verde (usado para operação normal no loop e etapas aprovadas no boot — RF038 / RF042 / RN23).
 */
void setLedGreenColor() {
  setRgbColorPwm(PWM_OFF_DUTY, PWM_MAX_DUTY, PWM_OFF_DUTY);
}

/**
 * @brief Acende o LED RGB na cor Amarela (usado para alerta de vazão lenta no loop e checagem de água no boot — RF038 / RF042 / RN08).
 */
void setLedYellowColor() {
  setRgbColorPwm(PWM_MAX_DUTY, GREEN_PWM_FOR_YELLOW, PWM_OFF_DUTY);
}

/**
 * @brief Acende o LED RGB na cor Laranja (usado para extrapolação crítica de limite de vazão — RF038 / RN08 / RN23).
 */
void setLedOrangeColor() {
  setRgbColorPwm(PWM_MAX_DUTY, GREEN_PWM_FOR_ORANGE, PWM_OFF_DUTY);
}

/**
 * @brief Acende o LED RGB na cor Vermelha (usado para sistema em repouso no loop ou falha de etapa no boot — RF038 / RF042).
 */
void setLedRedColor() {
  setRgbColorPwm(PWM_MAX_DUTY, PWM_OFF_DUTY, PWM_OFF_DUTY);
}

/**
 * @brief Acende o LED RGB na cor Azul (usado na validação de conectividade Wi-Fi durante o boot — RF042).
 */
void setLedBlueColor() {
  setRgbColorPwm(PWM_OFF_DUTY, PWM_OFF_DUTY, PWM_MAX_DUTY);
}

/**
 * @brief Atualiza a cor do LED RGB conforme a vazão hídrica, potência elétrica e falhas de hardware,
 *        aplicando a regra de precedência da pior severidade ativa no nó (RF038 / RN23 / RNF10).
 */
void updateWaterAndStatusLed(float flowRateLmin, float activePowerW, SensorFaultCode fault) {
  if (fault != FAULT_NONE || waterSensorFault || buttonStuckLowFault) {
    setLedPurpleColor(); // Roxo/Magenta: Alerta de falha física ou curto
    return;
  }

  if (flowRateLmin < FLOW_STOPPED_MAX_LMIN) {
    currentWaterStatus = "PARADO";
    if (isfinite(activePowerW) && activePowerW > ACTIVE_POWER_IN_USE_MIN_W) {
      setLedGreenColor(); // Energia em uso normal -> LED Verde
    } else {
      setLedRedColor();   // Repouso -> LED Vermelho
    }
  } else if (flowRateLmin < FLOW_SLOW_MAX_LMIN) {
    setLedYellowColor();
    currentWaterStatus = "LENTO";
  } else if (flowRateLmin <= FLOW_NORMAL_MAX_LMIN) {
    setLedGreenColor();
    currentWaterStatus = "NORMAL";
  } else {
    setLedOrangeColor();
    currentWaterStatus = "LIMITE_EXCEDIDO";
  }
}

// ============================================================================
// 7. AQUISIÇÃO WELFORD E DIAGNÓSTICO DE CURTOS (SCT-013 P34 + LM358_V3 P35)
// ============================================================================

/**
 * @brief Amostra durante 1 segundo exato (1000 amostras/s) os sensores SCT-013 (GPIO 34)
 *        e AC_Voltage_LM358_V3 / ZMPT101B (GPIO 35). A janela só mede: nada de LCD (I²C) nem Serial aqui dentro,
 *        para não atrasar as amostras. Os cliques do botão são tratados logo depois, em handleButtonEvents().
 */
EnergyWindowMeasurement captureEnergyWindow() {
  EnergyWindowMeasurement measurement;
  const uint32_t startUs = micros();
  uint32_t nextSampleUs  = startUs;

  while ((uint32_t)(micros() - startUs) < SAMPLE_WINDOW_US) {
    const uint32_t nowUs     = micros();
    const int32_t  remaining = (int32_t)(nextSampleUs - nowUs);
    if (remaining > 0) {
      if (remaining > SAMPLE_SPIN_THRESHOLD_US) delayMicroseconds(remaining - SAMPLE_SPIN_GUARD_US);
      continue;
    }

    const uint32_t skipped = (uint32_t)(nowUs - nextSampleUs) / SAMPLE_PERIOD_US;
    measurement.missedSamples += skipped;
    nextSampleUs    += (skipped + 1) * SAMPLE_PERIOD_US;

    const uint32_t beforeUs = micros();
    const uint32_t sctMv    = analogReadMilliVolts(PIN_SCT_CURRENT);
    const uint32_t zmptMv   = analogReadMilliVolts(PIN_ZMPT_VOLTAGE);
    const uint32_t stampUs  = beforeUs + (uint32_t)(micros() - beforeUs) / 2;

    if (measurement.sampleCount == 0) {
      measurement.firstSampleUs = stampUs;
    } else {
      const uint32_t gapUs = stampUs - measurement.lastSampleUs;
      if (gapUs > measurement.maxGapUs) measurement.maxGapUs = gapUs;
    }
    measurement.lastSampleUs = stampUs;

    if (sctMv < measurement.sctMinMv)   measurement.sctMinMv  = sctMv;
    if (sctMv > measurement.sctMaxMv)   measurement.sctMaxMv  = sctMv;
    if (zmptMv < measurement.zmptMinMv) measurement.zmptMinMv = zmptMv;
    if (zmptMv > measurement.zmptMaxMv) measurement.zmptMaxMv = zmptMv;

    ++measurement.sampleCount;

    const double deltaSct = (double)sctMv - measurement.sctMeanMv;
    measurement.sctMeanMv += deltaSct / measurement.sampleCount;
    measurement.sctM2     += deltaSct * ((double)sctMv - measurement.sctMeanMv);

    const double deltaZmpt = (double)zmptMv - measurement.zmptMeanMv;
    measurement.zmptMeanMv += deltaZmpt / measurement.sampleCount;
    measurement.zmptM2     += deltaZmpt * ((double)zmptMv - measurement.zmptMeanMv);
  }

  if (measurement.sampleCount > 0) {
    measurement.sctRmsMv  = sqrt(fmax(0.0, measurement.sctM2  / measurement.sampleCount));
    measurement.zmptRmsMv = sqrt(fmax(0.0, measurement.zmptM2 / measurement.sampleCount));
  }
  return measurement;
}

/**
 * @brief Diagnostica a integridade elétrica da malha do SCT-013 (GPIO 34) e do LM358_V3 (GPIO 35).
 */
SensorFaultCode diagnoseEnergyHardware(const EnergyWindowMeasurement &measurement) {
  if (measurement.sampleCount < MIN_SAMPLES_PER_WINDOW) return FAULT_SCT_BAD_BIAS;

  if (measurement.sctMeanMv < SCT_SHORT_GND_MAX_MV) {
    return FAULT_SCT_SHORT_GND;
  }
  if (measurement.sctMeanMv > SCT_SHORT_VCC_MIN_MV) {
    return FAULT_SCT_SHORT_VCC;
  }
  if (measurement.sctMeanMv < SCT_BIAS_MIN_OK_MV || measurement.sctMeanMv > SCT_BIAS_MAX_OK_MV) {
    return FAULT_SCT_BAD_BIAS;
  }
  if (measurement.sctMinMv <= ADC_CLIP_LOW_MV || measurement.sctMaxMv >= ADC_CLIP_HIGH_MV) {
    return FAULT_SCT_CLIPPED;
  }
  if (measurement.zmptMeanMv > ZMPT_SHORT_VCC_MIN_MV) {
    return FAULT_ZMPT_SHORT_VCC;
  }

  return FAULT_NONE;
}

/**
 * @brief Avalia a leitura do sensor de tensão AC_Voltage_LM358_V3 (ZMPT101B) no GPIO 35
 *        e retorna a tensão eficaz medida (V). Sem rede AC plausível (>= MAINS_MIN_PLAUSIBLE_VOLTS),
 *        marca zmptMainsEnergized = false e retorna NAN — nunca assume 220 V nominais (RN12 — Card #223).
 */
float evaluateMainsVoltage(const EnergyWindowMeasurement &measurement) {
  currentZmptOffsetVolts = (float)(measurement.zmptMeanMv / MILLIVOLTS_PER_VOLT);
  currentZmptAcRmsMv     = (float)measurement.zmptRmsMv;

  zmptModuleHealthy = (measurement.zmptMeanMv <= ZMPT_SHORT_VCC_MIN_MV);

  if (zmptModuleHealthy && measurement.zmptRmsMv >= ZMPT_MIN_ACTIVE_MV_RMS) {
    const float measuredV = (float)(measurement.zmptRmsMv * ZMPT_VOLTS_PER_MV_RMS);
    if (measuredV >= MAINS_MIN_PLAUSIBLE_VOLTS) {
      zmptMainsEnergized = true;
      return measuredV;
    }
  }

  zmptMainsEnergized = false;
  return NAN;
}

/**
 * @brief Classifica o estado do subsistema elétrico conforme a corrente eficaz medida.
 */
const char* classifyEnergyStatus(SensorFaultCode fault, float currentAmps) {
  if (fault != FAULT_NONE) {
    return "ERRO_SENSOR";
  }
  if (currentAmps <= CURRENT_STOPPED_MAX_A) {
    return "PARADO";
  } else if (currentAmps <= CURRENT_NORMAL_MAX_A) {
    return "NORMAL";
  } else {
    return "ALERTA_SOBRECARGA";
  }
}

/**
 * @brief Retorna uma descrição textual detalhada do código de falha elétrica para o Monitor Serial.
 */
const char* getFaultDescription(SensorFaultCode fault) {
  switch (fault) {
    case FAULT_NONE:           return "OK (Sem falhas eletricas)";
    case FAULT_SCT_SHORT_GND:  return "ERRO P34: Tensao < 0.30V (Fio do SCT-013 solto ou em curto com GND)";
    case FAULT_SCT_SHORT_VCC:  return "ERRO P34: Tensao > 3.00V (Curto com +3.3V ou resistor R5 sem GND)";
    case FAULT_SCT_BAD_BIAS:   return "ERRO P34: Divisor de 1.65V fora da faixa (Verifique os 2 resistores de 10kOhm)";
    case FAULT_SCT_CLIPPED:    return "ALERTA P34: Sinal saturado nos limites do ADC (Sobrecorrente ou mau contato P2)";
    case FAULT_ZMPT_SHORT_VCC: return "ERRO P35: Curto com +3.3V no pino OUT do sensor AC_Voltage_LM358_V3";
    case FAULT_ZMPT_DISCONN:   return "ERRO P35: Sensor de tensao AC_Voltage_LM358_V3 desconectado";
    default:                   return "ERRO DESCONHECIDO";
  }
}

/**
 * @brief Formata uma linha em buffer fixo e a envia ao Monitor Serial.
 *        O printf do core ESP32 usa 64 bytes de pilha e aloca no heap (malloc) quando a linha passa disso;
 *        com buffer estático nenhuma alocação ocorre a cada volta do loop, o que evita fragmentação.
 */
void serialPrintFormatted(const char* format, ...) {
  static char lineBuffer[SERIAL_LINE_BUFFER_SIZE];

  va_list arguments;
  va_start(arguments, format);
  const int length = vsnprintf(lineBuffer, sizeof(lineBuffer), format, arguments);
  va_end(arguments);

  if (length <= 0) return;
  const size_t bytesToSend = ((size_t)length < sizeof(lineBuffer)) ? (size_t)length : sizeof(lineBuffer) - 1;
  Serial.write((const uint8_t*)lineBuffer, bytesToSend);
}

/**
 * @brief Imprime no Monitor Serial a memória disponível: heap livre agora, menor valor desde o boot
 *        e maior bloco contíguo. Heap livre caindo ao longo do tempo indica vazamento; maior bloco
 *        caindo com heap livre estável indica fragmentação. Também mostra a menor sobra de pilha da tarefa
 *        de conexão MQTT: perto de zero, aumente MQTT_CONNECT_TASK_STACK_BYTES.
 */
void reportMemoryUsage() {
  serialPrintFormatted("[MEMORIA] Heap livre: %lu B | Minimo desde o boot: %lu B | Maior bloco livre: %lu B\n",
                       (unsigned long)ESP.getFreeHeap(),
                       (unsigned long)ESP.getMinFreeHeap(),
                       (unsigned long)ESP.getMaxAllocHeap());
  if (mqttConnectTaskHandle != nullptr) {
    serialPrintFormatted("[MEMORIA] Tarefa MQTT: menor sobra de pilha %lu B de %lu B\n",
                         (unsigned long)uxTaskGetStackHighWaterMark(mqttConnectTaskHandle),
                         (unsigned long)MQTT_CONNECT_TASK_STACK_BYTES);
  }
}

/**
 * @brief Imprime no Monitor Serial (115200 bps) o relatório completo de telemetria e diagnóstico de falhas.
 */
void printSystemDiagnostics(const EnergyWindowMeasurement &measurement) {
  Serial.println("====================================================================================");
  serialPrintFormatted("[TELEMETRIA #%lu | Uptime: %lu s | Tela LCD Atual: Modo %u | Origem: %s]\n",
                       (unsigned long)(csvRowCount + ramBufferedRows + 1),
                       (unsigned long)uptimeSecondsCounter,
                       (unsigned int)currentDisplayMode,
                       DATA_ORIGIN_LABEL);

  serialPrintFormatted("  [ENERGIA - FUSAO SCT013 + LM358_V3] Status: %s | Diagnostico: %s\n",
                       currentEnergyStatus, getFaultDescription(currentEnergyFault));
  serialPrintFormatted("    -> SCT-013 (GPIO 34)   : Bias DC = %.3f V (min=%lu mV, max=%lu mV) | Sinal AC = %.2f mV RMS | Corrente I = %.3f A\n",
                       currentSctOffsetVolts, (unsigned long)measurement.sctMinMv, (unsigned long)measurement.sctMaxMv,
                       currentSctAcRmsMv, currentNominalAmps);
  char voltageLog[28];
  char powerLog[28];
  if (zmptModuleHealthy && zmptMainsEnergized && isfinite(currentMainsVoltageV)) {
    snprintf(voltageLog, sizeof(voltageLog), "%.1f V", currentMainsVoltageV);
  } else {
    snprintf(voltageLog, sizeof(voltageLog), "--- V (indisponivel)");
  }
  if (currentPowerValid && isfinite(currentActivePowerW)) {
    snprintf(powerLog, sizeof(powerLog), "%.1f W", currentActivePowerW);
  } else {
    snprintf(powerLog, sizeof(powerLog), "--- W (indisponivel)");
  }

  serialPrintFormatted("    -> LM358_V3 (GPIO 35)  : Nivel DC = %.3f V (min=%lu mV, max=%lu mV) | Sinal AC = %.2f mV RMS | Tensao V   = %s\n",
                       currentZmptOffsetVolts, (unsigned long)measurement.zmptMinMv, (unsigned long)measurement.zmptMaxMv,
                       currentZmptAcRmsMv, voltageLog);
  serialPrintFormatted("    -> POTENCIA E CONSUMO  : P = V x I = %s | Consumo Acumulado = %.4f Wh (%.6f kWh)\n",
                       powerLog, totalEnergyWh, totalEnergyWh / WATTS_PER_KILOWATT);

  serialPrintFormatted("  [AGUA - YF-S201 (GPIO 25)] Status: %s | Vazao = %.2f L/min | Volume Acumulado = %.3f L\n",
                       currentWaterStatus, currentFlowRateLmin, totalWaterLiters);

  const char* envModelName = (activeEnvSensorModel == ENV_SENSOR_BME280) ? "BME280"
                           : (activeEnvSensorModel == ENV_SENSOR_BMP280) ? "BMP280" : "BME/BMP280";
  char tempLog[20];
  char humLog[28];
  if (temperatureQuality == QUALITY_VALID) snprintf(tempLog, sizeof(tempLog), "%.1f C", currentTemperatureC);
  else snprintf(tempLog, sizeof(tempLog), "indisponivel");
  if (humidityQuality == QUALITY_VALID) snprintf(humLog, sizeof(humLog), "%.1f %%", currentHumidityPct);
  else if (activeEnvSensorModel == ENV_SENSOR_BMP280) snprintf(humLog, sizeof(humLog), "indisponivel (BMP280)");
  else snprintf(humLog, sizeof(humLog), "indisponivel");

  serialPrintFormatted("  [AMBIENTE - %s (I2C 0x%02X)] Qualidade T/U: %s/%s | Temp = %s | Umid = %s\n",
                       envModelName, activeBmeAddr,
                       readingQualityLabel(temperatureQuality), readingQualityLabel(humidityQuality),
                       tempLog, humLog);
  serialPrintFormatted("  [VIBRACAO - HW-072 (GPIO 27)] Qualidade: %s | Status: %s | Nivel DO = %u | Taxa = %.1f pulsos/s\n",
                       readingQualityLabel(vibrationQuality), currentVibrationStatus,
                       (unsigned int)currentVibrationLevel, isfinite(currentVibrationHz) ? currentVibrationHz : 0.0f);

  serialPrintFormatted("  [PERIFERICOS] Botao P32: %s | Cartao SD: %s (CSV=%lu, FilaSD=%lu/%lu) | Wi-Fi: %s (%ld dBm)\n",
                       buttonStuckLowFault ? "ERRO (Travado em GND!)" : "OK",
                       sdCardReady ? "CONECTADO (Gravando CSV)" : "AUSENTE (Buffer RAM Ativo)",
                       (unsigned long)csvRowCount, (unsigned long)offlineCsvQueue.size(),
                       (unsigned long)offlineCsvQueue.capacity(),
                       wifiQualityLabel, (long)wifiRssiDbm);
  serialPrintFormatted("  [MQTT] Broker %s:%u: %s | Publicadas: %lu | Reenviadas: %lu | Fila RAM: %lu/%lu | Falhas: %lu | Relogio NTP: %s\n",
                       MQTT_HOST, (unsigned int)MQTT_PORT,
                       mqttConnectInProgress ? "CONECTANDO" : (isMqttSessionUp() ? "CONECTADO" : "DESCONECTADO"),
                       (unsigned long)mqttPublishedMessages, (unsigned long)mqttResentMessages,
                       (unsigned long)offlineMqttQueue.size(), (unsigned long)offlineMqttQueue.capacity(),
                       (unsigned long)mqttFailedPublishes,
                       isClockSynchronized() ? "SINCRONIZADO" : "AGUARDANDO");
  serialPrintFormatted("  [COMANDOS] Topico %s | Aceitos: %lu | Rejeitados: %lu | Publicacao a cada %lu s | Alerta ciente: %s\n",
                       mqttCommandTopic, (unsigned long)commandsAccepted, (unsigned long)commandsRejected,
                       mqttPublishIntervalMs / MILLIS_PER_SECOND_UL,
                       alertAcknowledged ? acknowledgedByUserId : "nao");
}

// ============================================================================
// 8. VALIDAÇÃO DO MÓDULO WI-FI, BARRAMENTO I²C E BOTÃO FÍSICO
// ============================================================================

/**
 * @brief Atualiza o estado da conexão Wi-Fi, o RSSI (dBm) e a classificação do sinal
 *        (Estavel, Instavel, Critico ou Desconectado) conforme os limiares da RN24 (seção 3.3.2).
 */
void validateAndMeasureWifi() {
  wl_status_t connectionStatus = WiFi.status();
  if (connectionStatus == WL_CONNECTED) {
    wifiConnected = true;
    wifiRssiDbm   = WiFi.RSSI();
  } else {
    wifiConnected = false;
    wifiRssiDbm   = 0;
  }

  if (wifiConnected) {
    if (wifiRssiDbm >= WIFI_RSSI_STABLE_MIN_DBM) {
      wifiQualityLabel = "Estavel";
    } else if (wifiRssiDbm >= WIFI_RSSI_WEAK_MIN_DBM) {
      wifiQualityLabel = "Instavel";
    } else {
      wifiQualityLabel = "Critico";
    }
  } else {
    wifiQualityLabel = "Desconectado";
  }
}

/**
 * @brief Inverte o LED de conectividade. Chamada pelo Ticker a cada CONN_LED_BLINK_HALF_PERIOD_MS, fora do loop:
 *        o loop fica cerca de 1 s preso em captureEnergyWindow(), e um pisca por millis() ficaria irregular.
 */
void toggleConnectivityLed() {
  static bool ledOn = false; // Guarda o nível em vez de ler o pino de saída
  ledOn = !ledOn;
  digitalWrite(PIN_LED_CONN, ledOn ? HIGH : LOW);
}

/**
 * @brief Texto do estado do LED de conectividade, usado no registro do Monitor Serial.
 */
const char* connectivityLedStateLabel(ConnectivityLedState state) {
  switch (state) {
    case CONN_MQTT_OK:   return "ACESO (sessao MQTT aberta)";
    case CONN_WIFI_ONLY: return "PISCANDO 2 Hz (Wi-Fi sem broker)";
    default:             return "APAGADO (sem Wi-Fi)";
  }
}

/**
 * @brief Atualiza o LED de conectividade (GPIO 26) conforme o mapa de estados: apagado sem Wi-Fi, piscando com
 *        Wi-Fi e sem broker, aceso com a sessão MQTT aberta. Só age quando o estado muda.
 */
void updateConnectivityLed(bool wifiUp, bool brokerUp) {
  ConnectivityLedState newState = CONN_OFFLINE;
  if (wifiUp) {
    newState = brokerUp ? CONN_MQTT_OK : CONN_WIFI_ONLY;
  }
  if (newState == connLedState) return;

  connLedState = newState;
  serialPrintFormatted("[LED P26] Conectividade: %s\n", connectivityLedStateLabel(newState));
  connLedBlinkTicker.detach();
  if (newState == CONN_WIFI_ONLY) {
    connLedBlinkTicker.attach_ms(CONN_LED_BLINK_HALF_PERIOD_MS, toggleConnectivityLed);
  } else {
    digitalWrite(PIN_LED_CONN, newState == CONN_MQTT_OK ? HIGH : LOW);
  }
}

/**
 * @brief Varre o barramento I²C nos endereços padrão do controlador PCF8574 (LCD_I2C_PRIMARY_ADDR e
 *        LCD_I2C_FALLBACK_ADDR) e devolve o primeiro endereço que confirmar ACK (RNF03 / RNF13).
 */
uint8_t detectLcdAddress() {
  for (uint8_t addr : {LCD_I2C_PRIMARY_ADDR, LCD_I2C_FALLBACK_ADDR}) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      return addr;
    }
  }
  return LCD_I2C_PRIMARY_ADDR;
}

/**
 * @brief Verifica se o LCD ainda responde no barramento I²C; ao reconectar, reinicializa o display.
 */
void checkLcdI2cHealth() {
  static bool lcdWasDisconnected = false;
  Wire.beginTransmission(activeLcdAddr);
  uint8_t i2cError = Wire.endTransmission();
  if (i2cError != 0) {
    lcdWasDisconnected = true;
    Serial.println("[ERRO I2C LCD] Falha no GPIO 21 (SDA) / GPIO 22 (SCL)! Verifique os 4 fios do LCD.");
  } else if (lcdWasDisconnected) {
    lcdWasDisconnected = false;
    lcd.init();
    lcd.backlight();
    lcdBacklightOn = true;
    Serial.println("[RECUPERACAO I2C LCD] Display LCD reconectado e reinicializado com sucesso!");
  }
}

// Registrador de identificação do chip Bosch BMP280 (0x58) / BME280 (0x60)
constexpr uint8_t  BME280_CHIP_ID_REG         = 0xD0;
constexpr uint8_t  BMP280_EXPECTED_CHIP_ID    = 0x58;
constexpr uint8_t  BME280_EXPECTED_CHIP_ID    = 0x60;

/**
 * @brief Lê o registrador Chip ID (0xD0) de um dispositivo Bosch no endereço I2C informado.
 * @return Byte lido (0x60 = BME280, 0x58 = BMP280) ou 0x00 em caso de falha.
 */
uint8_t readBoschChipId(uint8_t i2cAddr) {
  Wire.beginTransmission(i2cAddr);
  Wire.write(BME280_CHIP_ID_REG);
  if (Wire.endTransmission(false) != 0) return 0x00;
  if (Wire.requestFrom(i2cAddr, (uint8_t)1) != 1) return 0x00;
  return (uint8_t)Wire.read();
}

/**
 * @brief Varre os endereços I2C padrão (0x76 e 0x77) e inicializa automaticamente BME280 (0x60) ou BMP280 (0x58).
 *        Em caso de falha, registra no Serial o motivo sem spammar o log.
 */
bool initBme280Sensor() {
  static bool loggedDiagnostic = false;
  bool anyAddressAcked = false;

  for (uint8_t addr : {BME280_I2C_PRIMARY_ADDR, BME280_I2C_FALLBACK_ADDR}) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      anyAddressAcked = true;
      const uint8_t chipId = readBoschChipId(addr);
      if (chipId == BME280_EXPECTED_CHIP_ID && bme280.begin(addr, &Wire)) {
        activeBmeAddr        = addr;
        activeEnvSensorModel = ENV_SENSOR_BME280;
        bmeSensorConnected   = true;
        loggedDiagnostic     = false;
        serialPrintFormatted("[AMBIENTE] BME280 inicializado no endereco I2C 0x%02X (Chip ID=0x60: Temp + Umid).\n",
                             activeBmeAddr);
        return true;
      }
      if (chipId == BMP280_EXPECTED_CHIP_ID && bmp280.begin(addr, BMP280_EXPECTED_CHIP_ID)) {
        activeBmeAddr        = addr;
        activeEnvSensorModel = ENV_SENSOR_BMP280;
        bmeSensorConnected   = true;
        loggedDiagnostic     = false;
        serialPrintFormatted("[AMBIENTE] BMP280 inicializado no endereco I2C 0x%02X (Chip ID=0x58: somente Temp; Umid=indisponivel).\n",
                             activeBmeAddr);
        return true;
      }
      if (!loggedDiagnostic) {
        loggedDiagnostic = true;
        serialPrintFormatted("[AMBIENTE] Endereco 0x%02X respondeu no I2C, mas Chip ID=0x%02X nao e BME280 (0x60) nem BMP280 (0x58).\n",
                             (unsigned int)addr, (unsigned int)chipId);
      }
    }
  }

  if (!anyAddressAcked && !loggedDiagnostic) {
    loggedDiagnostic = true;
    Serial.println("[AMBIENTE] Nenhum dispositivo respondeu em 0x76 ou 0x77. Verifique VIN (3,3V), GND, SDA (GPIO 21), SCL (GPIO 22) e CSB.");
  }

  activeEnvSensorModel = ENV_SENSOR_NONE;
  bmeSensorConnected   = false;
  return false;
}

/**
 * @brief Lê temperatura (C) e, quando o chip for BME280, umidade (%) no barramento I2C compartilhado
 *        (GPIO 21/22), classificando cada grandeza (valida, invalida, indisponivel) sem travar o loop
 *        em caso de desconexão física (RF001, RF003, RN12, RNF06).
 */
void updateEnvironmentMeasurement() {
  Wire.beginTransmission(activeBmeAddr);
  if (Wire.endTransmission() != 0) {
    if (bmeSensorConnected) {
      Serial.println("[ERRO I2C AMBIENTE] Sensor desconectado! Leituras marcadas como indisponivel.");
    }
    if (!initBme280Sensor()) {
      currentTemperatureC = NAN;
      currentHumidityPct  = NAN;
      temperatureQuality  = QUALITY_UNAVAILABLE;
      humidityQuality     = QUALITY_UNAVAILABLE;
      return;
    }
  } else if (!bmeSensorConnected) {
    if (!initBme280Sensor()) {
      currentTemperatureC = NAN;
      currentHumidityPct  = NAN;
      temperatureQuality  = QUALITY_UNAVAILABLE;
      humidityQuality     = QUALITY_UNAVAILABLE;
      return;
    }
  }

  const float tempC = (activeEnvSensorModel == ENV_SENSOR_BME280)
                        ? bme280.readTemperature()
                        : bmp280.readTemperature();

  if (isfinite(tempC) && tempC >= BME280_TEMP_MIN_C && tempC <= BME280_TEMP_MAX_C) {
    currentTemperatureC = tempC;
    temperatureQuality  = QUALITY_VALID;
  } else {
    currentTemperatureC = NAN;
    temperatureQuality  = QUALITY_INVALID;
  }

  if (activeEnvSensorModel == ENV_SENSOR_BME280) {
    const float humPct = bme280.readHumidity();
    if (isfinite(humPct) && humPct >= BME280_HUM_MIN_PCT && humPct <= BME280_HUM_MAX_PCT) {
      currentHumidityPct = humPct;
      humidityQuality    = QUALITY_VALID;
    } else {
      currentHumidityPct = NAN;
      humidityQuality    = QUALITY_INVALID;
    }
  } else {
    currentHumidityPct = NAN;
    humidityQuality    = QUALITY_UNAVAILABLE; // BMP280 não possui sensor físico de umidade (RN12)
  }
}

/**
 * @brief Calcula a taxa de disparos (pulsos/s) e classifica o estado de vibração do sensor HW-072
 *        no GPIO 27, tratando excesso de ruído como leitura inválida (RF001, RF003, RN12).
 */
void updateVibrationMeasurement(float elapsedSec) {
  portENTER_CRITICAL(&isrStateMux);
  const uint32_t pulses = vibrationPulseCount;
  vibrationPulseCount = 0;
  portEXIT_CRITICAL(&isrStateMux);

  currentVibrationLevel = (uint8_t)digitalRead(PIN_VIBRATION_DO);

  if (pulses > VIBRATION_NOISE_MAX_PULSES) {
    vibrationQuality       = QUALITY_INVALID;
    currentVibrationHz     = NAN;
    currentVibrationStatus = "ERRO_RUIDO";
    return;
  }

  vibrationQuality   = QUALITY_VALID;
  currentVibrationHz = (float)pulses / elapsedSec;
  if (pulses == 0 && currentVibrationLevel == VIBRATION_ACTIVE_LEVEL) {
    currentVibrationHz = 1.0f; // Sinal mantido ativo durante toda a janela
  }

  if (currentVibrationHz >= VIBRATION_HIGH_MIN_HZ) {
    currentVibrationStatus = "VIBRACAO_ALTA";
  } else if (currentVibrationHz >= VIBRATION_LOW_MIN_HZ) {
    currentVibrationStatus = "VIBRACAO_LEVE";
  } else {
    currentVibrationStatus = "NORMAL";
  }
}

/**
 * @brief Detecta botão preso em nível baixo (curto com GND) por mais de BUTTON_STUCK_LOW_TIMEOUT_MS.
 */
void checkButtonHealth() {
  if (digitalRead(PIN_BTN_MODE) == LOW) {
    if (buttonLowStartMs == 0) {
      buttonLowStartMs = millis();
    } else if (millis() - buttonLowStartMs > BUTTON_STUCK_LOW_TIMEOUT_MS) {
      buttonStuckLowFault = true;
    }
  } else {
    buttonLowStartMs    = 0;
    buttonStuckLowFault = false;
  }
}

// ============================================================================
// 9. RECONEXÃO WI-FI, RELÓGIO NTP E TELEMETRIA MQTT EM JSON
//    (RF002, RF004, RF005, RF006, RN03, RN04, RN11, RN12, RN22, RNF04, RNF12, RNF23)
// ============================================================================

/**
 * @brief Indica se o SSID foi preenchido em secrets.h (o modelo vem com "SEU_WIFI_AQUI").
 */
bool isWifiConfigured() {
  return strlen(WIFI_SSID) > 0 && strcmp(WIFI_SSID, "SEU_WIFI_AQUI") != 0;
}

/**
 * @brief Inicia uma única vez a sincronização do relógio interno por NTP, em UTC (o fuso é tratado na plataforma).
 *        configTime() não bloqueia: o SNTP sincroniza em segundo plano e mantém o relógio atualizado.
 */
void startNtpSyncOnce() {
  if (ntpSyncStarted) return;
  configTime(0, 0, NTP_PRIMARY_SERVER, NTP_SECONDARY_SERVER);
  ntpSyncStarted = true;
  Serial.println("[NTP] Sincronizacao do relogio iniciada (UTC).");
}

/**
 * @brief Retorna true quando o relógio já foi sincronizado por NTP (data posterior a 01/01/2024).
 */
bool isClockSynchronized() {
  return time(nullptr) >= NTP_VALID_EPOCH_MIN;
}

/**
 * @brief Escreve a data/hora atual em ISO 8601 UTC (ex.: 2026-11-10T17:32:05Z).
 * @return false se o relógio ainda não foi sincronizado (a leitura sai com timestamp null e ts_confiavel false — RN02).
 */
bool formatUtcTimestamp(char* buffer, size_t bufferSize) {
  if (!isClockSynchronized()) return false;
  const time_t now = time(nullptr);
  struct tm utcTime;
  gmtime_r(&now, &utcTime);
  return strftime(buffer, bufferSize, "%Y-%m-%dT%H:%M:%SZ", &utcTime) > 0;
}

/**
 * @brief Mantém a conexão Wi-Fi sem bloquear o loop (RF004): se a rede caiu, pede uma nova tentativa a cada
 *        WIFI_RECONNECT_INTERVAL_MS. WiFi.reconnect() retorna na hora e a associação ocorre em segundo plano.
 *        Ao conectar, inicia a sincronização do relógio por NTP.
 */
void maintainWifiConnection() {
  if (!isWifiConfigured()) return;

  if (WiFi.status() == WL_CONNECTED) {
    startNtpSyncOnce();
    return;
  }

  const unsigned long nowMs = millis();
  if (nowMs - lastWifiReconnectAttemptMs < WIFI_RECONNECT_INTERVAL_MS) return;
  lastWifiReconnectAttemptMs = nowMs;

  Serial.println("[WIFI] Sem conexao. Nova tentativa de reconexao em segundo plano...");
  WiFi.reconnect();
}

/**
 * @brief Escreve em buffer o tópico "<raiz>/<propriedade>/<device_id>/<sufixo>" (seção 3.3.5).
 *        O sufixo é a grandeza medida (vazao, corrente...) ou "status".
 */
void buildMqttTopic(char* buffer, size_t bufferSize, const char* suffix) {
  snprintf(buffer, bufferSize, "%s/%s/%s/%s", MQTT_TOPIC_ROOT, MQTT_PROPERTY_ID, DEVICE_ID, suffix);
}

// Valores de exemplo do secrets.example.h: enquanto estiverem no secrets.h, o broker é considerado não configurado
const char* const MQTT_HOST_PLACEHOLDER     = "SEU_BROKER_AQUI";
const char* const MQTT_USER_PLACEHOLDER     = "SEU_USUARIO_MQTT_AQUI";
const char* const MQTT_PASSWORD_PLACEHOLDER = "SUA_SENHA_MQTT_AQUI";

constexpr size_t TLS_ERROR_TEXT_BUFFER_SIZE = 100; // Texto do último erro do mbedTLS no log de falha de conexão

/**
 * @brief Indica se o broker foi preenchido em secrets.h: host não vazio e diferente do exemplo, e usuário e senha
 *        diferentes dos exemplos. Usuário e senha vazios são válidos (broker público de teste, sem autenticação).
 */
bool isMqttConfigured() {
  if (strlen(MQTT_HOST) == 0 || strcmp(MQTT_HOST, MQTT_HOST_PLACEHOLDER) == 0) return false;
  if (strcmp(MQTT_USER, MQTT_USER_PLACEHOLDER) == 0 || strcmp(MQTT_PASSWORD, MQTT_PASSWORD_PLACEHOLDER) == 0) return false;
  return true;
}

/**
 * @brief Traduz o estado da PubSubClient (mqttClient.state()) em um texto que aponta o que conferir. Os estados 4 e 5
 *        são os erros típicos de usuário, senha ou permissão ao configurar um broker novo, como o EMQX Cloud.
 */
const char* describeMqttState(int state) {
  switch (state) {
    case MQTT_CONNECTION_TIMEOUT:      return "o broker nao respondeu a tempo";
    case MQTT_CONNECTION_LOST:         return "conexao perdida";
    case MQTT_CONNECT_FAILED:          return "nao abriu a conexao: confira host, porta, rede, certificado (CA) e TLS";
    case MQTT_DISCONNECTED:            return "desconectado";
    case MQTT_CONNECTED:               return "conectado";
    case MQTT_CONNECT_BAD_PROTOCOL:    return "o broker nao aceita MQTT 3.1.1";
    case MQTT_CONNECT_BAD_CLIENT_ID:   return "client id rejeitado pelo broker";
    case MQTT_CONNECT_UNAVAILABLE:     return "servico MQTT do broker indisponivel";
    case MQTT_CONNECT_BAD_CREDENTIALS: return "usuario ou senha invalidos";
    case MQTT_CONNECT_UNAUTHORIZED:    return "nao autorizado: confira usuario, senha e permissoes no broker";
    default:                           return "estado desconhecido";
  }
}

/**
 * @brief Depois de uma falha de conexão com TLS, imprime o último erro do mbedTLS (certificado, nome do servidor,
 *        handshake). Sem isso a falha aparece só como "estado -2", sem indicar a causa.
 */
void printTlsFailureReason() {
  if (!MQTT_USE_TLS) return;

  char errorText[TLS_ERROR_TEXT_BUFFER_SIZE];
  const int errorCode = mqttSecureClient.lastError(errorText, sizeof(errorText));
  if (errorCode != 0) {
    serialPrintFormatted("[MQTT] Detalhe do TLS (codigo %d): %s\n", errorCode, errorText);
  }
}

/**
 * @brief Fecha o socket da sessão MQTT sem enviar DISCONNECT. Usada quando o Wi-Fi caiu: o pacote não chegaria ao
 *        broker, e uma saída "limpa" faria o broker descartar o Last Will. Com a conexão cortada, ele publica
 *        "offline" quando o keepalive vencer. A PubSubClient percebe o socket fechado na próxima chamada de connected().
 */
void abortMqttSession() {
  if (MQTT_USE_TLS) {
    mqttSecureClient.stop();
  } else {
    mqttPlainClient.stop();
  }
}

/**
 * @brief Escolhe e configura o transporte da PubSubClient. Com TLS, usa a CA de secrets.h quando existir para
 *        validar o broker; sem ela a conexão é criptografada, mas o servidor NÃO é validado (avisa no Serial).
 */
void configureMqttTransport() {
  if (!MQTT_USE_TLS) {
    mqttClient.setClient(mqttPlainClient);
    Serial.println("[MQTT] AVISO: TLS desligado (SECRET_MQTT_USE_TLS 0). Texto puro descumpre o RNF15: use so no plano B local.");
    return;
  }

#ifdef SECRET_MQTT_CA_CERT
  mqttSecureClient.setCACert(SECRET_MQTT_CA_CERT);
#else
  mqttSecureClient.setInsecure();
  Serial.println("[MQTT] AVISO: TLS sem validar o certificado do broker (defina SECRET_MQTT_CA_CERT em secrets.h).");
#endif
  mqttSecureClient.setHandshakeTimeout(MQTT_TLS_HANDSHAKE_TIMEOUT_S);
  mqttSecureClient.setConnectionTimeout(MQTT_TLS_IO_TIMEOUT_MS);
  mqttClient.setClient(mqttSecureClient);
}

/**
 * @brief Configura o cliente MQTT uma única vez: transporte, broker, tamanho do buffer, keepalive, timeout,
 *        client ID único (device_id + final do MAC, evita colisão em broker público) e tópico de status.
 */
void setupMqttClient() {
  uint8_t macAddress[MAC_ADDRESS_LENGTH];
  WiFi.macAddress(macAddress);
  snprintf(mqttClientId, sizeof(mqttClientId), "%s-%02X%02X%02X", DEVICE_ID, macAddress[MAC_NIC_FIRST_BYTE],
           macAddress[MAC_NIC_FIRST_BYTE + 1], macAddress[MAC_NIC_FIRST_BYTE + 2]);
  buildMqttTopic(mqttStatusTopic, sizeof(mqttStatusTopic), "status");
  buildMqttTopic(mqttCommandTopic, sizeof(mqttCommandTopic), MQTT_COMMAND_TOPIC_SUFFIX);

  configureMqttTransport();
  mqttClient.setCallback(onMqttMessageReceived);
  mqttClient.setServer(MQTT_HOST, MQTT_PORT);
  mqttClient.setBufferSize(MQTT_PACKET_BUFFER_SIZE);
  mqttClient.setKeepAlive(MQTT_KEEPALIVE_S);
  mqttClient.setSocketTimeout(MQTT_SOCKET_TIMEOUT_S);
}

/**
 * @brief Tenta abrir sessão no broker MQTT (OASIS MQTT 3.1.1 sobre TLS 1.2 — RFC 5246) registrando o
 *        Last Will and Testament (MQTT_STATUS_OFFLINE_PAYLOAD com retain) no tópico de status: se o nó
 *        perder alimentação ou conectividade abruptamente, o broker notifica a plataforma (RF043 / RN11).
 *        Quando conectado, assina o tópico de
 *        comandos (QoS 1) e só então publica MQTT_STATUS_ONLINE_PAYLOAD retido. A sessão é limpa, então a assinatura precisa ser
 *        refeita a cada conexão. Se a assinatura falhar, a conexão é desfeita para a próxima tentativa refazê-la,
 *        em vez de deixar o nó "online" mas surdo a comandos.
 *        Roda só dentro de mqttConnectTask, nunca no loop: o connect() com TLS bloqueia por vários segundos.
 * @return true se a sessão MQTT foi estabelecida com sucesso e o tópico de comandos foi assinado.
 */
bool connectToMqttBroker() {
  const bool useAuthentication = strlen(MQTT_USER) > 0;
  const bool connected = mqttClient.connect(mqttClientId,
                                            useAuthentication ? MQTT_USER : nullptr,
                                            useAuthentication ? MQTT_PASSWORD : nullptr,
                                            mqttStatusTopic,
                                            MQTT_LWT_QOS,
                                            MQTT_RETAIN_STATUS,
                                            MQTT_STATUS_OFFLINE_PAYLOAD);
  if (!connected) return false;

  // A PubSubClient não lê o SUBACK: true significa só que o pedido de assinatura foi enviado ao broker
  const bool subscribed = mqttClient.subscribe(mqttCommandTopic, MQTT_COMMAND_QOS);
  // Serial.printf e não serialPrintFormatted: o buffer estático dele é do loop, e aqui é a tarefa de conexão
  Serial.printf("[MQTT] Assinatura de comandos em %s (QoS %u): %s\n",
                mqttCommandTopic, (unsigned int)MQTT_COMMAND_QOS, subscribed ? "pedido enviado" : "FALHOU");
  if (!subscribed) {
    mqttClient.disconnect();
    return false;
  }

  mqttClient.publish(mqttStatusTopic, MQTT_STATUS_ONLINE_PAYLOAD, MQTT_RETAIN_STATUS);
  return true;
}

/**
 * @brief Sessão MQTT aberta? Use esta função em vez de mqttClient.connected(): enquanto a tarefa de conexão roda, o
 *        loop não pode tocar no mqttClient (connected() pode fechar o socket que a tarefa está usando).
 */
bool isMqttSessionUp() {
  return !mqttConnectInProgress && mqttClient.connected();
}

/**
 * @brief Tarefa (núcleo 0) que abre a sessão MQTT quando o loop pede (xTaskNotifyGive), para o handshake TLS não travar
 *        o loop. Devolve o resultado em mqttConnectSucceeded e libera o mqttClient zerando mqttConnectInProgress.
 */
void mqttConnectTask(void*) {
  for (;;) {
    ulTaskNotifyTake(pdTRUE, portMAX_DELAY);
    mqttConnectSucceeded  = connectToMqttBroker();
    mqttConnectInProgress = false;
  }
}

/**
 * @brief Cria a tarefa de conexão MQTT. Sem broker configurado não cria (economiza a pilha). Se faltar memória, avisa e
 *        o nó segue sem telemetria, gravando no SD normalmente.
 */
void startMqttConnectTask() {
  if (!isMqttConfigured()) return;
  const BaseType_t created = xTaskCreatePinnedToCore(mqttConnectTask, "mqttConnect", MQTT_CONNECT_TASK_STACK_BYTES, nullptr,
                                                     MQTT_CONNECT_TASK_PRIORITY, &mqttConnectTaskHandle, MQTT_CONNECT_TASK_CORE);
  if (created != pdPASS) {
    mqttConnectTaskHandle = nullptr;
    Serial.println("[MQTT] ERRO: sem memoria para a tarefa de conexao. Telemetria desligada; o restante do no segue normal.");
  }
}

/**
 * @brief Mantém a sessão MQTT sem travar o loop (RF006 / RNF04). Só tenta conectar com Wi-Fi ativo e respeita
 *        uma espera entre tentativas que começa em MQTT_RETRY_INITIAL_MS e dobra a cada falha até MQTT_RETRY_MAX_MS,
 *        contada do fim da tentativa anterior. A tentativa roda em mqttConnectTask: o loop só pede, segue medindo e,
 *        nas voltas seguintes, lê o resultado. Conectado, processa o keepalive com mqttClient.loop().
 *        Casos tratados: broker ainda com os valores de exemplo do secrets.h (avisa uma vez e não tenta conectar);
 *        Wi-Fi caído (encerra a sessão já inútil, sem DISCONNECT, e zera a espera para reconectar assim que a rede
 *        voltar); falha de conexão (explica o motivo do estado e, com TLS, o erro do certificado ou do handshake).
 */
void maintainMqttConnection() {
  static unsigned long waitBeforeNextAttemptMs = 0;
  static unsigned long nextBackoffMs           = MQTT_RETRY_INITIAL_MS;
  static bool          warnedNotConfigured     = false;
  static bool          attemptResultPending    = false; // Tentativa entregue à tarefa e ainda não registrada no Serial

  if (!isMqttConfigured()) {
    if (!warnedNotConfigured) {
      warnedNotConfigured = true;
      Serial.println("[MQTT] Broker nao configurado: preencha SECRET_MQTT_HOST, SECRET_MQTT_USER e SECRET_MQTT_PASSWORD no secrets.h. Telemetria desligada; o restante do no segue normal.");
    }
    return;
  }
  if (mqttConnectTaskHandle == nullptr || mqttConnectInProgress) return;

  if (attemptResultPending) {
    attemptResultPending     = false;
    lastMqttConnectAttemptMs = millis();
    if (mqttConnectSucceeded) {
      waitBeforeNextAttemptMs = 0;
      nextBackoffMs           = MQTT_RETRY_INITIAL_MS;
      serialPrintFormatted("[MQTT] Conectado! Status 'online' publicado em %s\n", mqttStatusTopic);
    } else {
      waitBeforeNextAttemptMs = nextBackoffMs;
      nextBackoffMs           = (nextBackoffMs * MQTT_RETRY_BACKOFF_FACTOR > MQTT_RETRY_MAX_MS)
                                  ? MQTT_RETRY_MAX_MS : nextBackoffMs * MQTT_RETRY_BACKOFF_FACTOR;
      const int failureState = mqttClient.state();
      serialPrintFormatted("[MQTT] Falha na conexao (estado=%d: %s). Nova tentativa em %lu s; leituras, LCD e SD seguem normais.\n",
                           failureState, describeMqttState(failureState), waitBeforeNextAttemptMs / MILLIS_PER_SECOND_UL);
      printTlsFailureReason();
    }
  }

  if (!wifiConnected) {
    if (isMqttSessionUp()) {
      abortMqttSession();
      Serial.println("[MQTT] Wi-Fi caiu: sessao encerrada sem DISCONNECT (o broker publica o Last Will 'offline'); reconecta quando a rede voltar.");
    }
    waitBeforeNextAttemptMs = 0;
    nextBackoffMs           = MQTT_RETRY_INITIAL_MS;
    return;
  }

  if (isMqttSessionUp()) {
    mqttClient.loop();
    return;
  }

  if (millis() - lastMqttConnectAttemptMs < waitBeforeNextAttemptMs) return;

  serialPrintFormatted("[MQTT] Conectando ao broker %s:%u (%s, client id %s) em segundo plano...\n",
                       MQTT_HOST, (unsigned int)MQTT_PORT, MQTT_USE_TLS ? "TLS" : "texto puro", mqttClientId);
  attemptResultPending  = true;
  mqttConnectInProgress = true;
  xTaskNotifyGive(mqttConnectTaskHandle);
}

/**
 * @brief Texto da qualidade da leitura usado no JSON (RF003).
 */
const char* readingQualityLabel(ReadingQuality quality) {
  switch (quality) {
    case QUALITY_VALID:   return "valida";
    case QUALITY_INVALID: return "invalida";
    default:              return "indisponivel";
  }
}

/**
 * @brief Reúne as leituras atuais de cada sensor no formato publicado, com unidade e qualidade.
 *        - sensor_id usa as referências da lista de materiais (Quadro 3): S3 = YF-S201, S2 = SCT-013-030,
 *          S5 = ZMPT101B, S1 = BMP280/BME280, S4 = HW-072, U1 = o próprio ESP32; potência e consumo são calculados
 *          com S2 e S5 (RF036).
 *        - Vibração: o HW-072 só indica se houve tremor, então o valor é a taxa de disparos em pulsos/s, não
 *          aceleração.
 *        - Umidade (10ª grandeza): decisão de escopo da POC — o protótipo físico final consolida o BMP280, que mede
 *          só temperatura. A medição física de umidade (BME280) fica como próximo passo, fora de escopo. Enquanto
 *          isso o firmware publica "umidade" como null com qualidade "indisponivel" (RN12, nunca 0), mantendo o
 *          contrato com mqttBridge.js e seed.sql pronto sem reprogramar o nó quando o BME280 for instalado.
 *        - O campo "grandeza" é também o último nível do tópico (jll/<propriedade>/<device_id>/<grandeza>).
 *        - Potência: o produto V_RMS x I_RMS é potência aparente, por isso a unidade é VA (RN03 / RF036).
 *        - Consumo: integrado no nó e publicado em kWh (RN03), assumindo fator de potência 1.
 *        - Tensão: sem rede AC aplicada ao ZMPT101B não há tensão medida (evaluateMainsVoltage devolve NAN);
 *          a leitura sai como indisponível (null), nunca como 220 V estimados (RF003 / RN12). Sem tensão medida,
 *          potência também é null e o consumo acumulado não é integrado.
 * @return Quantidade de leituras escritas em readings.
 */
size_t collectSensorReadings(SensorReading readings[MAX_PUBLISHED_READINGS]) {
  const ReadingQuality waterQuality  = waterSensorFault   ? QUALITY_INVALID : QUALITY_VALID;
  const ReadingQuality energyQuality = currentEnergyValid ? QUALITY_VALID   : QUALITY_INVALID;
  ReadingQuality voltageQuality      = QUALITY_VALID;
  if (!zmptModuleHealthy)        voltageQuality = QUALITY_INVALID;
  else if (!zmptMainsEnergized)  voltageQuality = QUALITY_UNAVAILABLE;

  ReadingQuality powerQuality = QUALITY_VALID;
  if (!currentEnergyValid || !zmptModuleHealthy) powerQuality = QUALITY_INVALID;
  else if (!currentPowerValid)                   powerQuality = QUALITY_UNAVAILABLE;

  size_t count = 0;
  readings[count++] = {"S3",    "vazao",             "L/min",    currentFlowRateLmin,  JSON_DECIMALS_FLOW_LMIN,  waterQuality};
  readings[count++] = {"S3",    "volume_acumulado",  "L",        totalWaterLiters,     JSON_DECIMALS_VOLUME_L,   QUALITY_VALID};
  readings[count++] = {"S2",    "corrente",          "A",        currentNominalAmps,   JSON_DECIMALS_CURRENT_A,  energyQuality};
  readings[count++] = {"S5",    "tensao",            "V",        currentMainsVoltageV, JSON_DECIMALS_VOLTAGE_V,  voltageQuality};
  readings[count++] = {"S2+S5", "potencia_aparente", "VA",       currentActivePowerW,  JSON_DECIMALS_POWER_VA,   powerQuality};
  readings[count++] = {"S2+S5", "consumo_acumulado", "kWh",      totalEnergyWh / WATTS_PER_KILOWATT, JSON_DECIMALS_ENERGY_KWH, QUALITY_VALID};
  readings[count++] = {"U1",    "rssi",              "dBm",      (float)wifiRssiDbm,   JSON_DECIMALS_RSSI_DBM,   QUALITY_VALID};
  readings[count++] = {"S1",    "temperatura",       "°C",       currentTemperatureC,  JSON_DECIMALS_TEMP_C,     temperatureQuality};
  readings[count++] = {"S1",    "umidade",           "%",        currentHumidityPct,   JSON_DECIMALS_HUMIDITY_PCT, humidityQuality};
  readings[count++] = {"S4",    "vibracao",          "pulsos/s", currentVibrationHz,   JSON_DECIMALS_VIBRATION_HZ, vibrationQuality};
  return count;
}

/**
 * @brief Monta o JSON de uma leitura com os campos obrigatórios da RN04 (device_id, sensor_id, grandeza, valor,
 *        unidade, timestamp e qualidade), mais origem (RN22), reenviada (RF024) e ts_confiavel (RN02).
 *        Leitura inválida ou indisponível vai com "valor": null, nunca 0 (RN12).
 * @param resent true quando o registro entra ou sai da fila offline de reenvio em RAM (RF024).
 * @return false se o JSON não coube no buffer.
 */
bool buildReadingJson(const SensorReading &reading, char* payload, size_t payloadSize, bool resent) {
  ReadingQuality quality = reading.quality;
  if (quality == QUALITY_VALID && !isfinite(reading.value)) quality = QUALITY_INVALID;

  char valueText[JSON_VALUE_TEXT_BUFFER_SIZE];
  if (quality == QUALITY_VALID) {
    snprintf(valueText, sizeof(valueText), "%.*f", (int)reading.decimals, reading.value);
  } else {
    snprintf(valueText, sizeof(valueText), "null");
  }

  char timestampText[JSON_TIMESTAMP_TEXT_BUFFER_SIZE];
  char utcTimestamp[UTC_TIMESTAMP_BUFFER_SIZE];
  const bool timestampReliable = formatUtcTimestamp(utcTimestamp, sizeof(utcTimestamp));
  if (timestampReliable) {
    snprintf(timestampText, sizeof(timestampText), "\"%s\"", utcTimestamp);
  } else {
    snprintf(timestampText, sizeof(timestampText), "null");
  }

  const int length = snprintf(payload, payloadSize,
    "{\"device_id\":\"%s\",\"sensor_id\":\"%s\",\"grandeza\":\"%s\",\"valor\":%s,\"unidade\":\"%s\","
    "\"timestamp\":%s,\"ts_confiavel\":%s,\"qualidade\":\"%s\",\"origem\":\"%s\",\"reenviada\":%s}",
    DEVICE_ID, reading.sensorId, reading.quantity, valueText, reading.unit,
    timestampText, timestampReliable ? "true" : "false",
    readingQualityLabel(quality), DATA_ORIGIN_LABEL, resent ? "true" : "false");

  return length > 0 && (size_t)length < payloadSize;
}

/**
 * @brief Drena até OFFLINE_MQTT_DRAIN_PER_CYCLE (5) mensagens retidas na fila RAM assim que o broker reconecta (RF024).
 *        Com as 10 grandezas do ciclo normal, a rajada máxima é de 15 msgs por ciclo: 50% de folga frente ao limite
 *        de 30 msgs/s por device_id do mqttBridge.js (MQTT_DEVICE_MAX_PER_SEC). Usa isMqttSessionUp() para respeitar
 *        o isolamento da tarefa mqttConnectTask no núcleo 0 (#222 + #223).
 */
void drainOfflineMqttQueue() {
  if (!isMqttSessionUp() || offlineMqttQueue.empty()) return;

  static char topic[MQTT_TOPIC_BUFFER_SIZE];
  static OfflineTelemetryQueue<OFFLINE_MQTT_QUEUE_CAPACITY, 24, MQTT_PAYLOAD_BUFFER_SIZE>::Entry pending;
  size_t drained = 0;

  while (drained < OFFLINE_MQTT_DRAIN_PER_CYCLE && offlineMqttQueue.peek(pending)) {
    buildMqttTopic(topic, sizeof(topic), pending.quantity);
    if (!mqttClient.publish(topic, pending.payload)) {
      ++mqttFailedPublishes;
      break;
    }
    offlineMqttQueue.pop();
    ++drained;
    ++mqttResentMessages;
    ++mqttPublishedMessages;
  }

  if (drained > 0) {
    serialPrintFormatted("[MQTT REENVIO] %lu leitura(s) drenada(s) da fila RAM (restantes: %lu).\n",
                         (unsigned long)drained, (unsigned long)offlineMqttQueue.size());
  }
}

/**
 * @brief A cada mqttPublishIntervalMs publica as 10 grandezas no broker MQTT.
 *        Quando o broker está configurado mas desconectado (ou se uma publicação falhar), retém os payloads em RAM
 *        com reenviada=true e reenvia automaticamente assim que isMqttSessionUp() volta (RF005/RF006/RF024 — #223).
 */
void publishReadingsIfDue() {
  if (!isMqttConfigured()) return;

  const unsigned long nowMs = millis();
  if (lastMqttPublishMs != 0 && nowMs - lastMqttPublishMs < mqttPublishIntervalMs) return;
  lastMqttPublishMs = nowMs;

  static char topic[MQTT_TOPIC_BUFFER_SIZE];
  static char payload[MQTT_PAYLOAD_BUFFER_SIZE];
  SensorReading readings[MAX_PUBLISHED_READINGS];
  const size_t readingCount = collectSensorReadings(readings);

  if (!isMqttSessionUp()) {
    size_t queuedNow = 0;
    for (size_t index = 0; index < readingCount; ++index) {
      if (buildReadingJson(readings[index], payload, sizeof(payload), true) &&
          offlineMqttQueue.push(readings[index].quantity, payload)) {
        ++queuedNow;
      }
    }
    serialPrintFormatted("[MQTT OFFLINE] %lu leituras retidas na fila RAM (%lu/%lu, descartadas=%lu).\n",
                         (unsigned long)queuedNow, (unsigned long)offlineMqttQueue.size(),
                         (unsigned long)offlineMqttQueue.capacity(), (unsigned long)offlineMqttQueue.droppedCount());
    return;
  }

  // Primeiro drena pendências retidas durante quedas anteriores de rede (RF024)
  drainOfflineMqttQueue();

  uint32_t publishedNow = 0;
  for (size_t index = 0; index < readingCount; ++index) {
    buildMqttTopic(topic, sizeof(topic), readings[index].quantity);

    const bool built = buildReadingJson(readings[index], payload, sizeof(payload), false);
    const bool published = built && mqttClient.publish(topic, payload);
    if (published) {
      ++publishedNow;
      ++mqttPublishedMessages;
    } else {
      ++mqttFailedPublishes;
      if (buildReadingJson(readings[index], payload, sizeof(payload), true)) {
        offlineMqttQueue.push(readings[index].quantity, payload);
      }
    }

    if (MQTT_LOG_PAYLOADS_TO_SERIAL) {
      Serial.print(published ? "[MQTT PUB] " : "[MQTT PUB FALHOU->FILA] ");
      Serial.print(topic);
      Serial.print(" ");
      Serial.println(payload);
    }
  }
  serialPrintFormatted("[MQTT] %lu/%lu leituras publicadas neste ciclo (fila RAM=%lu).\n",
                       (unsigned long)publishedNow, (unsigned long)readingCount,
                       (unsigned long)offlineMqttQueue.size());
}

// ----------------------------------------------------------------------------
// 9.1 COMANDOS REMOTOS RECEBIDOS POR MQTT (RF030 / RF031 / RN16 / RNF12 / RNF23)
// ----------------------------------------------------------------------------

// Nomes dos campos aceitos no JSON dos comandos
const char* const COMMAND_FIELD_NAME    = "comando";
const char* const COMMAND_FIELD_VALUE   = "valor";
const char* const COMMAND_FIELD_USER_ID = "user_id";

/** Indica se há alerta de água ativo: vazão em LENTO ou LIMITE_EXCEDIDO, com o sensor íntegro. */
bool isWaterAlertActive() {
  if (waterSensorFault) return false;
  return strcmp(currentWaterStatus, "LENTO") == 0 || strcmp(currentWaterStatus, "LIMITE_EXCEDIDO") == 0;
}

/** Indica se há alerta de energia ativo: sobrecarga acima de 16 A, com os sensores íntegros. */
bool isEnergyAlertActive() {
  return currentEnergyValid && strcmp(currentEnergyStatus, "ALERTA_SOBRECARGA") == 0;
}

/** Indica se existe algum alerta ativo que possa receber ciência (RN16). */
bool hasActiveAlert() {
  return isWaterAlertActive() || isEnergyAlertActive();
}

/**
 * @brief Desfaz a ciência quando o alerta termina: depois de ALERT_CLEAR_CYCLES ciclos normais seguidos
 *        (como a RN15), o "*" some do LCD. Se o alerta voltar antes disso, a contagem recomeça.
 *        Chamada uma vez por ciclo do loop, depois de atualizar os estados de água e energia.
 */
void updateAlertAcknowledgement() {
  if (!alertAcknowledged) return;

  if (hasActiveAlert()) {
    alertNormalCycles = 0;
    return;
  }

  if (++alertNormalCycles >= ALERT_CLEAR_CYCLES) {
    alertAcknowledged = false;
    alertNormalCycles = 0;
    serialPrintFormatted("[CIENCIA] Encerrada: alerta normalizado por %u ciclos seguidos (ciencia de '%s').\n",
                         (unsigned int)ALERT_CLEAR_CYCLES, acknowledgedByUserId);
  }
}

/**
 * @brief Registra a ciência do alerta (RN16): guarda quem viu e quando, liga o marcador do LCD, a mensagem
 *        temporária e uma confirmação de um ciclo no LED RGB (branco). Não apaga nem silencia o alerta: no próximo
 *        ciclo o LED volta a indicar a condição real.
 */
void registerAlertAcknowledgement(const char* userId) {
  alertAcknowledged = true;
  alertNormalCycles = 0;
  snprintf(acknowledgedByUserId, sizeof(acknowledgedByUserId), "%s", userId);
  if (!formatUtcTimestamp(acknowledgedAtText, sizeof(acknowledgedAtText))) {
    snprintf(acknowledgedAtText, sizeof(acknowledgedAtText), "uptime=%lus", (unsigned long)uptimeSecondsCounter);
  }

  ackOverlayActive    = true;
  ackOverlayStartedMs = millis();
  setRgbColorPwm(PWM_MAX_DUTY, PWM_MAX_DUTY, PWM_MAX_DUTY); // Branco por um ciclo: confirmação visual da ciência
}

/** Indica se o user_id tem de 1 a COMMAND_USER_ID_MAX_LENGTH caracteres entre a-z, 0-9, ponto, sublinhado e hífen. */
bool isValidUserId(const char* userId, size_t actualLength) {
  if (actualLength < 1 || actualLength > COMMAND_USER_ID_MAX_LENGTH) return false;
  for (size_t index = 0; index < actualLength; ++index) {
    const char c = userId[index];
    const bool allowed = (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c == '.' || c == '_' || c == '-';
    if (!allowed) return false;
  }
  return true;
}

/** Texto do motivo de rejeição, mostrado no Serial (sem acentos, como o restante do log). */
const char* commandResultDescription(CommandResult result) {
  switch (result) {
    case CMD_ACCEPTED:                       return "comando aceito";
    case CMD_ERR_EMPTY_PAYLOAD:              return "payload vazio";
    case CMD_ERR_PAYLOAD_TOO_LARGE:          return "payload maior que o limite";
    case CMD_ERR_MALFORMED_JSON:             return "JSON invalido ou fora do formato aceito";
    case CMD_ERR_DUPLICATE_FIELD:            return "campo repetido";
    case CMD_ERR_UNEXPECTED_FIELD:           return "campo nao previsto para este comando";
    case CMD_ERR_MISSING_FIELD:              return "campo obrigatorio ausente";
    case CMD_ERR_WRONG_FIELD_TYPE:           return "tipo de campo incorreto";
    case CMD_ERR_UNKNOWN_COMMAND:            return "comando desconhecido";
    case CMD_ERR_VALUE_OUT_OF_RANGE:         return "valor fora da faixa ou invalido";
    case CMD_ERR_NO_ACTIVE_ALERT:            return "nao ha alerta ativo para dar ciencia";
    case CMD_ERR_ALERT_ALREADY_ACKNOWLEDGED: return "alerta ja esta ciente";
    default:                                 return "erro desconhecido";
  }
}

/** Imprime no Serial o começo do payload recebido, trocando caracteres não imprimíveis por '?'. */
void printPayloadPreview(const uint8_t* data, size_t length) {
  const size_t shown = (length < COMMAND_LOG_PREVIEW_LENGTH) ? length : COMMAND_LOG_PREVIEW_LENGTH;
  for (size_t index = 0; index < shown; ++index) {
    const uint8_t c = data[index];
    Serial.write((c >= 0x20 && c <= 0x7E) ? c : (uint8_t)'?');
  }
  if (length > shown) Serial.print("...");
  Serial.println();
}

/** Avança o cursor sobre espaços em branco do JSON (espaço, tabulação, CR e LF). */
void skipJsonWhitespace(const char*& cursor) {
  while (*cursor == ' ' || *cursor == '\t' || *cursor == '\r' || *cursor == '\n') ++cursor;
}

/** Indica se o caractere pode iniciar um valor JSON (texto, número, true, false, null, lista ou objeto). */
bool looksLikeJsonValue(char c) {
  return c == '"' || c == '-' || (c >= '0' && c <= '9') || c == 't' || c == 'f' || c == 'n' || c == '[' || c == '{';
}

/**
 * @brief Lê um texto JSON sem escapes; o cursor deve estar na aspa de abertura e termina depois da aspa de fechamento.
 *        Copia no máximo destinationCapacity-1 caracteres e devolve em lengthOut o tamanho real do texto.
 * @return false se o texto for malformado: sem aspa de fechamento, com barra invertida, caractere de controle
 *         ou fora do ASCII imprimível.
 */
bool parseJsonString(const char*& cursor, char* destination, size_t destinationCapacity, size_t& lengthOut) {
  if (*cursor != '"') return false;
  ++cursor;

  lengthOut = 0;
  while (*cursor != '"') {
    const unsigned char c = (unsigned char)*cursor;
    if (c < 0x20 || c > 0x7E || c == '\\') return false; // inclui o fim da string ('\0') sem aspa de fechamento
    if (lengthOut < destinationCapacity - 1) destination[lengthOut] = (char)c;
    ++lengthOut;
    ++cursor;
  }
  ++cursor; // aspa de fechamento

  destination[(lengthOut < destinationCapacity - 1) ? lengthOut : destinationCapacity - 1] = '\0';
  return true;
}

/**
 * @brief Lê um inteiro JSON (com ou sem sinal, sem zeros à esquerda); o cursor deve estar no '-' ou no primeiro dígito.
 *        Mais de COMMAND_INTEGER_MAX_DIGITS dígitos saturam o valor, que então cai sempre fora de qualquer faixa.
 * @return CMD_ACCEPTED se leu um inteiro; CMD_ERR_WRONG_FIELD_TYPE se o número tem parte decimal ou expoente;
 *         CMD_ERR_MALFORMED_JSON se não for um número JSON válido.
 */
CommandResult parseJsonInteger(const char*& cursor, long& valueOut) {
  bool negative = false;
  if (*cursor == '-') {
    negative = true;
    ++cursor;
  }
  if (*cursor < '0' || *cursor > '9') return CMD_ERR_MALFORMED_JSON;
  if (*cursor == '0' && cursor[1] >= '0' && cursor[1] <= '9') return CMD_ERR_MALFORMED_JSON; // zero à esquerda

  long value = 0;
  size_t digits = 0;
  while (*cursor >= '0' && *cursor <= '9') {
    if (digits < COMMAND_INTEGER_MAX_DIGITS) value = value * DECIMAL_BASE + (*cursor - '0');
    ++digits;
    ++cursor;
  }
  if (digits > COMMAND_INTEGER_MAX_DIGITS) value = COMMAND_INTEGER_SATURATION;
  if (*cursor == '.' || *cursor == 'e' || *cursor == 'E') return CMD_ERR_WRONG_FIELD_TYPE;

  valueOut = negative ? -value : value;
  return CMD_ACCEPTED;
}

/**
 * @brief Lê o valor de um campo conhecido e o guarda em fields, verificando o tipo esperado:
 *        "comando" e "user_id" são texto; "valor" é inteiro. Campo desconhecido ou repetido é rejeitado.
 */
CommandResult parseCommandField(const char*& cursor, const char* key, size_t keyLength, CommandFields &fields) {
  if (keyLength > COMMAND_KEY_MAX_LENGTH) return CMD_ERR_UNEXPECTED_FIELD;

  if (strcmp(key, COMMAND_FIELD_NAME) == 0) {
    if (fields.hasCommandName) return CMD_ERR_DUPLICATE_FIELD;
    if (*cursor != '"') return looksLikeJsonValue(*cursor) ? CMD_ERR_WRONG_FIELD_TYPE : CMD_ERR_MALFORMED_JSON;
    if (!parseJsonString(cursor, fields.commandName, sizeof(fields.commandName), fields.commandNameLength)) {
      return CMD_ERR_MALFORMED_JSON;
    }
    fields.hasCommandName = true;
    return CMD_ACCEPTED;
  }

  if (strcmp(key, COMMAND_FIELD_USER_ID) == 0) {
    if (fields.hasUserId) return CMD_ERR_DUPLICATE_FIELD;
    if (*cursor != '"') return looksLikeJsonValue(*cursor) ? CMD_ERR_WRONG_FIELD_TYPE : CMD_ERR_MALFORMED_JSON;
    if (!parseJsonString(cursor, fields.userId, sizeof(fields.userId), fields.userIdLength)) {
      return CMD_ERR_MALFORMED_JSON;
    }
    fields.hasUserId = true;
    return CMD_ACCEPTED;
  }

  if (strcmp(key, COMMAND_FIELD_VALUE) == 0) {
    if (fields.hasValue) return CMD_ERR_DUPLICATE_FIELD;
    if (*cursor != '-' && (*cursor < '0' || *cursor > '9')) {
      return looksLikeJsonValue(*cursor) ? CMD_ERR_WRONG_FIELD_TYPE : CMD_ERR_MALFORMED_JSON;
    }
    const CommandResult numberResult = parseJsonInteger(cursor, fields.value);
    if (numberResult != CMD_ACCEPTED) return numberResult;
    fields.hasValue = true;
    return CMD_ACCEPTED;
  }

  return CMD_ERR_UNEXPECTED_FIELD;
}

/**
 * @brief Lê um comando em JSON plano, como {"comando":"intervalo_publicacao","valor":10}. Aceita só um objeto com
 *        os campos comando, valor e user_id, sem escapes, listas ou objetos aninhados, e sem texto depois do "}".
 *        Só interpreta a estrutura; as regras de cada comando ficam em executeCommand().
 * @param text Texto terminado em '\0' (copiado do payload, que a PubSubClient entrega sem terminador).
 */
CommandResult parseCommandPayload(const char* text, CommandFields &fields) {
  const char* cursor = text;
  skipJsonWhitespace(cursor);
  if (*cursor == '\0') return CMD_ERR_EMPTY_PAYLOAD;
  if (*cursor != '{') return CMD_ERR_MALFORMED_JSON;
  ++cursor;
  skipJsonWhitespace(cursor);

  if (*cursor == '}') {
    ++cursor; // objeto vazio: o campo "comando" ausente será apontado depois
  } else {
    while (true) {
      skipJsonWhitespace(cursor);
      char key[COMMAND_KEY_MAX_LENGTH + 1];
      size_t keyLength = 0;
      if (!parseJsonString(cursor, key, sizeof(key), keyLength)) return CMD_ERR_MALFORMED_JSON;

      skipJsonWhitespace(cursor);
      if (*cursor != ':') return CMD_ERR_MALFORMED_JSON;
      ++cursor;
      skipJsonWhitespace(cursor);

      const CommandResult fieldResult = parseCommandField(cursor, key, keyLength, fields);
      if (fieldResult != CMD_ACCEPTED) return fieldResult;

      skipJsonWhitespace(cursor);
      if (*cursor == ',') {
        ++cursor;
        continue;
      }
      if (*cursor == '}') {
        ++cursor;
        break;
      }
      return CMD_ERR_MALFORMED_JSON;
    }
  }

  skipJsonWhitespace(cursor);
  return (*cursor == '\0') ? CMD_ACCEPTED : CMD_ERR_MALFORMED_JSON;
}

/**
 * @brief Comando intervalo_publicacao (RF030): muda a cadência de publicação, de 1 a 60 s (RNF09), sem reiniciar.
 *        Só os campos "comando" e "valor" são aceitos. Valor inválido não altera o intervalo atual.
 */
CommandResult executeSetPublishIntervalCommand(const CommandFields &fields) {
  if (fields.hasUserId) return CMD_ERR_UNEXPECTED_FIELD;
  if (!fields.hasValue) return CMD_ERR_MISSING_FIELD;
  if (fields.value < PUBLISH_INTERVAL_MIN_S || fields.value > PUBLISH_INTERVAL_MAX_S) return CMD_ERR_VALUE_OUT_OF_RANGE;

  const unsigned long previousSeconds = mqttPublishIntervalMs / MILLIS_PER_SECOND_UL;
  mqttPublishIntervalMs = (unsigned long)fields.value * MILLIS_PER_SECOND_UL;
  serialPrintFormatted("[CMD OK] %s: publicacao a cada %ld s (antes: %lu s), sem reiniciar.\n",
                       COMMAND_SET_PUBLISH_INTERVAL, fields.value, previousSeconds);
  return CMD_ACCEPTED;
}

/**
 * @brief Comando ciencia_alerta (RF031 / RN16): registra que um técnico viu o alerta ativo. Só os campos "comando"
 *        e "user_id" são aceitos. Exige alerta ativo e ainda sem ciência; a ciência não apaga o alerta.
 */
CommandResult executeAcknowledgeAlertCommand(const CommandFields &fields) {
  if (fields.hasValue) return CMD_ERR_UNEXPECTED_FIELD;
  if (!fields.hasUserId) return CMD_ERR_MISSING_FIELD;
  if (!isValidUserId(fields.userId, fields.userIdLength)) return CMD_ERR_VALUE_OUT_OF_RANGE;
  if (!hasActiveAlert()) return CMD_ERR_NO_ACTIVE_ALERT;
  if (alertAcknowledged) return CMD_ERR_ALERT_ALREADY_ACKNOWLEDGED;

  registerAlertAcknowledgement(fields.userId);
  serialPrintFormatted("[CMD OK] %s por '%s' em %s | alertas ativos: agua=%s energia=%s\n",
                       COMMAND_ACKNOWLEDGE_ALERT, acknowledgedByUserId, acknowledgedAtText,
                       isWaterAlertActive() ? currentWaterStatus : "-",
                       isEnergyAlertActive() ? currentEnergyStatus : "-");
  return CMD_ACCEPTED;
}

/** Despacha o comando já lido para a função do seu nome; nome ausente ou desconhecido é rejeitado. */
CommandResult executeCommand(const CommandFields &fields) {
  if (!fields.hasCommandName) return CMD_ERR_MISSING_FIELD;
  if (fields.commandNameLength > COMMAND_NAME_MAX_LENGTH) return CMD_ERR_UNKNOWN_COMMAND;

  if (strcmp(fields.commandName, COMMAND_SET_PUBLISH_INTERVAL) == 0) return executeSetPublishIntervalCommand(fields);
  if (strcmp(fields.commandName, COMMAND_ACKNOWLEDGE_ALERT) == 0) return executeAcknowledgeAlertCommand(fields);
  return CMD_ERR_UNKNOWN_COMMAND;
}

/**
 * @brief Callback da PubSubClient para toda mensagem recebida nos tópicos assinados. Mantido curto e sem delay():
 *        copia o payload (que não vem terminado em '\0'), lê, executa e registra no Serial. Mensagem inválida é
 *        descartada e registrada com o motivo, sem alterar o intervalo nem a ciência. Roda dentro de
 *        mqttClient.loop(), no loop principal, e não publica nada (a PubSubClient não é reentrante).
 */
void onMqttMessageReceived(char* topic, uint8_t* payload, unsigned int length) {
  if (strcmp(topic, mqttCommandTopic) != 0) return;

  CommandResult result;
  if (length == 0) {
    result = CMD_ERR_EMPTY_PAYLOAD;
  } else if (length > COMMAND_PAYLOAD_MAX_LENGTH) {
    result = CMD_ERR_PAYLOAD_TOO_LARGE;
  } else if (memchr(payload, '\0', length) != nullptr) {
    result = CMD_ERR_MALFORMED_JSON; // um '\0' no meio esconderia o resto da mensagem da leitura
  } else {
    static char commandText[COMMAND_PAYLOAD_MAX_LENGTH + 1];
    memcpy(commandText, payload, length);
    commandText[length] = '\0';

    CommandFields fields;
    result = parseCommandPayload(commandText, fields);
    if (result == CMD_ACCEPTED) result = executeCommand(fields);
  }

  if (result == CMD_ACCEPTED) {
    ++commandsAccepted;
    return;
  }

  ++commandsRejected;
  serialPrintFormatted("[CMD REJEITADO] %s | payload (%u B): ", commandResultDescription(result), length);
  printPayloadPreview(payload, length);
}

// ============================================================================
// 10. CARTÃO MICROSD E FALLBACK EM BUFFER RAM (RF024 / RN17 / RNF06)
// ============================================================================

/**
 * @brief Inicializa o barramento SPI e monta o cartão MicroSD; recria o CSV conforme RESET_CSV_ON_BOOT
 *        e grava o cabeçalho quando o arquivo não existe. Retorna false se o cartão não estiver utilizável.
 */
bool initSdCard() {
  SPI.begin(PIN_SD_CLK, PIN_SD_MISO, PIN_SD_MOSI, PIN_SD_CS);

  if (!SD.begin(PIN_SD_CS, SPI, SD_SPI_FREQUENCY_HZ)) {
    Serial.println("[SD DIAGNOSTICO] Modulo MicroSD nao reconhecido no barramento SPI (P5,18,19,23).");
    Serial.println("  -> Acao RNF06: Buffer em Memoria RAM ativado sem interromper o sistema!");
    return false;
  }

  uint8_t cardType = SD.cardType();
  if (cardType == CARD_NONE) {
    Serial.println("[SD DIAGNOSTICO] Nenhum cartao MicroSD inserido no slot!");
    return false;
  }

  if (RESET_CSV_ON_BOOT && csvRowCount == 0) {
    if (SD.exists(SD_CSV_FILE)) SD.remove(SD_CSV_FILE);
  }

  if (!SD.exists(SD_CSV_FILE)) {
    File csv = SD.open(SD_CSV_FILE, FILE_WRITE);
    if (!csv) return false;
    csv.println(CSV_HEADER);
    csv.flush();
    csvFileBytes = csv.size();
    csv.close();
  } else {
    File existing = SD.open(SD_CSV_FILE, FILE_READ);
    if (existing) {
      csvFileBytes = existing.size();
      if (csvRowCount == 0) {
        // Leitura em bloco com teto de tempo + reset do watchdog: CSV grande não trava o setup().
        uint8_t  block[SD_CSV_COUNT_BLOCK_BYTES];
        uint32_t lineCount = 0;
        uint32_t bytesRead = 0;
        const unsigned long countStartMs = millis();
        bool countComplete = true;
        while (existing.available()) {
          esp_task_wdt_reset();
          if (millis() - countStartMs >= SD_CSV_COUNT_MAX_MS) {
            countComplete = false;
            break;
          }
          const int chunk = existing.read(block, sizeof(block));
          if (chunk <= 0) break;
          for (int i = 0; i < chunk; ++i) {
            if (block[i] == '\n') ++lineCount;
          }
          bytesRead += (uint32_t)chunk;
        }
        if (!countComplete && bytesRead > 0) {
          // Contagem interrompida pelo teto de tempo: extrapola pela proporção de bytes lidos (aproximação).
          lineCount = (uint32_t)(((uint64_t)lineCount * csvFileBytes) / bytesRead);
          Serial.println("[SD] CSV extenso: contagem de linhas aproximada para nao bloquear o boot.");
        }
        csvRowCount = (lineCount > 0) ? (lineCount - 1) : 0; // Desconta o cabeçalho CSV
      }
      existing.close();
    }
  }

  return true;
}

/**
 * @brief Escreve em buffer o valor com as casas decimais pedidas (as mesmas do JSON) ou deixa o campo vazio quando
 *        a leitura não é válida: no CSV, dado ausente fica como campo vazio, nunca como zero (RN12).
 */
void formatOptionalCsvValue(char* buffer, size_t bufferSize, bool valid, float value, uint8_t decimals) {
  if (valid && isfinite(value)) {
    snprintf(buffer, bufferSize, "%.*f", (int)decimals, value);
  } else {
    buffer[0] = '\0';
  }
}

/**
 * @brief Acrescenta uma linha de telemetria ao CSV do cartão. Sem cartão, retém a linha real no buffer
 *        circular em RAM (offlineCsvQueue) e drena automaticamente ao remontar o cartão (RNF06 — Card #223).
 *        Com água, energia ou tensão indisponíveis, os campos ficam vazios (RN12).
 */
bool appendSensorRowToCsv(uint32_t uptimeSec) {
  static uint32_t lastSdRetrySec = 0;

  uint32_t nextRow = csvRowCount + (uint32_t)offlineCsvQueue.size() + 1;

  // Vazão, corrente, tensão, potência, ambiente e vibração só vão preenchidas quando válidas (RN12)
  char flowText[CSV_FIELD_BUFFER_SIZE];
  char currentText[CSV_FIELD_BUFFER_SIZE];
  char voltageText[CSV_FIELD_BUFFER_SIZE];
  char powerText[CSV_FIELD_BUFFER_SIZE];
  char tempText[CSV_FIELD_BUFFER_SIZE];
  char humText[CSV_FIELD_BUFFER_SIZE];
  char vibText[CSV_FIELD_BUFFER_SIZE];
  const bool voltageValid = zmptModuleHealthy && zmptMainsEnergized && isfinite(currentMainsVoltageV);
  formatOptionalCsvValue(flowText, sizeof(flowText), !waterSensorFault, currentFlowRateLmin, JSON_DECIMALS_FLOW_LMIN);
  formatOptionalCsvValue(currentText, sizeof(currentText), currentEnergyValid, currentNominalAmps, JSON_DECIMALS_CURRENT_A);
  formatOptionalCsvValue(voltageText, sizeof(voltageText), voltageValid, currentMainsVoltageV, JSON_DECIMALS_VOLTAGE_V);
  formatOptionalCsvValue(powerText, sizeof(powerText), currentPowerValid, currentActivePowerW, JSON_DECIMALS_POWER_VA);
  formatOptionalCsvValue(tempText, sizeof(tempText), temperatureQuality == QUALITY_VALID, currentTemperatureC, JSON_DECIMALS_TEMP_C);
  formatOptionalCsvValue(humText, sizeof(humText), humidityQuality == QUALITY_VALID, currentHumidityPct, JSON_DECIMALS_HUMIDITY_PCT);
  formatOptionalCsvValue(vibText, sizeof(vibText), vibrationQuality == QUALITY_VALID, currentVibrationHz, JSON_DECIMALS_VIBRATION_HZ);

  // Buffer estático: o printf do core aloca no heap quando a linha passa de 64 bytes
  static char csvRowBuffer[CSV_ROW_BUFFER_SIZE];
  snprintf(csvRowBuffer, sizeof(csvRowBuffer), "%lu,%s,%s,%lu,%s,%.3f,%s,%.3f,%s,%s,%s,%.4f,%s,%s,%ld,%s,%s,%s,%s\n",
           (unsigned long)nextRow, DEVICE_ID, DATA_ORIGIN_LABEL, (unsigned long)uptimeSec,
           flowText, totalWaterLiters, currentWaterStatus,
           currentSctOffsetVolts, currentText, voltageText,
           powerText, totalEnergyWh, currentEnergyStatus,
           wifiQualityLabel, (long)wifiRssiDbm,
           tempText, humText, vibText, currentVibrationStatus);

  if (!sdCardReady) {
    if (uptimeSec - lastSdRetrySec >= SD_RETRY_INTERVAL_S) {
      lastSdRetrySec = uptimeSec;
      sdCardReady = initSdCard();
    }
    if (!sdCardReady) {
      lastSdWriteOk = false;
      offlineCsvQueue.push(csvRowBuffer);
      ramBufferedRows = (uint32_t)offlineCsvQueue.size();
      return false;
    }
  }

  File csv = SD.open(SD_CSV_FILE, FILE_APPEND);
  if (!csv) {
    sdCardReady   = false;
    lastSdWriteOk = false;
    offlineCsvQueue.push(csvRowBuffer);
    ramBufferedRows = (uint32_t)offlineCsvQueue.size();
    return false;
  }

  // Primeiro grava no SD as linhas que ficaram retidas em RAM durante ausência do cartão
  while (const char* pendingRow = offlineCsvQueue.peek()) {
    csv.print(pendingRow);
    offlineCsvQueue.pop();
    ++csvRowCount;
  }

  csv.print(csvRowBuffer);
  csv.flush();
  csvFileBytes    = csv.size();
  csv.close();
  ++csvRowCount;
  ramBufferedRows = (uint32_t)offlineCsvQueue.size();
  lastSdWriteOk   = true;
  return true;
}

// ============================================================================
// 11. RENDERIZAÇÃO ESTÁTICA E ÚNICA DAS 4 TELAS NO LCD 16x2 (RNF03)
//     (As telas NUNCA mudam sozinhas: só trocam ao apertar o botão no GPIO 32!)
// ============================================================================

/**
 * @brief Retorna a abreviação de 4 caracteres da classificação do sinal Wi-Fi para caber nas 16 colunas do LCD.
 */
const char* getShortWifiQualityLabel() {
  if (strcmp(wifiQualityLabel, "Estavel") == 0)  return "Estv";
  if (strcmp(wifiQualityLabel, "Instavel") == 0) return "Inst";
  if (strcmp(wifiQualityLabel, "Critico") == 0)  return "Crit";
  return "Desc";
}

/**
 * @brief Tela 0 (Estática): exibe na linha 0 o estado do Wi-Fi, a classificação abreviada e o RSSI (dBm),
 *        e na linha 1 o estado da conexão com o broker MQTT e o tempo decorrido (em segundos) desde a
 *        última publicação bem-sucedida (RF039, RN24, RNF03).
 */
void formatWifiScreen(char* line0, char* line1) {
  if (wifiConnected) {
    snprintf(line0, LCD_LINE_BUFFER_SIZE, "WiFi:%-4s%4lddBm", getShortWifiQualityLabel(), (long)wifiRssiDbm);
  } else {
    snprintf(line0, LCD_LINE_BUFFER_SIZE, "WiFi Desconect. ");
  }

  const bool brokerConnected = isMqttSessionUp();
  const bool hasPublished    = (lastMqttPublishMs > 0);
  unsigned long elapsedSec   = hasPublished ? ((millis() - lastMqttPublishMs) / MILLIS_PER_SECOND_UL) : 0UL;
  if (elapsedSec > LCD_ELAPSED_SECONDS_MAX) elapsedSec = LCD_ELAPSED_SECONDS_MAX;

  if (brokerConnected) {
    if (hasPublished) {
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "MQTT:OK Pub:%3lus", elapsedSec);
    } else {
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "MQTT:OK Pub: --s");
    }
  } else {
    if (hasPublished) {
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "MQTT:OFF P:%4lus", elapsedSec);
    } else if (wifiConnected) {
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "MQTT:OFF S/Pub  ");
    } else {
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "MQTT:OFF SemRede");
    }
  }
}

/**
 * @brief Tela 1 (Estática): sensor de água YF-S201 (vazão em L/m e consumo acumulado em L).
 */
void formatWaterScreen(char* line0, char* line1) {
  if (waterSensorFault) {
    snprintf(line0, LCD_LINE_BUFFER_SIZE, "ERRO AGUA (P25)!");
    snprintf(line1, LCD_LINE_BUFFER_SIZE, "Ruido/Fio Solto!");
  } else {
    const char* waterShortLabel = (strcmp(currentWaterStatus, "LIMITE_EXCEDIDO") == 0) ? "LIMITE_EXC" : currentWaterStatus;
    const bool waterAlertAcknowledged = alertAcknowledged && isWaterAlertActive();
    char waterLabelBuffer[WATER_LABEL_BUFFER_SIZE];
    snprintf(waterLabelBuffer, sizeof(waterLabelBuffer), "%s%s", waterShortLabel, waterAlertAcknowledged ? "*" : "");
    snprintf(line0, LCD_LINE_BUFFER_SIZE, "Agua:%-11s", waterLabelBuffer); // "*" = alerta ciente (RF031)
    snprintf(line1, LCD_LINE_BUFFER_SIZE, "V:%4.1fL/m C:%3.1fL", currentFlowRateLmin, totalWaterLiters);
  }
}

/**
 * @brief Mensagem de erro da Tela 2 (Energia) para cada código de falha elétrica do SCT-013 / LM358_V3.
 */
void formatEnergyFaultScreen(SensorFaultCode fault, char* line0, char* line1) {
  switch (fault) {
    case FAULT_SCT_SHORT_GND:
      snprintf(line0, LCD_LINE_BUFFER_SIZE, "ERRO P34:SOLTO/0");
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "Checar SCT e 10k");
      break;
    case FAULT_SCT_SHORT_VCC:
      snprintf(line0, LCD_LINE_BUFFER_SIZE, "ERRO P34:CURTO3V");
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "Checar GND do R5");
      break;
    case FAULT_SCT_BAD_BIAS:
      snprintf(line0, LCD_LINE_BUFFER_SIZE, "ERRO P34:%4.2fV  ", currentSctOffsetVolts);
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "Ajustar 2x 10k  ");
      break;
    case FAULT_SCT_CLIPPED:
      snprintf(line0, LCD_LINE_BUFFER_SIZE, "ALERTA SCT CLIP!");
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "Checar Plugue P2");
      break;
    case FAULT_ZMPT_SHORT_VCC:
      snprintf(line0, LCD_LINE_BUFFER_SIZE, "ERRO P35:CURTO3V");
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "Checar LM358 OUT");
      break;
    default:
      snprintf(line0, LCD_LINE_BUFFER_SIZE, "ERRO SENS ENERG!");
      snprintf(line1, LCD_LINE_BUFFER_SIZE, "Checar P34 e P35");
      break;
  }
}

/**
 * @brief Tela 2 (Estática): fusão SCT-013 (corrente, A) + LM358_V3 (tensão, V) -> potência (W) e consumo (Wh).
 *        Linha 0: status + consumo acumulado em Wh. Linha 1: tensão, corrente e potência.
 */
void formatEnergyScreen(char* line0, char* line1) {
  if (currentEnergyFault != FAULT_NONE) {
    formatEnergyFaultScreen(currentEnergyFault, line0, line1);
    return;
  }

  const char* energyShortLabel = "NORM";
  if (strcmp(currentEnergyStatus, "PARADO") == 0) energyShortLabel = "PARA";
  else if (strcmp(currentEnergyStatus, "ALERTA_SOBRECARGA") == 0) {
    // O rótulo tem 4 colunas e a linha toda está ocupada: "SOB*" = sobrecarga com alerta ciente (RF031)
    energyShortLabel = alertAcknowledged ? "SOB*" : "SOBR";
  }

  snprintf(line0, LCD_LINE_BUFFER_SIZE, "E:%-4s C:%5.2fWh", energyShortLabel, totalEnergyWh);
  if (zmptModuleHealthy && zmptMainsEnergized && isfinite(currentMainsVoltageV) && currentPowerValid) {
    snprintf(line1, LCD_LINE_BUFFER_SIZE, "%3.0fV %4.2fA %4dW",
             currentMainsVoltageV, currentNominalAmps, (int)roundf(currentActivePowerW));
  } else {
    // Sem tensão AC medida: exibe "---V" e "---W" para diferenciar de 127V/220V reais (RN12 — Card #223)
    snprintf(line1, LCD_LINE_BUFFER_SIZE, "---V %4.2fA ---W ", currentNominalAmps);
  }
}

/**
 * @brief Tela 3 (Estática): status do cartão MicroSD SPI ou do contador de buffer em RAM.
 */
void formatSdScreen(char* line0, char* line1) {
  if (sdCardReady && lastSdWriteOk) {
    float fileSizeKb = csvFileBytes / BYTES_PER_KILOBYTE;
    snprintf(line0, LCD_LINE_BUFFER_SIZE, "SD:OK Gravando1s");
    snprintf(line1, LCD_LINE_BUFFER_SIZE, "Reg:#%03lu %5.1fKB", (unsigned long)csvRowCount, fileSizeKb);
  } else {
    snprintf(line0, LCD_LINE_BUFFER_SIZE, "SD:ERRO SemCabo!");
    snprintf(line1, LCD_LINE_BUFFER_SIZE, "RAM:#%03lu P5..P23", (unsigned long)ramBufferedRows);
  }
}

/**
 * @brief Tela 4 (Estática): Temperatura e Umidade (BME280) na linha 0 e Vibração (HW-072 P27) na linha 1.
 */
void formatEnvScreen(char* line0, char* line1) {
  char tempStr[8];
  char humStr[8];
  if (temperatureQuality == QUALITY_VALID) snprintf(tempStr, sizeof(tempStr), "%4.1fC", currentTemperatureC);
  else snprintf(tempStr, sizeof(tempStr), "--.-C");

  if (humidityQuality == QUALITY_VALID) snprintf(humStr, sizeof(humStr), "%4.1f%%", currentHumidityPct);
  else snprintf(humStr, sizeof(humStr), "--.-%%");

  snprintf(line0, LCD_LINE_BUFFER_SIZE, "T:%-5s U:%-5s ", tempStr, humStr);

  if (vibrationQuality != QUALITY_VALID) {
    snprintf(line1, LCD_LINE_BUFFER_SIZE, "Vib:ERRO (P27)! ");
  } else {
    const char* vibShort = "NORM";
    if (strcmp(currentVibrationStatus, "VIBRACAO_ALTA") == 0)      vibShort = "ALTA";
    else if (strcmp(currentVibrationStatus, "VIBRACAO_LEVE") == 0) vibShort = "LEVE";
    snprintf(line1, LCD_LINE_BUFFER_SIZE, "Vib:%-4s %5.1fHz", vibShort, currentVibrationHz);
  }
}

/**
 * @brief Desenha no LCD a tela do modo atual. Têm prioridade o alerta de botão preso em GND e, por
 *        ACK_OVERLAY_DURATION_MS depois de um comando de ciência, a mensagem "CIENCIA ALERTA" com o user_id.
 */
void renderCurrentLcdScreen() {
  char line0[LCD_LINE_BUFFER_SIZE];
  char line1[LCD_LINE_BUFFER_SIZE];

  if (buttonStuckLowFault) {
    lcd.setCursor(0, 0);
    lcd.print("ALERTA P32:CURTO");
    lcd.setCursor(0, 1);
    lcd.print("Botao Preso GND!");
    return;
  }

  if (ackOverlayActive) {
    if (millis() - ackOverlayStartedMs < ACK_OVERLAY_DURATION_MS) {
      snprintf(line0, sizeof(line0), "CIENCIA ALERTA  ");
      snprintf(line1, sizeof(line1), "por %-12.12s", acknowledgedByUserId);
      lcd.setCursor(0, 0);
      lcd.print(line0);
      lcd.setCursor(0, 1);
      lcd.print(line1);
      return;
    }
    ackOverlayActive = false;
  }

  switch (currentDisplayMode) {
    case MODE_WIFI:   formatWifiScreen(line0, line1);   break;
    case MODE_WATER:  formatWaterScreen(line0, line1);  break;
    case MODE_ENERGY: formatEnergyScreen(line0, line1); break;
    case MODE_SD:     formatSdScreen(line0, line1);     break;
    case MODE_ENV:    formatEnvScreen(line0, line1);    break;
  }

  lcd.setCursor(0, 0);
  lcd.print(line0);
  lcd.setCursor(0, 1);
  lcd.print(line1);
}

// ============================================================================
// 12. SEQUÊNCIA DE SETUP ESTÁTICA CONTROLADA PELO BOTÃO NO GPIO 32
// ============================================================================

/**
 * @brief true enquanto a tela atual do boot ainda pode esperar (stepLimitMs contados de stepStartMs).
 */
bool hasBootStepTimeLeft(unsigned long stepStartMs, unsigned long stepLimitMs) {
  return millis() - stepStartMs < stepLimitMs;
}

/**
 * @brief Passo de espera do boot: alimenta o watchdog (no modo diagnóstico uma tela pode esperar até 60 s) e dorme.
 */
void bootWaitPollInterval() {
  esp_task_wdt_reset();
  delay(BUTTON_POLL_INTERVAL_MS);
}

/**
 * @brief Modo diagnóstico do boot: o técnico segura o botão ao ligar e solta antes de BUTTON_STUCK_LOW_TIMEOUT_MS.
 *        Botão solto ao ligar é boot normal; preso por mais tempo é curto com o GND, e o boot segue normal também.
 */
bool isDiagnosticBootRequested() {
  if (digitalRead(PIN_BTN_MODE) == HIGH) return false;

  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Modo Diagnostico");
  lcd.setCursor(0, 1);
  lcd.print("Solte o botao   ");

  const unsigned long holdStartMs = millis();
  while (digitalRead(PIN_BTN_MODE) == LOW && millis() - holdStartMs < BUTTON_STUCK_LOW_TIMEOUT_MS) {
    bootWaitPollInterval();
  }
  if (digitalRead(PIN_BTN_MODE) == LOW) {
    Serial.println("[BOOT] Botao GPIO 32 preso em LOW: segue o boot normal, sem modo diagnostico.");
    return false;
  }
  return true;
}

/**
 * @brief Exibe uma tela do setup no LCD e espera o clique no GPIO 32, mas com limite: no boot normal a tela avança
 *        sozinha depois de BOOT_STEP_AUTO_ADVANCE_MS (o clique só adianta); no modo diagnóstico espera o clique por
 *        até BOOT_STEP_DIAGNOSTIC_MAX_MS. Assim o nó nunca fica parado no boot depois de uma queda de energia.
 */
void showStaticSetupStepAndWaitButton(const char* firstLine, const char* secondLine, const char* stepNameSerial) {
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print(firstLine);
  lcd.setCursor(0, 1);
  lcd.print(secondLine);

  const unsigned long stepLimitMs = bootDiagnosticMode ? BOOT_STEP_DIAGNOSTIC_MAX_MS : BOOT_STEP_AUTO_ADVANCE_MS;
  const unsigned long stepStartMs = millis();
  Serial.printf("%s -> [Avanca com clique no Botao GPIO 32 ou sozinho em %lu s]\n",
                stepNameSerial, stepLimitMs / MILLIS_PER_SECOND_UL);

  // Garante que o botão esteja solto antes de armar a espera do próximo clique
  while (digitalRead(PIN_BTN_MODE) == LOW && hasBootStepTimeLeft(stepStartMs, stepLimitMs)) {
    bootWaitPollInterval();
  }
  delay(BUTTON_ARM_SETTLE_MS);
  bootStepClicked = false;

  // Fica estático na tela até o clique no GPIO 32 ou até acabar o tempo da tela
  while (!bootStepClicked && hasBootStepTimeLeft(stepStartMs, stepLimitMs)) {
    if (digitalRead(PIN_BTN_MODE) == LOW) {
      delay(BUTTON_DEBOUNCE_MS); // debounce simples
      if (digitalRead(PIN_BTN_MODE) == LOW) {
        bootStepClicked = true;
        break;
      }
    }
    bootWaitPollInterval();
  }

  // Aguarda soltar o botão para não pular duas telas seguidas (a próxima tela também espera soltar)
  while (digitalRead(PIN_BTN_MODE) == LOW && hasBootStepTimeLeft(stepStartMs, stepLimitMs)) {
    bootWaitPollInterval();
  }
  delay(BUTTON_RELEASE_SETTLE_MS);
}

/**
 * @brief Etapa 1/5 do boot: boas-vindas ao técnico com acionamento do LED Verde (RF042 / RNF03).
 */
void runWelcomeBootStep() {
  setLedGreenColor();
  showStaticSetupStepAndWaitButton(
    "Ola, Tecnico!   ",
    "Click P32 p/Prox",
    "[SETUP 1/5] Boas-vindas (LED Verde)"
  );
}

/**
 * @brief Etapa 2/5 do boot: diagnóstico do cartão MicroSD SPI nos GPIOs 5, 18, 19 e 23 (RF040 / RF042).
 */
void runSdBootStep() {
  sdCardReady = initSdCard();
  if (sdCardReady) {
    setLedGreenColor();
    showStaticSetupStepAndWaitButton(
      "1.Cartao SD: OK!",
      "FAT32 Pronto! > ",
      "[SETUP 2/5] Cartao MicroSD: OK"
    );
  } else {
    setLedRedColor();
    showStaticSetupStepAndWaitButton(
      "1.SD: NAO DETECT",
      "RAM Ativa (P32>)",
      "[SETUP 2/5] Cartao MicroSD ausente -> Buffer RAM ativado"
    );
  }
}

/**
 * @brief Etapa 3/5 do boot: verificação do sensor de vazão de água YF-S201 no GPIO 25 (RF036 / RF042).
 */
void runWaterBootStep() {
  setLedYellowColor();
  showStaticSetupStepAndWaitButton(
    "2.Agua YF-S201  ",
    "Pino 25: OK!  > ",
    "[SETUP 3/5] Sensor de Agua YF-S201 (GPIO 25): OK"
  );
}

/**
 * @brief Etapa 4/5 do boot: aferição da polarização DC de 1,65 V dos sensores de energia SCT-013 (GPIO 34)
 *        e AC_Voltage_LM358_V3 / ZMPT101B (GPIO 35) (RF036 / RF042 / RNF21).
 */
void runEnergyBootStep() {
  uint32_t sctBootMv  = analogReadMilliVolts(PIN_SCT_CURRENT);
  uint32_t zmptBootMv = analogReadMilliVolts(PIN_ZMPT_VOLTAGE);
  char enerBootLine1[LCD_LINE_BUFFER_SIZE];
  snprintf(enerBootLine1, sizeof(enerBootLine1), "34:%3.1fV  35:%3.1fV",
           sctBootMv / MILLIVOLTS_PER_VOLT, zmptBootMv / MILLIVOLTS_PER_VOLT);

  if (sctBootMv >= SCT_BIAS_MIN_OK_MV && sctBootMv <= SCT_BIAS_MAX_OK_MV && zmptBootMv <= ZMPT_SHORT_VCC_MIN_MV) {
    setLedGreenColor();
    showStaticSetupStepAndWaitButton(
      "3.SCT+LM358: OK!",
      enerBootLine1,
      "[SETUP 4/5] Sensores de Energia SCT-013 (P34) e LM358_V3 (P35): OK"
    );
  } else {
    setLedRedColor();
    showStaticSetupStepAndWaitButton(
      "3.ERRO ENERGIA! ",
      enerBootLine1,
      "[SETUP 4/5] Alerta de polarizacao/curto nos pinos P34/P35"
    );
  }
}

/**
 * @brief Etapa 5/5 do boot: módulo Wi-Fi e RSSI (IEEE 802.11). Tenta conectar com o SSID de secrets.h
 *        e mostra o estado real da conexão. Sem rede, o nó segue em modo offline e o loop continua
 *        tentando reconectar (RF004); nenhum valor de sinal é assumido.
 */
void runWifiBootStep() {
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("4.Modulo WiFi   ");
  lcd.setCursor(0, 1);
  lcd.print("Conectando...   ");

  WiFi.mode(WIFI_STA);
  if (isWifiConfigured()) {
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
    unsigned long startWait = millis();
    while (WiFi.status() != WL_CONNECTED && (millis() - startWait) < WIFI_CONNECT_TIMEOUT_MS) {
      delay(WIFI_CONNECT_POLL_MS);
    }
  }
  validateAndMeasureWifi();
  lastWifiReconnectAttemptMs = millis();

  if (wifiConnected) {
    startNtpSyncOnce();
    char wifiBootLine1[LCD_LINE_BUFFER_SIZE];
    snprintf(wifiBootLine1, sizeof(wifiBootLine1), "OK! %4lddBm P32>", (long)wifiRssiDbm);
    setLedBlueColor();
    showStaticSetupStepAndWaitButton(
      "4.WiFi Validado!",
      wifiBootLine1,
      "[SETUP 5/5] Modulo Wi-Fi conectado"
    );
  } else {
    setLedRedColor();
    showStaticSetupStepAndWaitButton(
      isWifiConfigured() ? "4.WiFi: SEM REDE" : "4.WiFi SEM SSID ",
      "Modo offline P32",
      "[SETUP 5/5] Wi-Fi nao conectado -> operacao offline; o loop tentara reconectar"
    );
  }
}

/**
 * @brief Executa o Login e Autodiagnóstico: no boot normal cada tela avança sozinha (o clique no GPIO 32 adianta);
 *        no modo diagnóstico cada tela espera o clique, com limite (showStaticSetupStepAndWaitButton).
 */
void runBootDiagnosticsSequence() {
  inBootSequence = true;

  Serial.println("\n====================================================================================");
  if (bootDiagnosticMode) {
    Serial.printf("   MODO DIAGNOSTICO: CADA TELA ESPERA O CLIQUE NO BOTAO (GPIO 32), NO MAXIMO %lu s\n",
                  BOOT_STEP_DIAGNOSTIC_MAX_MS / MILLIS_PER_SECOND_UL);
  } else {
    Serial.printf("   SETUP AUTOMATICO: CADA TELA AVANCA SOZINHA EM %lu s (O CLIQUE NO GPIO 32 ADIANTA)\n",
                  BOOT_STEP_AUTO_ADVANCE_MS / MILLIS_PER_SECOND_UL);
  }
  Serial.println("====================================================================================");

  runWelcomeBootStep();
  runSdBootStep();
  runWaterBootStep();
  runEnergyBootStep();
  runWifiBootStep();

  // Finaliza o modo de boot e entra nas 5 telas estáticas de monitoramento
  portENTER_CRITICAL(&isrStateMux);
  inBootSequence     = false;
  modeChangedFlag    = false;
  currentDisplayMode = MODE_WIFI;
  portEXIT_CRITICAL(&isrStateMux);
  renderCurrentLcdScreen();
  Serial.println("[SISTEMA PRONTO] Telas estaticas ativas! Aperte o botao no GPIO 32 para trocar entre Wi-Fi, Agua, Energia, SD e Ambiente/Vibracao.");
}

// ============================================================================
// 13. SETUP E LOOP PRINCIPAL
// ============================================================================

/**
 * @brief Calcula a vazão instantânea (L/min) e o volume acumulado (L) a partir dos pulsos contados na ISR
 *        do GPIO 25, e sinaliza ruído/fio solto quando a contagem passa de WATER_NOISE_MAX_PULSES.
 * @return Segundos decorridos desde o último cálculo (reaproveitados na integração de energia).
 */
float updateWaterMeasurement() {
  unsigned long nowMs = millis();
  float elapsedSec = (nowMs - lastWaterCalcMs) / MILLIS_PER_SECOND;
  if (elapsedSec <= 0.0f) elapsedSec = 1.0f;
  lastWaterCalcMs = nowMs;

  portENTER_CRITICAL(&isrStateMux);
  uint32_t pulses = waterPulseCount;
  waterPulseCount = 0;
  portEXIT_CRITICAL(&isrStateMux);

  if (pulses > WATER_NOISE_MAX_PULSES) {
    waterSensorFault    = true;
    currentFlowRateLmin = 0.0f;
  } else {
    waterSensorFault    = false;
    float deltaLiters   = pulses / PULSES_PER_LITER;
    currentFlowRateLmin = (deltaLiters / elapsedSec) * SECONDS_PER_MINUTE;
    totalWaterLiters   += deltaLiters;
  }
  return elapsedSec;
}

/**
 * @brief Diagnostica curtos/fios soltos e funde SCT-013 (corrente, A) + LM358_V3 (tensão, V)
 *        em potência (W) e consumo acumulado (Wh) durante elapsedSec segundos (RF036 / RN09).
 */
void updateEnergyMeasurement(const EnergyWindowMeasurement &measurement, float elapsedSec) {
  currentEnergyFault    = diagnoseEnergyHardware(measurement);
  currentEnergyValid    = (currentEnergyFault == FAULT_NONE);
  currentSctOffsetVolts = (float)(measurement.sctMeanMv / MILLIVOLTS_PER_VOLT);
  currentSctAcRmsMv     = (float)measurement.sctRmsMv;
  currentMainsVoltageV  = evaluateMainsVoltage(measurement);
  currentNominalAmps    = currentEnergyValid ? (float)(measurement.sctRmsMv * SCT_AMPS_PER_VOLT / MILLIVOLTS_PER_VOLT) : 0.0f;

  // Só calcula potência aparente e integra consumo quando a tensão AC foi realmente medida (RN12 — Card #223)
  currentPowerValid     = currentEnergyValid && zmptModuleHealthy && zmptMainsEnergized && isfinite(currentMainsVoltageV);
  currentActivePowerW   = currentPowerValid ? (currentNominalAmps * currentMainsVoltageV) : NAN;

  if (currentPowerValid && currentActivePowerW > 0.0f) {
    totalEnergyWh += (currentActivePowerW * (elapsedSec / SECONDS_PER_HOUR));
  }

  currentEnergyStatus = classifyEnergyStatus(currentEnergyFault, currentNominalAmps);
}

/**
 * @brief Trata os cliques que a ISR do botão anotou: troca de tela (clique curto) e luz do LCD (toque longo).
 *        Roda logo depois da janela de energia, que não pode ser atrasada por I²C nem Serial.
 */
void handleButtonEvents() {
  portENTER_CRITICAL(&isrStateMux);
  const bool modeChanged = modeChangedFlag;
  const bool longPress   = longPressFlag;
  modeChangedFlag = false;
  longPressFlag   = false;
  portEXIT_CRITICAL(&isrStateMux);

  if (modeChanged) {
    renderCurrentLcdScreen();
    Serial.printf("[BOTAO GPIO 32] Modo alterado manualmente para Tela %u\n", (unsigned int)currentDisplayMode);
  }
  if (longPress) {
    lcdBacklightOn = !lcdBacklightOn;
    if (lcdBacklightOn) lcd.backlight(); else lcd.noBacklight();
    Serial.printf("[BOTAO GPIO 32] Toque longo: luz do LCD %s\n", lcdBacklightOn ? "ligada" : "desligada");
  }
}

/**
 * @brief Liga o watchdog de tarefas para o loop (RNF06): se o loop() passar WATCHDOG_TIMEOUT_S sem chamar
 *        esp_task_wdt_reset(), o ESP32 reinicia sozinho. O core já liga o watchdog com 5 s, mas vigiando só a tarefa
 *        ociosa do núcleo 0; aqui o tempo sobe e a tarefa do loop passa a ser vigiada. Também avisa no Serial
 *        quando o reinício anterior veio do watchdog.
 */
void startLoopWatchdog() {
  if (esp_reset_reason() == ESP_RST_TASK_WDT) {
    Serial.println("[WATCHDOG] O ultimo reinicio veio do watchdog: o loop travou. Totais de agua e energia recomecaram do zero.");
  }

#if ESP_ARDUINO_VERSION_MAJOR >= 3
  const esp_task_wdt_config_t watchdogConfig = {
    .timeout_ms     = (uint32_t)(WATCHDOG_TIMEOUT_S * MILLIS_PER_SECOND_UL),
    .idle_core_mask = 1 << 0, // Mantém a tarefa ociosa do núcleo 0 vigiada, como o core já fazia
    .trigger_panic  = true,
  };
  esp_err_t result = esp_task_wdt_reconfigure(&watchdogConfig);
#else
  esp_err_t result = esp_task_wdt_init(WATCHDOG_TIMEOUT_S, true);
#endif
  if (result == ESP_OK) result = esp_task_wdt_add(nullptr);
  if (result != ESP_OK) {
    serialPrintFormatted("[WATCHDOG] ERRO %d ao ligar o watchdog do loop; o no segue sem ele.\n", (int)result);
    return;
  }
  serialPrintFormatted("[WATCHDOG] Ligado: reinicia o ESP32 se o loop travar por %lu s.\n", (unsigned long)WATCHDOG_TIMEOUT_S);
}

/**
 * @brief Configura pinos, interrupções, ADC, barramento I²C, LCD e novos sensores, e executa o checklist de boot (RF042 / RNF13).
 */
void setup() {
  Serial.begin(SERIAL_BAUD_RATE);
  delay(SERIAL_START_DELAY_MS);
  startLoopWatchdog();

  pinMode(PIN_RGB_RED,   OUTPUT);
  pinMode(PIN_RGB_GREEN, OUTPUT);
  pinMode(PIN_RGB_BLUE,  OUTPUT);
  pinMode(PIN_LED_CONN,  OUTPUT);
  digitalWrite(PIN_LED_CONN, LOW); // Começa apagado (sem Wi-Fi) até o primeiro ciclo do loop

  pinMode(PIN_YFS201_PULSE, INPUT_PULLUP);
  pinMode(PIN_VIBRATION_DO, INPUT);
  pinMode(PIN_BTN_MODE,     INPUT); // Pull-up externo R10 (10 kΩ); o interno em paralelo baixaria o τ para ~18 ms

  attachInterrupt(digitalPinToInterrupt(PIN_YFS201_PULSE), onWaterPulseISR, FALLING);
  attachInterrupt(digitalPinToInterrupt(PIN_VIBRATION_DO), onVibrationPulseISR,
                  (VIBRATION_ACTIVE_LEVEL == HIGH) ? RISING : FALLING);
  attachInterrupt(digitalPinToInterrupt(PIN_BTN_MODE),     onModeButtonISR, CHANGE); // Aperto e soltura: mede o tempo segurado

  analogReadResolution(ADC_RESOLUTION_BITS);
  analogSetPinAttenuation(PIN_SCT_CURRENT,  ADC_11db);
  analogSetPinAttenuation(PIN_ZMPT_VOLTAGE, ADC_11db);
  (void)analogReadMilliVolts(PIN_SCT_CURRENT);
  (void)analogReadMilliVolts(PIN_ZMPT_VOLTAGE);

  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  Wire.setTimeOut(I2C_BUS_TIMEOUT_MS);
  activeLcdAddr = detectLcdAddress();
  lcd = LiquidCrystal_I2C(activeLcdAddr, LCD_COLUMN_COUNT, LCD_ROW_COUNT);
  lcd.init();
  lcd.backlight();
  if (!initBme280Sensor()) {
    Serial.println("[BME280] Nao encontrado no I2C (0x76/0x77) no boot; novas tentativas ocorrerao no loop.");
  }

  bootDiagnosticMode = isDiagnosticBootRequested();
  runBootDiagnosticsSequence();
  setupMqttClient();      // Depois do boot: o Wi-Fi já está em modo estação e o MAC está disponível
  startMqttConnectTask(); // Depois do setupMqttClient(): a tarefa usa o cliente já configurado
  reportMemoryUsage();    // Referência de memória logo após o boot, para comparar com os relatórios periódicos

  portENTER_CRITICAL(&isrStateMux);
  waterPulseCount     = 0;
  vibrationPulseCount = 0;
  portEXIT_CRITICAL(&isrStateMux);

  lastWaterCalcMs = millis();
}

/**
 * @brief Ciclo de 1 s: amostra a energia, mede água, ambiente e vibração, atualiza LED, Wi-Fi, MQTT, SD, Serial e LCD.
 */
void loop() {
  esp_task_wdt_reset(); // Alimenta o watchdog: o loop voltou ao início, então não travou

  // 1. Amostra por 1 segundo os sensores de Corrente (SCT-013 P34) e Tensão AC (LM358_V3 P35)
  const EnergyWindowMeasurement energyMeas = captureEnergyWindow();
  uptimeSecondsCounter++;

  // 1.1 Trata os cliques do botão anotados durante a janela (troca de tela e luz do LCD)
  handleButtonEvents();

  // 2. Verifica saúde do barramento I²C do LCD (GPIO 21/22) e se o botão (GPIO 32) está em curto
  checkLcdI2cHealth();
  checkButtonHealth();

  // 3. Calcula vazão instantânea (L/min), volume acumulado (L) e checa ruído/fio solto no GPIO 25
  const float elapsedSec = updateWaterMeasurement();

  // 4. Diagnostica curtos/fios soltos e funde SCT-013 (Corrente A) + LM358_V3 (Tensão V) -> Potência (W) e Consumo (Wh)
  updateEnergyMeasurement(energyMeas, elapsedSec);

  // 4.1 Lê temperatura e umidade no BME280 (I2C) e calcula taxa de vibração no HW-072 (GPIO 27)
  updateEnvironmentMeasurement();
  updateVibrationMeasurement(elapsedSec);

  // 5. Atualiza LED RGB conforme status operacional ou falha detectada
  updateWaterAndStatusLed(currentFlowRateLmin, currentActivePowerW, currentEnergyFault);

  // 5.1 Desfaz a ciência do alerta quando ele termina (3 ciclos normais seguidos, como a RN15)
  updateAlertAcknowledgement();

  // 6. Reconecta o Wi-Fi em segundo plano se caiu e atualiza o status e o RSSI (dBm)
  maintainWifiConnection();
  validateAndMeasureWifi();

  // 7. Mantém a sessão MQTT (reconexão não bloqueante) e publica as leituras em JSON a cada intervalo
  maintainMqttConnection();
  publishReadingsIfDue();

  // 7.1 Sinaliza a conectividade no LED do GPIO 26: apagado (sem Wi-Fi), piscando (sem broker) ou aceso (MQTT)
  updateConnectivityLed(wifiConnected, isMqttSessionUp());

  // 8. Grava no Cartão MicroSD (/dados_sensores.csv) ou retém no Buffer RAM caso sem SD
  appendSensorRowToCsv(uptimeSecondsCounter);

  // 9. Imprime diagnóstico detalhado no Monitor Serial e atualiza a tela estática atual no LCD 16x2
  printSystemDiagnostics(energyMeas);
  renderCurrentLcdScreen();

  // 10. A cada MEMORY_REPORT_INTERVAL_S segundos, registra a memória livre para acompanhar vazamento ou fragmentação
  if (uptimeSecondsCounter % MEMORY_REPORT_INTERVAL_S == 0) {
    reportMemoryUsage();
  }
}
