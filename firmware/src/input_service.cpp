#include "input_service.h"
#include "config.h"

void InputService::begin() {
  pinMode(VcuConfig::DriveSwitchPin, INPUT_PULLUP);
  pinMode(VcuConfig::ImplementSwitchPin, INPUT_PULLUP);
  pinMode(VcuConfig::EstopPin, INPUT_PULLUP);
  pinMode(VcuConfig::ResetPin, INPUT_PULLUP);
}

int InputService::mapAnalogPercent(int raw, int minOut, int maxOut) const {
  const int value = map(raw, 0, 4095, minOut, maxOut);
  return constrain(value, minOut, maxOut);
}

OperatorInput InputService::read() const {
  return {
    mapAnalogPercent(analogRead(VcuConfig::JoystickXPin), -100, 100),
    mapAnalogPercent(analogRead(VcuConfig::JoystickYPin), -100, 100),
    mapAnalogPercent(analogRead(VcuConfig::ThrottlePin), 0, 100),
    digitalRead(VcuConfig::DriveSwitchPin) == LOW,
    digitalRead(VcuConfig::ImplementSwitchPin) == LOW,
    digitalRead(VcuConfig::EstopPin) == LOW,
    digitalRead(VcuConfig::ResetPin) == LOW,
    1500,
    12000
  };
}
