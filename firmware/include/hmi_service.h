#pragma once

#include "types.h"

class HmiService {
public:
  void begin();
  void write(const ControllerStatus& status, const ActuatorOutput& output) const;
};
