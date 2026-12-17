/**
 * @file AssetMonitor.h
 * @brief Monitor do ativo: reúne os sensores de água, energia, ambiente e vibração e o Wi-Fi, decide a cor do LED de
 *        estado pela pior severidade ativa (RF038 / RN23 / RNF10) e guarda a ciência do alerta (RF031 / RN16).
 *        MQTT, SD, LCD e Serial só leem as leituras daqui.
 */
#pragma once

#include <cstdint>

#include "CommandParser.h"
#include "EnergySensor.h"
#include "EnvironmentVibrationSensor.h"
#include "WaterFlowSensor.h"
#include "WifiMonitor.h"
#include "types.h"

class StatusLed;

class AssetMonitor {
public:
  explicit AssetMonitor(StatusLed& statusLed) : statusLed_(statusLed) {}

  /** Liga os sensores (pinos, interrupções e ADC). Chamar depois de Wire.begin(). */
  void begin();

  /** Zera os pulsos contados durante o boot e começa a contar o tempo do primeiro ciclo. */
  void startMeasuring();

  EnergyWindowMeasurement captureEnergyWindow() const { return energy_.captureWindow(); }
  void readEnergyBias(uint32_t& sctMv, uint32_t& zmptMv) const { energy_.readBiasMillivolts(sctMv, zmptMv); }
  void connectWifiAtBoot() { wifi_.connectAtBoot(); }
  void updateWifi() { wifi_.update(); }

  /**
   * Ciclo de 1 s: mede água, energia, ambiente e vibração, atualiza o LED de estado e a ciência do alerta.
   * @param buttonStuckLow Botão do GPIO 32 em curto com o GND (também acende o LED de falha).
   */
  void update(const EnergyWindowMeasurement& window, bool buttonStuckLow);

  const WaterReadings&       water() const       { return water_.readings(); }
  const EnergyReadings&      energy() const      { return energy_.readings(); }
  const EnvironmentReadings& environment() const { return environment_.readings(); }
  const WifiReadings&        wifi() const        { return wifi_.readings(); }
  uint32_t                   uptimeSeconds() const { return uptimeSeconds_; }

  /** Alerta de água: vazão em LENTO ou LIMITE_EXCEDIDO, com o sensor íntegro. */
  bool isWaterAlertActive() const;
  /** Alerta de energia: sobrecarga acima de 16 A, com os sensores íntegros. */
  bool isEnergyAlertActive() const;
  /** Algum alerta ativo que possa receber ciência (RN16). */
  bool hasActiveAlert() const { return isWaterAlertActive() || isEnergyAlertActive(); }

  bool        isAlertAcknowledged() const { return alertAcknowledged_; }
  const char* acknowledgedBy() const      { return acknowledgedByUserId_; }

  /** Mensagem "CIENCIA ALERTA" no LCD, visível por ACK_OVERLAY_DURATION_MS depois da ciência. */
  bool isAckOverlayVisible() const;

  /**
   * Registra a ciência do alerta (RN16): guarda quem viu e quando, liga o marcador do LCD, a mensagem temporária e
   * uma confirmação de um ciclo no LED RGB (branco). Não apaga nem silencia o alerta: no próximo ciclo o LED volta a
   * indicar a condição real. Exige alerta ativo e ainda sem ciência.
   */
  CommandResult acknowledgeAlert(const char* userId);

private:
  void actuate(bool buttonStuckLow);
  void updateAlertAcknowledgement();

  StatusLed&                 statusLed_;
  WaterFlowSensor            water_;
  EnergySensor               energy_;
  EnvironmentVibrationSensor environment_;
  WifiMonitor                wifi_;
  uint32_t                   uptimeSeconds_ = 0;

  bool          alertAcknowledged_   = false; // Alerta ativo já visto por um técnico (não o apaga: só marca como "ciente")
  char          acknowledgedByUserId_[COMMAND_USER_ID_MAX_LENGTH + 1] = {0};
  uint8_t       alertNormalCycles_   = 0;     // Ciclos normais seguidos desde a ciência
  bool          ackOverlayActive_    = false; // Mensagem "CIENCIA ALERTA" visível no LCD
  unsigned long ackOverlayStartedMs_ = 0;
};
