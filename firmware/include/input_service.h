#pragma once

#include "types.h"

class InputService {
public:
  void begin();
  OperatorInput read() const;

private:
  int mapAnalogPercent(int raw, int minOut, int maxOut) const;
};
