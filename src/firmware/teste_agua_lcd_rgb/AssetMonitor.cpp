#include "AssetMonitor.h"

#include <Arduino.h>
#include <cstring>

#include "StatusLed.h"
#include "SystemHealth.h"

void AssetMonitor::begin() {
  water_.begin();
  energy_.begin();
  environment_.begin();
}

void AssetMonitor::startMeasuring() {
  water_.restart();
  environment_.resetVibrationPulses();
}

void AssetMonitor::update(const EnergyWindowMeasurement& window, bool buttonStuckLow) {
  ++uptimeSeconds_;
  const float elapsedSec = water_.update();
  energy_.update(window, elapsedSec);
  environment_.update(elapsedSec);
  actuate(buttonStuckLow);

  updateAlertAcknowledgement();
  if (ackOverlayActive_ && !isAckOverlayVisible()) ackOverlayActive_ = false;
}

bool AssetMonitor::isWaterAlertActive() const {
  const WaterReadings& readings = water_.readings();
  if (readings.sensorFault) return false;
  return strcmp(readings.status, "LENTO") == 0 || strcmp(readings.status, "LIMITE_EXCEDIDO") == 0;
}

bool AssetMonitor::isEnergyAlertActive() const {
  const EnergyReadings& readings = energy_.readings();
  return readings.valid && strcmp(readings.status, "ALERTA_SOBRECARGA") == 0;
}

bool AssetMonitor::isAckOverlayVisible() const {
  return ackOverlayActive_ && millis() - ackOverlayStartedMs_ < ACK_OVERLAY_DURATION_MS;
}

CommandResult AssetMonitor::acknowledgeAlert(const char* userId) {
  if (!hasActiveAlert()) return CMD_ERR_NO_ACTIVE_ALERT;
  if (alertAcknowledged_) return CMD_ERR_ALERT_ALREADY_ACKNOWLEDGED;

  alertAcknowledged_ = true;
  alertNormalCycles_ = 0;
  snprintf(acknowledgedByUserId_, sizeof(acknowledgedByUserId_), "%s", userId);
  char acknowledgedAt[ACK_TIMESTAMP_BUFFER_SIZE];
  if (!WifiMonitor::formatUtcTimestamp(acknowledgedAt, sizeof(acknowledgedAt))) {
    snprintf(acknowledgedAt, sizeof(acknowledgedAt), "uptime=%lus", (unsigned long)uptimeSeconds_);
  }

  ackOverlayActive_    = true;
  ackOverlayStartedMs_ = millis();
  statusLed_.showWhite(); // Branco por um ciclo: confirmação visual da ciência

  serialPrintFormatted("[CMD OK] %s por '%s' em %s | alertas ativos: agua=%s energia=%s\n",
                       COMMAND_ACKNOWLEDGE_ALERT, acknowledgedByUserId_, acknowledgedAt,
                       isWaterAlertActive() ? water_.readings().status : "-",
                       isEnergyAlertActive() ? energy_.readings().status : "-");
  return CMD_ACCEPTED;
}

/**
 * Cor do LED RGB pela pior severidade ativa no nó (RF038 / RN23 / RNF10): falha de hardware primeiro; depois o estado
 * da água. Com a água parada, verde se a energia está em uso e vermelho em repouso.
 */
void AssetMonitor::actuate(bool buttonStuckLow) {
  const WaterReadings&  water  = water_.readings();
  const EnergyReadings& energy = energy_.readings();
  if (energy.fault != FAULT_NONE || water.sensorFault || buttonStuckLow) {
    statusLed_.showPurple(); // Roxo/Magenta: Alerta de falha física ou curto
    return;
  }

  if (strcmp(water.status, "PARADO") == 0) {
    if (isfinite(energy.activePowerW) && energy.activePowerW > ACTIVE_POWER_IN_USE_MIN_W) {
      statusLed_.showGreen(); // Energia em uso normal -> LED Verde
    } else {
      statusLed_.showRed();   // Repouso -> LED Vermelho
    }
  } else if (strcmp(water.status, "LENTO") == 0) {
    statusLed_.showYellow();
  } else if (strcmp(water.status, "NORMAL") == 0) {
    statusLed_.showGreen();
  } else {
    statusLed_.showOrange();
  }
}

/**
 * Desfaz a ciência quando o alerta termina: depois de ALERT_CLEAR_CYCLES ciclos normais seguidos (como a RN15), o "*"
 * some do LCD. Se o alerta voltar antes disso, a contagem recomeça.
 */
void AssetMonitor::updateAlertAcknowledgement() {
  if (!alertAcknowledged_) return;

  if (hasActiveAlert()) {
    alertNormalCycles_ = 0;
    return;
  }

  if (++alertNormalCycles_ >= ALERT_CLEAR_CYCLES) {
    alertAcknowledged_ = false;
    alertNormalCycles_ = 0;
    serialPrintFormatted("[CIENCIA] Encerrada: alerta normalizado por %u ciclos seguidos (ciencia de '%s').\n",
                         (unsigned int)ALERT_CLEAR_CYCLES, acknowledgedByUserId_);
  }
}
