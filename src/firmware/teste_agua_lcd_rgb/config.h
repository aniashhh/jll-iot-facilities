/**
 * @file config.h
 * @brief Constantes do firmware: identificação, pinos, limiares, tempos e tamanhos de buffer. Tudo o que se calibra
 *        na bancada fica aqui. Sem Arduino.h: os testes no PC (#226) incluem este arquivo direto.
 *        As credenciais não ficam aqui: vêm do secrets.h, lido só em NetworkCredentials.cpp (RNF12).
 */
#pragma once

#include <cstddef>
#include <cstdint>

// ============================================================================
// 1. IDENTIFICAÇÃO DO DISPOSITIVO E TÓPICOS MQTT (RN01 / RN22)
// ============================================================================
constexpr const char* DEVICE_ID         = "ESP32-T26-G05";
constexpr const char* DATA_ORIGIN_LABEL = "bancada_fisica"; // RN22 / RNF27: identifica dados reais de bancada (CSV e Serial)
constexpr const char* MQTT_TOPIC_ROOT   = "jll";            // Tópicos: jll/<propriedade>/<device_id>/<grandeza> (seção 3.3.5)
constexpr const char* MQTT_PROPERTY_ID  = "prop-01";        // Propriedade (edifício) onde o nó está instalado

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

// Barramento I²C — Display LCD 16x2 e sensor de ambiente BME/BMP280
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
constexpr uint8_t  VIBRATION_ACTIVE_LEVEL     = 1;    // HIGH: nível lógico ativo na saída DO do módulo HW-072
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
constexpr const char* NTP_PRIMARY_SERVER   = "pool.ntp.org";
constexpr const char* NTP_SECONDARY_SERVER = "time.google.com";
constexpr int64_t     NTP_VALID_EPOCH_MIN  = 1704067200; // 01/01/2024: antes disso o relógio ainda não foi sincronizado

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
constexpr const char*   MQTT_STATUS_ONLINE_PAYLOAD   = "online";
constexpr const char*   MQTT_STATUS_OFFLINE_PAYLOAD  = "offline";
constexpr bool          MQTT_LOG_PAYLOADS_TO_SERIAL  = true;  // Imprime cada mensagem publicada (evidência da 3.4.3)

constexpr size_t        MQTT_CLIENT_ID_BUFFER_SIZE    = 40;   // "ESP32-T26-G05-" + 6 dígitos hexadecimais do MAC + terminador
constexpr unsigned long MQTT_RETRY_BACKOFF_FACTOR     = 2;    // A espera entre tentativas dobra a cada falha (backoff exponencial)
constexpr uint32_t      MQTT_CONNECT_TASK_STACK_BYTES = 8192; // Pilha da tarefa de conexão (TLS); o relatório [MEMORIA] mostra a sobra
constexpr unsigned      MQTT_CONNECT_TASK_PRIORITY    = 1;    // Mesma prioridade do loop do Arduino
constexpr int           MQTT_CONNECT_TASK_CORE        = 0;    // Núcleo 0, o do Wi-Fi; o loop do Arduino roda no núcleo 1
constexpr size_t        MAC_ADDRESS_LENGTH            = 6;    // Bytes de um endereço MAC IEEE 802
constexpr size_t        MAC_NIC_FIRST_BYTE            = 3;    // Os 3 últimos bytes do MAC identificam a placa (parte NIC)
constexpr size_t        OFFLINE_MQTT_QUEUE_CAPACITY   = 60;   // 6 ciclos completos de 10 grandezas em RAM (RF024 / RNF06)
constexpr size_t        OFFLINE_MQTT_DRAIN_PER_CYCLE  = 5;    // Reenvio por ciclo: 5 + 10 novas = rajada máx. 15 msgs (bridge: 30/s)
constexpr size_t        OFFLINE_MQTT_QUANTITY_SIZE    = 24;   // Nome da grandeza guardado com cada mensagem da fila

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
constexpr const char* MQTT_COMMAND_TOPIC_SUFFIX    = "cmd";                  // Tópico: jll/<propriedade>/<device_id>/cmd (seção 3.3.5)
constexpr uint8_t     MQTT_COMMAND_QOS             = 1;                      // QoS 1 na assinatura: o broker reentrega até o nó confirmar (PUBACK)
constexpr const char* COMMAND_SET_PUBLISH_INTERVAL = "intervalo_publicacao"; // {"comando":"intervalo_publicacao","valor":10}
constexpr const char* COMMAND_ACKNOWLEDGE_ALERT    = "ciencia_alerta";       // {"comando":"ciencia_alerta","user_id":"hank.almeida"}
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
constexpr size_t   SD_CSV_COUNT_BLOCK_BYTES   = 64;   // Leitura em bloco ao contar linhas do CSV existente no boot
constexpr uint32_t SD_CSV_COUNT_MAX_MS        = 1500; // Teto de tempo da contagem: não bloqueia o setup() nem o watchdog
constexpr size_t   OFFLINE_CSV_QUEUE_CAPACITY = 16;   // Linhas CSV retidas em RAM quando o MicroSD está ausente

// Buffers fixos de formatação (evitam alocação no heap a cada volta do loop)
constexpr size_t LCD_LINE_BUFFER_SIZE    = 17;  // 16 colunas do LCD + terminador
constexpr unsigned long LCD_ELAPSED_SECONDS_MAX = 999; // Tempo desde a última publicação cabe em 3 dígitos na tela Wi-Fi
constexpr size_t WATER_LABEL_BUFFER_SIZE = 12;  // Rótulo da tela de água ("%-11s" da linha 0, até "LIMITE_EXC*") + terminador
constexpr size_t SERIAL_LINE_BUFFER_SIZE = 256; // Maior linha de telemetria impressa no Monitor Serial
constexpr size_t CSV_ROW_BUFFER_SIZE     = 320; // Maior linha gravada no CSV
constexpr size_t CSV_FIELD_BUFFER_SIZE   = 16;  // Um campo numérico opcional do CSV (valor formatado ou vazio)

// Relatório periódico de memória no Monitor Serial
constexpr uint32_t MEMORY_REPORT_INTERVAL_S = 30;
