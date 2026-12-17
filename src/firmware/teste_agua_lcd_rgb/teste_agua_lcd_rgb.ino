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
 *     em MqttLink::publishIfDue). Para leituras repetidas a cada 5 s, QoS 0 é suficiente e o SD guarda a cópia local a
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
 *
 * ============================================================================================================
 * ORGANIZAÇÃO DO CÓDIGO (Sprint 5, card #224):
 * ============================================================================================================
 *   Este arquivo só cria os componentes e chama setup() e loop(). Cada parte do nó fica num par .h/.cpp desta pasta
 *   (a Arduino IDE abre cada um numa aba):
 *     - config.h: pinos, limiares, tempos e tamanhos de buffer (tudo o que se calibra na bancada).
 *     - AssetMonitor: reúne os sensores e o Wi-Fi, decide a cor do LED de estado e guarda a ciência do alerta.
 *     - WaterFlowSensor, EnergySensor, EnvironmentVibrationSensor e WifiMonitor: cada sensor e a rede.
 *     - StatusLed, ModeButton e LcdDashboard: LED RGB e LED do GPIO 26, botão do GPIO 32 e telas do LCD.
 *     - MqttLink: broker MQTT (tarefa de conexão, publicação e comandos). SdLogger: CSV no cartão MicroSD.
 *     - BootSequence: as cinco telas do boot. SystemHealth: watchdog, memória e relatório no Monitor Serial.
 *     - Classifications.h, CommandParser.h, OfflineTelemetryQueue.h e WelfordStats.h: regras puras, sem Arduino.h,
 *       testáveis no PC (#226).
 *     - NetworkCredentials: único arquivo que lê o secrets.h.
 */

#include <esp_task_wdt.h>

#include "AssetMonitor.h"
#include "BootSequence.h"
#include "LcdDashboard.h"
#include "ModeButton.h"
#include "MqttLink.h"
#include "SdLogger.h"
#include "StatusLed.h"
#include "SystemHealth.h"
#include "config.h"

StatusLed    statusLed;
ModeButton   button;
AssetMonitor monitor(statusLed);
MqttLink     mqtt(monitor);
SdLogger     sdLogger;
LcdDashboard dashboard(monitor, mqtt, sdLogger, button);

/**
 * @brief Liga o watchdog, configura LEDs, botão, LCD e sensores e executa o checklist de boot (RF042 / RNF13).
 *        O MQTT vem depois do boot: o Wi-Fi já está em modo estação e o MAC está disponível.
 */
void setup() {
  Serial.begin(SERIAL_BAUD_RATE);
  delay(SERIAL_START_DELAY_MS);
  startLoopWatchdog();

  statusLed.begin();
  button.begin();
  dashboard.begin(); // Liga o I²C, que o sensor de ambiente também usa
  monitor.begin();

  BootSequence(dashboard, statusLed, button, monitor, sdLogger).run();
  mqtt.begin();
  reportMemoryUsage(mqtt.connectTaskHandle()); // Referência de memória logo após o boot, para comparar com os relatórios periódicos
  monitor.startMeasuring();
}

/**
 * @brief Ciclo de 1 s: amostra a energia, mede água, ambiente e vibração, atualiza LED, Wi-Fi, MQTT, SD, Serial e LCD.
 */
void loop() {
  esp_task_wdt_reset(); // Alimenta o watchdog: o loop voltou ao início, então não travou

  // 1. Amostra por 1 segundo os sensores de Corrente (SCT-013 P34) e Tensão AC (LM358_V3 P35)
  const EnergyWindowMeasurement energyWindow = monitor.captureEnergyWindow();

  // 1.1 Trata os cliques do botão anotados durante a janela (troca de tela e luz do LCD)
  dashboard.handleButtonEvents();

  // 2. Verifica saúde do barramento I²C do LCD (GPIO 21/22) e se o botão (GPIO 32) está em curto
  dashboard.checkI2cHealth();
  button.checkHealth();

  // 3. Mede água, energia, ambiente e vibração e atualiza o LED RGB e a ciência do alerta
  monitor.update(energyWindow, button.isStuckLow());

  // 4. Reconecta o Wi-Fi em segundo plano se caiu e atualiza o status e o RSSI (dBm)
  monitor.updateWifi();

  // 5. Mantém a sessão MQTT (reconexão não bloqueante) e publica as leituras em JSON a cada intervalo
  mqtt.maintain();
  mqtt.publishIfDue();

  // 5.1 Sinaliza a conectividade no LED do GPIO 26: apagado (sem Wi-Fi), piscando (sem broker) ou aceso (MQTT)
  statusLed.updateConnectivity(monitor.wifi().connected, mqtt.isSessionUp());

  // 6. Grava no Cartão MicroSD (/dados_sensores.csv) ou retém no Buffer RAM caso sem SD
  sdLogger.append(monitor);

  // 7. Imprime diagnóstico detalhado no Monitor Serial e atualiza a tela estática atual no LCD 16x2
  printSystemDiagnostics(energyWindow, monitor, mqtt, sdLogger, button);
  dashboard.render();

  // 8. A cada MEMORY_REPORT_INTERVAL_S segundos, registra a memória livre para acompanhar vazamento ou fragmentação
  if (monitor.uptimeSeconds() % MEMORY_REPORT_INTERVAL_S == 0) {
    reportMemoryUsage(mqtt.connectTaskHandle());
  }
}
