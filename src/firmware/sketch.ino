/**
 * Projeto: Plataforma IoT para Gestão de Facilities (JLL x Inteli - Grupo 05)
 * Firmware do protótipo no Wokwi (ESP32 DevKit C v4)
 *
 * O que o firmware faz:
 *   1. Mede vazão de água (YF-S201), corrente elétrica (SCT-013) e qualidade do Wi-Fi (RSSI em dBm).
 *   2. Classifica cada medição em NORMAL, ALERTA ou CRITICO.
 *   3. Acende o LED RGB com a PIOR severidade do sistema:
 *        verde = normal | amarelo = alerta | vermelho piscando = falha crítica.
 *   4. Mostra 4 telas no LCD 16x2 (Wi-Fi, Água, Energia, SD) e grava 1 linha por segundo no cartão SD.
 *
 * Organização em classes (POO):
 *   Button ........... lê um botão com debounce e avisa quando houve um clique.
 *   StatusLed ........ aciona o LED RGB de acordo com a severidade.
 *   WaterFlowSensor .. conta os pulsos do sensor e calcula vazão (L/min) e volume (L).
 *   FlowSimulator .... (só no Wokwi) gira o motor de passo e gera os pulsos de água.
 *   EnergySensor ..... amostra o ADC e calcula corrente RMS (A) e potência (VA).
 *   WifiMonitor ...... conecta na rede, mede o RSSI e aceita cenários simulados pelos botões.
 *   SdLogger ......... grava a telemetria em CSV no cartão MicroSD.
 *   LcdDashboard ..... escreve mensagens e as 4 telas no LCD.
 *   AssetMonitor ..... classe central: lê os sensores, avalia os alertas e aciona o LED.
 *
 * Funções auxiliares (fora das classes):
 *   Regras de negócio: classifyWater(), classifyEnergy(), classifyWifi(), worstOf(), severityLabel()
 *   Usadas pelo setup()/loop(): runBootSequence(), reportBootCheck(), handleUserInput(),
 *                               intervalElapsed(), printTelemetry()
 */

#include <Arduino.h>
#include <WiFi.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <SPI.h>
#include <SD.h>
#include <math.h>
#include <esp_timer.h>

// ============================================================================
// 1. CHAVES DE CONTROLE DO SISTEMA
// ============================================================================
constexpr bool WOKWI_SIMULATION_MODE = true;  // true = usa motor, potenciômetros e botões de Wi-Fi do Wokwi
constexpr bool RESET_CSV_ON_BOOT     = true;  // recria o /dados_sensores.csv a cada inicialização

// ============================================================================
// 2. IDENTIFICAÇÃO E REDE (o Wokwi usa a rede "Wokwi-GUEST", sem senha)
// ============================================================================
const char* const WIFI_SSID     = WOKWI_SIMULATION_MODE ? "Wokwi-GUEST" : "SEU_WIFI_AQUI";
const char* const WIFI_PASSWORD = WOKWI_SIMULATION_MODE ? ""            : "SUA_SENHA_WIFI_AQUI";
const char* const DEVICE_ID     = "ESP32-T26-G05";
const char* const SD_CSV_FILE   = "/dados_sensores.csv";
const char* const CSV_HEADER    = "amostra,device_id,uptime_s,vazao_l_min,volume_acumulado_l,estado_agua,"
                                  "tensao_adc_v,corrente_rms_a,potencia_va,estado_energia,"
                                  "wifi_status,wifi_rssi_dbm,severidade_geral";

// ============================================================================
// 3. MAPEAMENTO DE PINOS (igual ao diagram.json)
// ============================================================================
namespace Pins {
constexpr uint8_t WATER_PULSE   = 25;  // Pulsos do sensor de água (YF-S201)
constexpr uint8_t ENERGY_ADC    = 34;  // Sensor de corrente SCT-013 (ADC1: funciona com Wi-Fi ligado)
constexpr uint8_t RPM_POT       = 35;  // Potenciômetro que controla a vazão simulada (ADC1)
constexpr uint8_t MOTOR_A_MINUS = 12;  // Bobinas do motor de passo (turbina simulada)
constexpr uint8_t MOTOR_A_PLUS  = 14;
constexpr uint8_t MOTOR_B_PLUS  = 27;
constexpr uint8_t MOTOR_B_MINUS = 26;
constexpr uint8_t BTN_MODE      = 32;  // Botão azul: troca a tela do LCD
constexpr uint8_t BTN_WIFI_OK   = 33;  // Botão verde: simula Wi-Fi estável
constexpr uint8_t BTN_WIFI_WEAK = 13;  // Botão amarelo: simula Wi-Fi instável
constexpr uint8_t BTN_WIFI_OFF  = 15;  // Botão vermelho: simula Wi-Fi desconectado
constexpr uint8_t I2C_SDA       = 21;  // LCD 16x2 I2C
constexpr uint8_t I2C_SCL       = 22;
constexpr uint8_t LED_RED       = 4;   // LED RGB (cátodo comum)
constexpr uint8_t LED_GREEN     = 16;
constexpr uint8_t LED_BLUE      = 17;
constexpr uint8_t SD_CS         = 5;   // Cartão MicroSD (SPI)
constexpr uint8_t SD_SCK        = 18;
constexpr uint8_t SD_MISO       = 19;
constexpr uint8_t SD_MOSI       = 23;
}  // namespace Pins

// ============================================================================
// 4. LIMIARES TÉCNICOS (ÁGUA, ENERGIA NBR 5410 E WI-FI IEEE 802.11)
// ============================================================================
namespace Limits {
// Água (YF-S201: 450 pulsos = 1 litro)
constexpr float PULSES_PER_LITER = 450.0f;
constexpr float FLOW_STOPPED_MAX = 0.2f;   // < 0,2 L/min: ninguém usando
constexpr float FLOW_SLOW_MAX    = 3.0f;   // 0,2 a 3 L/min: fio contínuo, típico de vazamento
constexpr float FLOW_NORMAL_MAX  = 18.0f;  // até 18 L/min: uso normal | acima: possível rompimento
constexpr float SIM_FLOW_MAX_LPM = 24.0f;  // vazão com o potenciômetro no máximo

// Energia (SCT-013 em rede de 220 V, disjuntor de 20 A)
constexpr float MAINS_VOLTAGE_V       = 220.0f;
constexpr float SCT013_A_PER_VOLT     = 30.0f;
constexpr float SIM_CURRENT_MAX_A     = 25.0f;   // corrente com o potenciômetro em 3,3 V
constexpr float CURRENT_STOPPED_MAX_A = 0.050f;  // até 50 mA: nenhuma carga ligada
constexpr float CURRENT_NORMAL_MAX_A  = 16.0f;   // 80% do disjuntor (ABNT NBR 5410)
constexpr float BREAKER_RATING_A      = 20.0f;   // acima disso o disjuntor pode desarmar

// Wi-Fi (RSSI em dBm, referência IEEE 802.11)
constexpr int32_t WIFI_STABLE_MIN_DBM = -67;  // >= -67: estável
constexpr int32_t WIFI_WEAK_MIN_DBM   = -85;  // -68 a -85: instável | abaixo: crítico
constexpr int32_t SIM_RSSI_STABLE_DBM = -52;  // valor usado pelo botão verde
constexpr int32_t SIM_RSSI_WEAK_DBM   = -82;  // valor usado pelo botão amarelo
}  // namespace Limits

namespace Timing {
constexpr unsigned long UI_UPDATE_MS    = 350;   // leitura dos sensores + LCD + LED
constexpr unsigned long SD_LOG_MS       = 1000;  // 1 linha por segundo no CSV
constexpr unsigned long LED_BLINK_MS    = 400;   // ritmo do vermelho piscando (falha crítica)
constexpr unsigned long DEBOUNCE_MS     = 50;    // tempo para o botão "parar de tremer"
constexpr unsigned long WIFI_TIMEOUT_MS = 4500;  // espera máxima pela conexão no boot
constexpr unsigned long BOOT_STEP_MS    = 1800;  // tempo de cada mensagem de boas-vindas
constexpr unsigned long BOOT_CHECK_MS   = 1400;  // tempo de cada item do checklist
}  // namespace Timing

// ============================================================================
// 5. TIPOS COMPARTILHADOS
// ============================================================================
// Nível de gravidade de uma leitura. A ordem importa: quanto maior, mais grave.
enum class Severity : uint8_t { NORMAL = 0, ALERTA = 1, CRITICO = 2 };

// Resultado de uma classificação: o texto mostrado no LCD/CSV e a gravidade.
struct Classification {
  const char* label;
  Severity severity;
};

// Cenários de Wi-Fi: REAL lê o rádio do ESP32; os outros são forçados pelos botões do Wokwi.
enum class WifiScenario : uint8_t { REAL, STABLE, UNSTABLE, DISCONNECTED };

// Telas do LCD, na ordem em que o botão azul as percorre.
enum class Screen : uint8_t { WIFI, WATER, ENERGY, SD, COUNT };

// "Fotografia" de todas as medições em um instante. É o que o LCD, o SD e o Serial consomem.
struct Telemetry {
  float flowLpm     = 0.0f;
  float totalLiters = 0.0f;
  Classification water{"PARADO", Severity::NORMAL};

  float sensorVolts = 0.0f;
  float currentA    = 0.0f;
  float powerVa     = 0.0f;
  Classification energy{"PARADO", Severity::NORMAL};

  bool wifiConnected  = false;
  int32_t wifiRssiDbm = 0;
  Classification wifi{"Desconectado", Severity::CRITICO};

  Severity overall        = Severity::NORMAL;  // pior severidade entre água, energia e Wi-Fi
  const char* alertSource = "-";               // quem causou a severidade geral
};

// ============================================================================
// 6. FUNÇÕES AUXILIARES DE REGRA DE NEGÓCIO (puras: mesma entrada = mesma saída)
// ============================================================================
// Água: parar de usar é normal; um fio contínuo pode ser vazamento; vazão alta pode ser rompimento.
Classification classifyWater(float flowLpm) {
  if (flowLpm < Limits::FLOW_STOPPED_MAX) return {"PARADO", Severity::NORMAL};
  if (flowLpm < Limits::FLOW_SLOW_MAX)    return {"LENTO", Severity::ALERTA};
  if (flowLpm <= Limits::FLOW_NORMAL_MAX) return {"NORMAL", Severity::NORMAL};
  return {"LIMITE_EXC", Severity::CRITICO};
}

// Energia: acima de 80% do disjuntor é sobrecarga; acima de 100% há risco de desarme.
Classification classifyEnergy(float amps) {
  if (amps <= Limits::CURRENT_STOPPED_MAX_A) return {"PARADO", Severity::NORMAL};
  if (amps <= Limits::CURRENT_NORMAL_MAX_A)  return {"NORMAL", Severity::NORMAL};
  if (amps <= Limits::BREAKER_RATING_A)      return {"SOBRECARGA", Severity::ALERTA};
  return {"CRITICO", Severity::CRITICO};
}

// Wi-Fi: sem conexão os dados não chegam à nuvem, por isso é falha crítica.
Classification classifyWifi(bool connected, int32_t rssiDbm) {
  if (!connected)                             return {"Desconectado", Severity::CRITICO};
  if (rssiDbm >= Limits::WIFI_STABLE_MIN_DBM) return {"Estavel", Severity::NORMAL};
  if (rssiDbm >= Limits::WIFI_WEAK_MIN_DBM)   return {"Instavel", Severity::ALERTA};
  return {"Critico", Severity::CRITICO};
}

Severity worstOf(Severity a, Severity b) {
  return (a > b) ? a : b;
}

const char* severityLabel(Severity severity) {
  switch (severity) {
    case Severity::NORMAL: return "NORMAL";
    case Severity::ALERTA: return "ALERTA";
    default:               return "CRITICO";
  }
}

// ============================================================================
// 7. DECLARAÇÃO DAS CLASSES (a "interface": o que cada uma oferece)
// ============================================================================

// Botão ligado ao GND com pull-up interno: solto = HIGH, pressionado = LOW.
class Button {
 public:
  explicit Button(uint8_t pin) : pin_(pin) {}
  void begin();
  bool wasPressed();  // true uma única vez por clique, já sem o "tremido" do contato

 private:
  const uint8_t pin_;
  bool stableLevel_           = HIGH;
  bool lastReading_           = HIGH;
  unsigned long lastChangeMs_ = 0;
};

// LED RGB que traduz a severidade em cor.
class StatusLed {
 public:
  StatusLed(uint8_t pinRed, uint8_t pinGreen, uint8_t pinBlue, bool commonAnode = false)
      : pinRed_(pinRed), pinGreen_(pinGreen), pinBlue_(pinBlue), commonAnode_(commonAnode) {}
  void begin();
  void indicate(Severity severity);                  // escolhe a cor do estado
  void update();                                     // chamado no loop: faz o vermelho piscar
  void showColor(uint8_t red, uint8_t green, uint8_t blue);  // cor livre (teste de lâmpada no boot)

 private:
  static constexpr uint8_t GREEN_PWM_FOR_YELLOW = 50;  // calibrado para o LED do Wokwi parecer amarelo
  void applyCurrentColor();
  void write(uint8_t red, uint8_t green, uint8_t blue);

  const uint8_t pinRed_, pinGreen_, pinBlue_;
  const bool commonAnode_;
  Severity current_          = Severity::NORMAL;
  bool hasState_             = false;
  bool blinkOn_              = true;
  unsigned long lastBlinkMs_ = 0;
};

// Sensor de vazão por pulsos. O contador é estático porque é alimentado por uma interrupção.
class WaterFlowSensor {
 public:
  explicit WaterFlowSensor(uint8_t pulsePin) : pin_(pulsePin) {}
  bool begin(bool useHardwareInterrupt);
  void update();        // converte os pulsos acumulados em vazão e volume
  void resetCounter();  // descarta pulsos antigos (usado ao terminar o boot)
  float flowLpm() const { return flowLpm_; }
  float totalLiters() const { return totalLiters_; }
  Classification status() const { return classifyWater(flowLpm_); }
  static void IRAM_ATTR registerPulse();  // +1 pulso (chamado pela interrupção ou pelo simulador)

 private:
  static uint32_t takePulses();  // lê e zera o contador de forma atômica
  static uint32_t pulseCount_;
  static portMUX_TYPE pulseMux_;

  const uint8_t pin_;
  float flowLpm_              = 0.0f;
  float totalLiters_          = 0.0f;
  unsigned long lastSampleMs_ = 0;
};

// Só no Wokwi: o motor de passo faz o papel da turbina do YF-S201.
class FlowSimulator {
 public:
  FlowSimulator(uint8_t potPin, uint8_t aMinus, uint8_t aPlus, uint8_t bPlus, uint8_t bMinus)
      : potPin_(potPin), coilPins_{aMinus, aPlus, bPlus, bMinus} {}
  bool begin();
  void update();  // lê o potenciômetro e ajusta a velocidade do motor

 private:
  // 450 pulsos/L ÷ 60 s × 4 passos/pulso = 30 passos por segundo para cada 1 L/min
  static constexpr uint8_t STEPS_PER_PULSE      = 4;
  static constexpr float STEPS_PER_SEC_PER_LPM  = Limits::PULSES_PER_LITER / 60.0f * STEPS_PER_PULSE;
  static constexpr uint32_t MIN_STEP_PERIOD_US  = 800;
  static constexpr uint32_t IDLE_RECHECK_US     = 20000;
  static constexpr uint8_t STEP_TABLE[4][4] = {
      {HIGH, HIGH, LOW, LOW}, {LOW, HIGH, HIGH, LOW}, {LOW, LOW, HIGH, HIGH}, {HIGH, LOW, LOW, HIGH}};

  static void onStepTimer(void* arg);  // ponte entre o timer (C) e o objeto (C++)
  void step();

  const uint8_t potPin_;
  const uint8_t coilPins_[4];
  esp_timer_handle_t timer_       = nullptr;
  volatile uint32_t stepPeriodUs_ = 0;  // 0 = motor parado
  uint8_t stepIndex_              = 0;
};

// Sensor de corrente: tira 64 amostras e calcula o valor RMS.
class EnergySensor {
 public:
  EnergySensor(uint8_t adcPin, bool simulation) : pin_(adcPin), simulation_(simulation) {}
  bool begin();
  void read();
  float sensorVolts() const { return volts_; }
  float currentA() const { return amps_; }
  float powerVa() const { return powerVa_; }
  Classification status() const { return classifyEnergy(amps_); }

 private:
  static constexpr int SAMPLES = 64;
  const uint8_t pin_;
  const bool simulation_;
  float volts_   = 0.0f;
  float amps_    = 0.0f;
  float powerVa_ = 0.0f;
};

// Conexão Wi-Fi: lê o rádio de verdade ou um cenário forçado pelos botões do Wokwi.
class WifiMonitor {
 public:
  WifiMonitor(const char* ssid, const char* password, bool simulation)
      : ssid_(ssid), password_(password), simulation_(simulation) {}
  bool connect(unsigned long timeoutMs);
  void forceScenario(WifiScenario scenario);
  void update();
  bool connected() const { return connected_; }
  int32_t rssiDbm() const { return rssiDbm_; }
  Classification status() const { return classifyWifi(connected_, rssiDbm_); }

 private:
  const char* const ssid_;
  const char* const password_;
  const bool simulation_;
  WifiScenario scenario_ = WifiScenario::REAL;
  bool connected_        = false;
  int32_t rssiDbm_       = 0;
};

// Gravação da telemetria em CSV. Se o cartão falhar, tenta montar de novo na próxima gravação.
class SdLogger {
 public:
  SdLogger(uint8_t cs, uint8_t sck, uint8_t miso, uint8_t mosi,
           const char* path, const char* header, const char* deviceId)
      : cs_(cs), sck_(sck), miso_(miso), mosi_(mosi), path_(path), header_(header), deviceId_(deviceId) {}
  bool begin(bool resetFile);
  bool append(const Telemetry& t, uint32_t uptimeSec);
  bool ready() const { return ready_; }
  bool lastWriteOk() const { return lastWriteOk_; }
  uint32_t rows() const { return rows_; }
  uint32_t fileBytes() const { return fileBytes_; }

 private:
  bool mount();
  const uint8_t cs_, sck_, miso_, mosi_;
  const char* const path_;
  const char* const header_;
  const char* const deviceId_;
  bool resetPending_ = false;
  bool ready_        = false;
  bool lastWriteOk_  = false;
  uint32_t rows_     = 0;
  uint32_t fileBytes_ = 0;
};

// Display 16x2: mensagens livres (boot) e as 4 telas de operação.
class LcdDashboard {
 public:
  LcdDashboard(uint8_t sda, uint8_t scl) : sda_(sda), scl_(scl), lcd_(0x27, COLS, ROWS) {}
  void begin();
  void showMessage(const char* line0, const char* line1);
  void nextScreen();
  void setScreen(Screen screen) { screen_ = screen; }
  Screen screen() const { return screen_; }
  void render(const Telemetry& t, const SdLogger& sd);

 private:
  static constexpr uint8_t COLS = 16;
  static constexpr uint8_t ROWS = 2;
  uint8_t detectAddress();

  const uint8_t sda_, scl_;
  LiquidCrystal_I2C lcd_;
  Screen screen_ = Screen::WIFI;
};

// Classe central: junta os sensores, decide o estado geral e aciona o LED.
class AssetMonitor {
 public:
  AssetMonitor(WaterFlowSensor& water, EnergySensor& energy, WifiMonitor& wifi, StatusLed& led)
      : water_(water), energy_(energy), wifi_(wifi), led_(led) {}
  void readSensors();     // LEITURA: atualiza água, energia e Wi-Fi
  void evaluateAlerts();  // DECISÃO: monta a telemetria e escolhe a pior severidade
  void actuate();         // ACIONAMENTO: mostra a severidade geral no LED
  void update();          // os três passos acima, em ordem
  void applyWifiScenario(WifiScenario scenario);  // botões de simulação: o LED reage na hora
  const Telemetry& telemetry() const { return telemetry_; }
  Severity overall() const { return telemetry_.overall; }

 private:
  WaterFlowSensor& water_;
  EnergySensor& energy_;
  WifiMonitor& wifi_;
  StatusLed& led_;
  Telemetry telemetry_;
  bool hasReported_ = false;
};

// ============================================================================
// 8. IMPLEMENTAÇÃO DAS CLASSES
// ============================================================================

// ---------- Button ----------
void Button::begin() {
  pinMode(pin_, INPUT_PULLUP);
  stableLevel_ = lastReading_ = digitalRead(pin_);
  lastChangeMs_ = millis();
}

bool Button::wasPressed() {
  const bool reading      = digitalRead(pin_);
  const unsigned long now = millis();

  if (reading != lastReading_) {  // o contato mudou: reinicia a contagem do debounce
    lastReading_  = reading;
    lastChangeMs_ = now;
  }
  if (now - lastChangeMs_ < Timing::DEBOUNCE_MS || reading == stableLevel_) return false;

  stableLevel_ = reading;
  return stableLevel_ == LOW;  // só conta a descida (apertar), não a subida (soltar)
}

// ---------- StatusLed ----------
void StatusLed::begin() {
  pinMode(pinRed_, OUTPUT);
  pinMode(pinGreen_, OUTPUT);
  pinMode(pinBlue_, OUTPUT);
  write(0, 0, 0);
}

void StatusLed::indicate(Severity severity) {
  if (hasState_ && severity == current_) return;  // mesma cor: não reinicia o pisca-pisca
  current_     = severity;
  hasState_    = true;
  blinkOn_     = true;
  lastBlinkMs_ = millis();
  applyCurrentColor();
}

void StatusLed::update() {
  if (current_ != Severity::CRITICO || !hasState_) return;
  const unsigned long now = millis();
  if (now - lastBlinkMs_ < Timing::LED_BLINK_MS) return;
  lastBlinkMs_ = now;
  blinkOn_     = !blinkOn_;
  applyCurrentColor();
}

void StatusLed::showColor(uint8_t red, uint8_t green, uint8_t blue) {
  hasState_ = false;  // a próxima indicate() volta a mandar no LED
  write(red, green, blue);
}

void StatusLed::applyCurrentColor() {
  switch (current_) {
    case Severity::NORMAL: write(0, 255, 0); break;
    case Severity::ALERTA: write(255, GREEN_PWM_FOR_YELLOW, 0); break;
    case Severity::CRITICO:
      if (blinkOn_) write(255, 0, 0);
      else          write(0, 0, 0);
      break;
  }
}

void StatusLed::write(uint8_t red, uint8_t green, uint8_t blue) {
  // No LED de ânodo comum a lógica é invertida: 0 acende e 255 apaga.
  analogWrite(pinRed_,   commonAnode_ ? 255 - red   : red);
  analogWrite(pinGreen_, commonAnode_ ? 255 - green : green);
  analogWrite(pinBlue_,  commonAnode_ ? 255 - blue  : blue);
}

// ---------- WaterFlowSensor ----------
uint32_t WaterFlowSensor::pulseCount_     = 0;
portMUX_TYPE WaterFlowSensor::pulseMux_   = portMUX_INITIALIZER_UNLOCKED;

bool WaterFlowSensor::begin(bool useHardwareInterrupt) {
  pinMode(pin_, INPUT_PULLUP);
  const int interruptNumber = digitalPinToInterrupt(pin_);
  if (interruptNumber == NOT_AN_INTERRUPT) return false;
  if (useHardwareInterrupt) {
    attachInterrupt(interruptNumber, registerPulse, FALLING);
  }
  resetCounter();
  return true;
}

void WaterFlowSensor::update() {
  const unsigned long now = millis();
  const float elapsedSec  = (now - lastSampleMs_) / 1000.0f;
  if (elapsedSec <= 0.0f) return;
  lastSampleMs_ = now;

  const float deltaLiters = takePulses() / Limits::PULSES_PER_LITER;
  flowLpm_      = (deltaLiters / elapsedSec) * 60.0f;
  totalLiters_ += deltaLiters;
}

void WaterFlowSensor::resetCounter() {
  takePulses();
  flowLpm_      = 0.0f;
  lastSampleMs_ = millis();
}

void IRAM_ATTR WaterFlowSensor::registerPulse() {
  // A seção crítica impede que o loop zere o contador no meio de um incremento (ESP32 tem 2 núcleos).
  portENTER_CRITICAL_SAFE(&pulseMux_);
  pulseCount_++;
  portEXIT_CRITICAL_SAFE(&pulseMux_);
}

uint32_t WaterFlowSensor::takePulses() {
  portENTER_CRITICAL(&pulseMux_);
  const uint32_t pulses = pulseCount_;
  pulseCount_ = 0;
  portEXIT_CRITICAL(&pulseMux_);
  return pulses;
}

// ---------- FlowSimulator ----------
bool FlowSimulator::begin() {
  pinMode(potPin_, INPUT);
  for (uint8_t pin : coilPins_) pinMode(pin, OUTPUT);
  digitalWrite(coilPins_[1], HIGH);  // segura o motor parado

  esp_timer_create_args_t args = {};
  args.callback        = &FlowSimulator::onStepTimer;
  args.arg             = this;
  args.dispatch_method = ESP_TIMER_TASK;
  args.name            = "wokwi_flow_motor";
  if (esp_timer_create(&args, &timer_) != ESP_OK) return false;
  return esp_timer_start_once(timer_, IDLE_RECHECK_US) == ESP_OK;
}

void FlowSimulator::update() {
  const float flowLpm = (analogRead(potPin_) / 4095.0f) * Limits::SIM_FLOW_MAX_LPM;
  if (flowLpm < 0.10f) {
    stepPeriodUs_ = 0;
    return;
  }
  const uint32_t periodUs = static_cast<uint32_t>(1000000.0f / (STEPS_PER_SEC_PER_LPM * flowLpm));
  stepPeriodUs_ = (periodUs < MIN_STEP_PERIOD_US) ? MIN_STEP_PERIOD_US : periodUs;
}

void FlowSimulator::onStepTimer(void* arg) {
  static_cast<FlowSimulator*>(arg)->step();
}

void FlowSimulator::step() {
  const uint32_t periodUs = stepPeriodUs_;
  if (periodUs == 0) {  // parado: só confere de novo daqui a 20 ms
    digitalWrite(coilPins_[1], HIGH);
    esp_timer_start_once(timer_, IDLE_RECHECK_US);
    return;
  }

  stepIndex_ = (stepIndex_ + 1) % STEPS_PER_PULSE;
  for (uint8_t coil = 0; coil < 4; coil++) {
    digitalWrite(coilPins_[coil], STEP_TABLE[stepIndex_][coil]);
  }
  if (stepIndex_ == 0) WaterFlowSensor::registerPulse();  // 1 volta de 4 passos = 1 pulso de água

  esp_timer_start_once(timer_, periodUs);
}

// ---------- EnergySensor ----------
bool EnergySensor::begin() {
  pinMode(pin_, INPUT);
  analogReadResolution(12);
  analogSetPinAttenuation(pin_, ADC_11db);  // faixa de 0 a 3,3 V
  const int raw = analogRead(pin_);
  return raw >= 0 && raw <= 4095;
}

void EnergySensor::read() {
  int raw[SAMPLES];
  double sum = 0.0;
  for (int i = 0; i < SAMPLES; i++) {
    raw[i] = analogRead(pin_);
    sum += raw[i];
    delayMicroseconds(200);
  }

  const double meanAdc = sum / SAMPLES;
  volts_ = static_cast<float>((meanAdc / 4095.0) * 3.3);

  // RMS = quanto o sinal oscila em torno da média (é isso que o SCT-013 entrega)
  double sumSq = 0.0;
  for (int i = 0; i < SAMPLES; i++) {
    const double diff = raw[i] - meanAdc;
    sumSq += diff * diff;
  }
  const double rmsVolts = (sqrt(sumSq / SAMPLES) / 4095.0) * 3.3;

  float amps = 0.0f;
  if (simulation_ && rmsVolts < 0.02) {
    // No Wokwi o potenciômetro é contínuo (sem oscilação): 0 V a 3,3 V vira 0 A a 25 A.
    amps = (volts_ / 3.3f) * Limits::SIM_CURRENT_MAX_A;
  } else if (meanAdc >= 150.0 && meanAdc <= 3950.0) {  // fora disso o ADC saturou: leitura inválida
    amps = static_cast<float>(rmsVolts * Limits::SCT013_A_PER_VOLT);
  }

  amps_    = (amps <= Limits::CURRENT_STOPPED_MAX_A) ? 0.0f : amps;
  powerVa_ = amps_ * Limits::MAINS_VOLTAGE_V;
}

// ---------- WifiMonitor ----------
bool WifiMonitor::connect(unsigned long timeoutMs) {
  WiFi.mode(WIFI_STA);
  if (simulation_) {
    WiFi.begin(ssid_, password_, 6);  // canal 6 acelera a conexão no Wokwi
  } else {
    WiFi.begin(ssid_, password_);
  }

  const unsigned long start = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - start < timeoutMs) {
    delay(200);
  }
  update();

  // No Wokwi a rede às vezes demora no boot: começa no cenário "estável" e segue monitorando.
  if (!connected_ && simulation_) {
    forceScenario(WifiScenario::STABLE);
    update();
  }
  return connected_;
}

void WifiMonitor::forceScenario(WifiScenario scenario) {
  if (simulation_) scenario_ = scenario;
}

void WifiMonitor::update() {
  switch (scenario_) {
    case WifiScenario::STABLE:
      connected_ = true;
      rssiDbm_   = Limits::SIM_RSSI_STABLE_DBM;
      break;
    case WifiScenario::UNSTABLE:
      connected_ = true;
      rssiDbm_   = Limits::SIM_RSSI_WEAK_DBM;
      break;
    case WifiScenario::DISCONNECTED:
      connected_ = false;
      rssiDbm_   = 0;
      break;
    case WifiScenario::REAL:
      connected_ = (WiFi.status() == WL_CONNECTED);
      rssiDbm_   = connected_ ? WiFi.RSSI() : 0;
      break;
  }
}

// ---------- SdLogger ----------
bool SdLogger::begin(bool resetFile) {
  resetPending_ = resetFile;
  ready_        = mount();
  return ready_;
}

bool SdLogger::append(const Telemetry& t, uint32_t uptimeSec) {
  if (!ready_) ready_ = mount();  // cartão ausente: tenta de novo a cada gravação
  if (!ready_) {
    lastWriteOk_ = false;
    return false;
  }

  File csv = SD.open(path_, FILE_APPEND);
  if (!csv) {
    ready_       = false;
    lastWriteOk_ = false;
    return false;
  }

  csv.printf("%lu,%s,%lu,%.2f,%.3f,%s,%.2f,%.3f,%.1f,%s,%s,%ld,%s\n",
             static_cast<unsigned long>(rows_ + 1), deviceId_, static_cast<unsigned long>(uptimeSec),
             t.flowLpm, t.totalLiters, t.water.label,
             t.sensorVolts, t.currentA, t.powerVa, t.energy.label,
             t.wifi.label, static_cast<long>(t.wifiRssiDbm), severityLabel(t.overall));
  csv.flush();
  fileBytes_ = csv.size();
  csv.close();

  rows_++;
  lastWriteOk_ = true;
  return true;
}

bool SdLogger::mount() {
  SPI.begin(sck_, miso_, mosi_, cs_);
  if (!SD.begin(cs_, SPI, 4000000)) {
    Serial.println("[SD ERRO] Falha ao montar o Cartao MicroSD!");
    return false;
  }

  if (resetPending_ && SD.exists(path_)) SD.remove(path_);
  resetPending_ = false;

  if (!SD.exists(path_)) {
    File csv = SD.open(path_, FILE_WRITE);
    if (!csv) return false;
    csv.println(header_);
    csv.flush();
    fileBytes_ = csv.size();
    csv.close();
  }
  return true;
}

// ---------- LcdDashboard ----------
void LcdDashboard::begin() {
  Wire.begin(sda_, scl_);
  lcd_ = LiquidCrystal_I2C(detectAddress(), COLS, ROWS);
  lcd_.init();
  lcd_.backlight();
}

void LcdDashboard::showMessage(const char* line0, const char* line1) {
  // "%-16s" completa com espaços: apaga o texto antigo sem precisar de lcd.clear() (que pisca)
  char buffer[COLS + 1];
  snprintf(buffer, sizeof(buffer), "%-16s", line0);
  lcd_.setCursor(0, 0);
  lcd_.print(buffer);
  snprintf(buffer, sizeof(buffer), "%-16s", line1);
  lcd_.setCursor(0, 1);
  lcd_.print(buffer);
}

void LcdDashboard::nextScreen() {
  const uint8_t next = (static_cast<uint8_t>(screen_) + 1) % static_cast<uint8_t>(Screen::COUNT);
  screen_ = static_cast<Screen>(next);
}

void LcdDashboard::render(const Telemetry& t, const SdLogger& sd) {
  char line0[COLS + 1];
  char line1[COLS + 1];

  switch (screen_) {
    case Screen::WIFI:
      if (t.wifiConnected) {
        snprintf(line0, sizeof(line0), "WiFi Conectado");
        snprintf(line1, sizeof(line1), "%-8s %4lddBm", t.wifi.label, static_cast<long>(t.wifiRssiDbm));
      } else {
        snprintf(line0, sizeof(line0), "WiFi Desconect.");
        snprintf(line1, sizeof(line1), "Sem Conexao!");
      }
      break;

    case Screen::WATER:
      snprintf(line0, sizeof(line0), "Agua:%s", t.water.label);
      if (t.totalLiters < 10.0f) {
        snprintf(line1, sizeof(line1), "V:%4.1fL/m C:%.1fL", t.flowLpm, t.totalLiters);
      } else {
        snprintf(line1, sizeof(line1), "V:%4.1fL/m C:%.0fL", t.flowLpm, t.totalLiters);
      }
      break;

    case Screen::ENERGY:
      snprintf(line0, sizeof(line0), "Ener:%s", t.energy.label);
      snprintf(line1, sizeof(line1), "I:%5.2fA P:%4dW", t.currentA, static_cast<int>(roundf(t.powerVa)));
      break;

    case Screen::SD:
    default:
      if (sd.ready() && sd.lastWriteOk()) snprintf(line0, sizeof(line0), "SD:OK Gravando1s");
      else if (sd.ready())                snprintf(line0, sizeof(line0), "SD:OK Pronto");
      else                                snprintf(line0, sizeof(line0), "SD:ERRO Falha!");
      snprintf(line1, sizeof(line1), "Reg:#%03lu %5.1fKB",
               static_cast<unsigned long>(sd.rows()), sd.fileBytes() / 1024.0f);
      break;
  }

  showMessage(line0, line1);
}

uint8_t LcdDashboard::detectAddress() {
  // Os módulos I2C de LCD costumam vir em 0x27 ou 0x3F: testa os dois.
  for (uint8_t address : {0x27, 0x3F}) {
    Wire.beginTransmission(address);
    if (Wire.endTransmission() == 0) return address;
  }
  return 0x27;
}

// ---------- AssetMonitor ----------
void AssetMonitor::readSensors() {
  water_.update();
  energy_.read();
  wifi_.update();
}

void AssetMonitor::evaluateAlerts() {
  telemetry_.flowLpm       = water_.flowLpm();
  telemetry_.totalLiters   = water_.totalLiters();
  telemetry_.water         = water_.status();
  telemetry_.sensorVolts   = energy_.sensorVolts();
  telemetry_.currentA      = energy_.currentA();
  telemetry_.powerVa       = energy_.powerVa();
  telemetry_.energy        = energy_.status();
  telemetry_.wifiConnected = wifi_.connected();
  telemetry_.wifiRssiDbm   = wifi_.rssiDbm();
  telemetry_.wifi          = wifi_.status();

  // Regra de negócio: o estado geral é sempre o PIOR entre os três subsistemas.
  const Severity previous = telemetry_.overall;
  Severity worst          = Severity::NORMAL;
  const char* source      = "-";
  const struct { const char* name; Severity severity; } subsystems[] = {
      {"Agua", telemetry_.water.severity},
      {"Energia", telemetry_.energy.severity},
      {"WiFi", telemetry_.wifi.severity},
  };
  for (const auto& subsystem : subsystems) {
    const Severity candidate = worstOf(worst, subsystem.severity);
    if (candidate != worst) {  // achou algo mais grave: guarda quem foi
      worst  = candidate;
      source = subsystem.name;
    }
  }
  telemetry_.overall     = worst;
  telemetry_.alertSource = source;

  if (!hasReported_ || telemetry_.overall != previous) {
    Serial.printf("[ALERTA] Estado geral: %s -> %s (origem: %s)\n",
                  hasReported_ ? severityLabel(previous) : "-", severityLabel(telemetry_.overall), source);
    hasReported_ = true;
  }
}

void AssetMonitor::actuate() {
  led_.indicate(telemetry_.overall);
}

void AssetMonitor::update() {
  readSensors();
  evaluateAlerts();
  actuate();
}

void AssetMonitor::applyWifiScenario(WifiScenario scenario) {
  wifi_.forceScenario(scenario);
  wifi_.update();
  evaluateAlerts();
  actuate();
}

// ============================================================================
// 9. INSTÂNCIAS (os objetos que o setup() e o loop() usam)
// ============================================================================
Button btnMode(Pins::BTN_MODE);
Button btnWifiOk(Pins::BTN_WIFI_OK);
Button btnWifiWeak(Pins::BTN_WIFI_WEAK);
Button btnWifiOff(Pins::BTN_WIFI_OFF);

StatusLed statusLed(Pins::LED_RED, Pins::LED_GREEN, Pins::LED_BLUE);
WaterFlowSensor waterSensor(Pins::WATER_PULSE);
FlowSimulator flowSimulator(Pins::RPM_POT, Pins::MOTOR_A_MINUS, Pins::MOTOR_A_PLUS,
                            Pins::MOTOR_B_PLUS, Pins::MOTOR_B_MINUS);
EnergySensor energySensor(Pins::ENERGY_ADC, WOKWI_SIMULATION_MODE);
WifiMonitor wifiMonitor(WIFI_SSID, WIFI_PASSWORD, WOKWI_SIMULATION_MODE);
SdLogger sdLogger(Pins::SD_CS, Pins::SD_SCK, Pins::SD_MISO, Pins::SD_MOSI, SD_CSV_FILE, CSV_HEADER, DEVICE_ID);
LcdDashboard dashboard(Pins::I2C_SDA, Pins::I2C_SCL);
AssetMonitor monitor(waterSensor, energySensor, wifiMonitor, statusLed);

unsigned long startRunMs     = 0;
unsigned long lastUiUpdateMs = 0;
unsigned long lastSdLogMs    = 0;

// ============================================================================
// 10. FUNÇÕES AUXILIARES USADAS PELO setup() E PELO loop()
// ============================================================================

// Timer sem delay(): devolve true quando "intervalMs" passou desde a última vez.
bool intervalElapsed(unsigned long& lastMs, unsigned long intervalMs) {
  const unsigned long now = millis();
  if (now - lastMs < intervalMs) return false;
  lastMs += intervalMs;                          // mantém o ritmo exato (1 s, 2 s, 3 s...)
  if (now - lastMs >= intervalMs) lastMs = now;  // se atrasou demais, ressincroniza
  return true;
}

// Mostra o resultado de um item do checklist no LCD e no Serial.
void reportBootCheck(uint8_t step, const char* title, bool ok, const char* okLine, const char* failLine) {
  char header[17];
  snprintf(header, sizeof(header), "%u. %s", step, title);
  dashboard.showMessage(header, ok ? okLine : failLine);
  Serial.printf("[DIAG %u/4] %s\n", step, ok ? okLine : failLine);
  delay(Timing::BOOT_CHECK_MS);
}

// Boas-vindas, teste do LED e checklist dos 4 dispositivos.
void runBootSequence() {
  dashboard.showMessage("Ola, Tecnico!", "Sistema JLL G05");
  Serial.println("\n[BOOT 1/3] Ola, Tecnico!");
  delay(Timing::BOOT_STEP_MS);

  dashboard.showMessage("Carregando", "sistema...");
  Serial.println("[BOOT 2/3] Carregando sistema...");
  delay(Timing::BOOT_STEP_MS);

  // Teste de lâmpada: o técnico confere as 3 cores antes da operação.
  dashboard.showMessage("Analisando", "dispositivos...");
  Serial.println("[BOOT 3/3] Analisando dispositivos... (teste do LED: verde, amarelo, vermelho)");
  statusLed.showColor(0, 255, 0);
  delay(Timing::BOOT_STEP_MS / 3);
  statusLed.showColor(255, 50, 0);
  delay(Timing::BOOT_STEP_MS / 3);
  statusLed.showColor(255, 0, 0);
  delay(Timing::BOOT_STEP_MS / 3);
  statusLed.showColor(0, 0, 0);

  reportBootCheck(1, "Cartao SD", sdLogger.begin(RESET_CSV_ON_BOOT), "Cartao SD: OK!", "Cartao SD: ERRO!");

  bool waterOk = waterSensor.begin(!WOKWI_SIMULATION_MODE);
  if (WOKWI_SIMULATION_MODE) waterOk = waterOk && flowSimulator.begin();
  reportBootCheck(2, "Sensor Agua", waterOk, "Sensor Agua: OK!", "Sensor Agua:ERRO");

  reportBootCheck(3, "Sens Energia", energySensor.begin(), "Sensor Ener: OK!", "Sensor Ener:ERRO");

  dashboard.showMessage("4. Modulo WiFi", "Conectando...");
  Serial.printf("[DIAG 4/4] Conectando ao Wi-Fi '%s'...\n", WIFI_SSID);
  reportBootCheck(4, "Modulo WiFi", wifiMonitor.connect(Timing::WIFI_TIMEOUT_MS), "WiFi: OK!", "WiFi: Sem Rede");
}

// Lê os botões. Todos são lidos em toda volta para o debounce de cada um continuar correto.
void handleUserInput() {
  if (btnMode.wasPressed()) {
    dashboard.nextScreen();
    dashboard.render(monitor.telemetry(), sdLogger);
    Serial.printf("[BOTAO MODO] Tela alterada para Modo %u\n", static_cast<uint8_t>(dashboard.screen()));
  }

  if (!WOKWI_SIMULATION_MODE) return;

  const bool okPressed   = btnWifiOk.wasPressed();
  const bool weakPressed = btnWifiWeak.wasPressed();
  const bool offPressed  = btnWifiOff.wasPressed();
  if (!okPressed && !weakPressed && !offPressed) return;

  const WifiScenario scenario = okPressed   ? WifiScenario::STABLE
                              : weakPressed ? WifiScenario::UNSTABLE
                                            : WifiScenario::DISCONNECTED;
  monitor.applyWifiScenario(scenario);
  dashboard.setScreen(Screen::WIFI);
  dashboard.render(monitor.telemetry(), sdLogger);
  Serial.printf("[BOTAO WIFI] Cenario simulado: %s | LED: %s\n",
                monitor.telemetry().wifi.label, severityLabel(monitor.overall()));
}

// Uma linha por segundo no Serial Monitor, espelhando o que foi para o CSV.
void printTelemetry(const Telemetry& t, uint32_t uptimeSec, uint32_t csvRow, bool savedToSd) {
  Serial.printf("[t=%03lus] Agua: %.2f L/m (%.2f L) [%s] | Energia: %.3f A / %.1f VA [%s] | "
                "WiFi: %s (%ld dBm) | Geral: %s | SD: %s #%lu\n",
                static_cast<unsigned long>(uptimeSec), t.flowLpm, t.totalLiters, t.water.label,
                t.currentA, t.powerVa, t.energy.label, t.wifi.label, static_cast<long>(t.wifiRssiDbm),
                severityLabel(t.overall), savedToSd ? "OK" : "FALHA", static_cast<unsigned long>(csvRow));
}

// ============================================================================
// 11. SETUP E LOOP PRINCIPAL
// ============================================================================
void setup() {
  Serial.begin(115200);
  delay(200);

  statusLed.begin();
  btnMode.begin();
  if (WOKWI_SIMULATION_MODE) {
    btnWifiOk.begin();
    btnWifiWeak.begin();
    btnWifiOff.begin();
  }
  dashboard.begin();

  runBootSequence();

  // Descarta os pulsos contados durante o boot e faz a primeira avaliação completa.
  waterSensor.resetCounter();
  monitor.update();
  dashboard.setScreen(Screen::WIFI);
  dashboard.render(monitor.telemetry(), sdLogger);
  Serial.println("[SISTEMA PRONTO] Botao azul: troca a tela | Verde/Amarelo/Vermelho: simulam o Wi-Fi");

  startRunMs = lastUiUpdateMs = lastSdLogMs = millis();
}

void loop() {
  // 1. Botões primeiro, para a resposta ao clique ser imediata.
  handleUserInput();

  // 2. Tarefas contínuas: velocidade do motor simulado e pisca-pisca do LED.
  if (WOKWI_SIMULATION_MODE) flowSimulator.update();
  statusLed.update();

  // 3. A cada 350 ms: lê sensores, avalia alertas, aciona o LED e redesenha o LCD.
  if (intervalElapsed(lastUiUpdateMs, Timing::UI_UPDATE_MS)) {
    monitor.update();
    dashboard.render(monitor.telemetry(), sdLogger);
  }

  // 4. A cada 1 s: grava uma linha no cartão SD e espelha no Serial.
  if (intervalElapsed(lastSdLogMs, Timing::SD_LOG_MS)) {
    const uint32_t uptimeSec = (millis() - startRunMs) / 1000UL;
    const bool saved         = sdLogger.append(monitor.telemetry(), uptimeSec);
    printTelemetry(monitor.telemetry(), uptimeSec, sdLogger.rows(), saved);
  }
}
