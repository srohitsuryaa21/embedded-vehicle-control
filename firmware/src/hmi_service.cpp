#include "hmi_service.h"
#include "config.h"

void HmiService::begin() {
  pinMode(VcuConfig::DriveLedPin, OUTPUT);
  pinMode(VcuConfig::ImplementLedPin, OUTPUT);
  pinMode(VcuConfig::FaultLedPin, OUTPUT);
  pinMode(VcuConfig::WarningLedPin, OUTPUT);
  pinMode(VcuConfig::BuzzerPin, OUTPUT);
}

void HmiService::write(const ControllerStatus& status, const ActuatorOutput& output) const {
  analogWrite(VcuConfig::DriveLedPin, output.drivePwm);
  digitalWrite(VcuConfig::ImplementLedPin, output.implementLed ? HIGH : LOW);
  digitalWrite(VcuConfig::FaultLedPin, output.faultLed ? HIGH : LOW);
  digitalWrite(VcuConfig::WarningLedPin, output.warningLed ? HIGH : LOW);
  digitalWrite(VcuConfig::BuzzerPin, output.buzzer ? HIGH : LOW);

  if (status.messageCounter % 5 == 0) {
    Serial.printf("HMI mode=%s fault=%s warning=%s command=%s uptime=%lu\n",
      stateName(status.state), faultName(status.fault), warningName(status.warning), status.command, status.uptimeMs);
  }
}
