#include "telemetry_service.h"`n#include "config.h"

void TelemetryService::begin(uint32_t baudRate) {
  Serial.begin(baudRate);
  delay(200);
}

void TelemetryService::publish(const ControllerStatus& status, const OperatorInput& input, const ActuatorOutput& output) const {
  Serial.printf("0x180 VCU_STATUS state=%s command=%s fault=%s warning=%s count=%lu\n",
    stateName(status.state), status.command, faultName(status.fault), warningName(status.warning), status.messageCounter);
  Serial.printf("0x181 OPERATOR_INPUT x=%d y=%d throttle=%d rx=%d battery=%d\n",
    input.joystickX, input.joystickY, input.throttle, input.receiverPulseUs, input.batteryMv);
  Serial.printf("0x182 ACTUATOR_OUTPUT drive=%d steer=%d implement=%d fault=%d warning=%d\n",
    output.drivePwm, output.steeringPercent, output.implementPwm, output.faultLed ? 1 : 0, output.warningLed ? 1 : 0);
  Serial.printf("0x183 DIAGNOSTIC uptime=%lu period=%lu reset_required=%d\n",
    status.uptimeMs, VcuConfig::ControlPeriodMs, strcmp(status.command, "RESET_REQUIRED") == 0 ? 1 : 0);
}
