#pragma once

#include "types.h"

class SafetyController {
public:
  SafetyController();
  ControllerStatus tick(const OperatorInput& input);
  ActuatorOutput outputs(const OperatorInput& input) const;

private:
  MachineState state_;
  FaultReason fault_;
  WarningReason warning_;
  const char* command_;
  uint8_t selfCheckCounter_;
  uint32_t uptimeMs_;
  uint32_t messageCounter_;

  bool centered(const OperatorInput& input) const;
  FaultReason validate(const OperatorInput& input) const;
  WarningReason warningFor(const OperatorInput& input) const;
  bool resetIfSafe(const OperatorInput& input);
  void transition(MachineState state, const char* command, FaultReason fault);
};
