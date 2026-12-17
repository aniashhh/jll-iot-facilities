#include "ModeButton.h"

#include <Arduino.h>
#include <hal/gpio_ll.h> // gpio_ll_get_level(): lê o pino sem sair da IRAM (ISR do botão)

namespace {
// Estado dividido com a ISR. Fora da ISR, os eventos são lidos e zerados dentro da trava.
volatile DisplayMode currentDisplayMode = MODE_WIFI;
volatile bool        modeChangedFlag    = false;
volatile bool        bootStepClicked    = false;
volatile bool        inBootSequence     = true;
volatile TickType_t  lastBtnIrqTick     = 0;     // Ticks do FreeRTOS: millis() fica na flash e não roda na ISR em IRAM
volatile TickType_t  btnPressStartTick  = 0;     // Instante em que o botão desceu (0 = solto)
volatile bool        longPressFlag      = false; // Toque longo detectado, tratado fora da ISR
portMUX_TYPE         buttonMux          = portMUX_INITIALIZER_UNLOCKED;

/**
 * Lê o botão direto do registrador de entrada. No core 3.x, digitalRead() e gpio_get_level() ficam na flash e não
 * podem rodar numa ISR em IRAM; gpio_ll_get_level() é sempre inline.
 */
inline bool IRAM_ATTR isModeButtonPressedFromIsr() {
  return gpio_ll_get_level(&GPIO, PIN_BTN_MODE) == 0;
}

/** Regras do botão (ver ModeButton.h), chamadas pela ISR já dentro da trava buttonMux. */
void IRAM_ATTR updateModeButtonFromIsr(bool pressed, TickType_t nowTick) {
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
 * ISR do botão, chamada ao apertar e ao soltar. Roda toda na IRAM: o tempo vem do contador do FreeRTOS (millis() fica
 * na flash) e o pino é lido por gpio_ll_get_level().
 */
void IRAM_ATTR onModeButtonISR() {
  const TickType_t nowTick = xTaskGetTickCountFromISR();
  const bool       pressed = isModeButtonPressedFromIsr();

  portENTER_CRITICAL_ISR(&buttonMux);
  updateModeButtonFromIsr(pressed, nowTick);
  portEXIT_CRITICAL_ISR(&buttonMux);
}
}  // namespace

void ModeButton::begin() {
  pinMode(PIN_BTN_MODE, INPUT); // Pull-up externo R10 (10 kΩ); o interno em paralelo baixaria o τ para ~18 ms
  attachInterrupt(digitalPinToInterrupt(PIN_BTN_MODE), onModeButtonISR, CHANGE); // Aperto e soltura: mede o tempo segurado
}

bool ModeButton::isPressed() const {
  return digitalRead(PIN_BTN_MODE) == LOW;
}

bool ModeButton::wasBootStepClicked() const {
  return bootStepClicked;
}

void ModeButton::clearBootStepClick() {
  bootStepClicked = false;
}

void ModeButton::finishBootSequence() {
  portENTER_CRITICAL(&buttonMux);
  inBootSequence     = false;
  modeChangedFlag    = false;
  currentDisplayMode = MODE_WIFI;
  portEXIT_CRITICAL(&buttonMux);
}

ModeButton::Events ModeButton::takeEvents() {
  portENTER_CRITICAL(&buttonMux);
  const Events events = {modeChangedFlag, longPressFlag};
  modeChangedFlag = false;
  longPressFlag   = false;
  portEXIT_CRITICAL(&buttonMux);
  return events;
}

DisplayMode ModeButton::displayMode() const {
  return currentDisplayMode;
}

void ModeButton::checkHealth() {
  if (digitalRead(PIN_BTN_MODE) == LOW) {
    if (lowStartMs_ == 0) {
      lowStartMs_ = millis();
    } else if (millis() - lowStartMs_ > BUTTON_STUCK_LOW_TIMEOUT_MS) {
      stuckLowFault_ = true;
    }
  } else {
    lowStartMs_    = 0;
    stuckLowFault_ = false;
  }
}
