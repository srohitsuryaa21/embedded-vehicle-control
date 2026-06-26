#pragma once

#include "types.h"

class TelemetryService {
public:
  void begin(uint32_t baudRate = 115200);
  void publish(const ControllerStatus& status, const OperatorInput& input, const ActuatorOutput& output) const;
};
