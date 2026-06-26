#include <Arduino.h>
#include "config.h"
#include "hmi_service.h"
#include "input_service.h"
#include "safety_controller.h"
#include "telemetry_service.h"

InputService inputs;
SafetyController controller;
HmiService hmi;
TelemetryService telemetry;
uint32_t lastControlTickMs = 0;

void setup() {
  telemetry.begin(115200);
  inputs.begin();
  hmi.begin();
  Serial.println("VCU demo booting: ESP32 operator input, safety state machine, HMI, CAN-style serial telemetry");
}

void loop() {
  const uint32_t now = millis();
  if (now - lastControlTickMs < VcuConfig::ControlPeriodMs) {
    return;
  }
  lastControlTickMs = now;

  const OperatorInput input = inputs.read();
  const ControllerStatus status = controller.tick(input);
  const ActuatorOutput output = controller.outputs(input);

  hmi.write(status, output);
  telemetry.publish(status, input, output);
}
