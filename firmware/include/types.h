#pragma once

#include <Arduino.h>

enum class MachineState {
  Boot,
  Idle,
  DriveEnable,
  ImplementEnable,
  Fault,
  EmergencyStop
};

enum class FaultReason {
  None,
  StartupInputNotCentered,
  InvalidOperatorInput,
  ReceiverSignalLoss,
  LowBattery,
  ConflictingRequests,
  EmergencyStopLatched
};

enum class WarningReason {
  None,
  BatteryDerate,
  ReceiverMarginLow
};

struct OperatorInput {
  int joystickX;
  int joystickY;
  int throttle;
  bool driveSwitch;
  bool implementSwitch;
  bool emergencyStop;
  bool reset;
  int receiverPulseUs;
  int batteryMv;
};

struct ActuatorOutput {
  int drivePwm;
  int steeringPercent;
  int implementPwm;
  bool driveLed;
  bool implementLed;
  bool faultLed;
  bool warningLed;
  bool buzzer;
};

struct ControllerStatus {
  MachineState state;
  FaultReason fault;
  WarningReason warning;
  const char* command;
  uint32_t uptimeMs;
  uint32_t messageCounter;
};

const char* stateName(MachineState state);
const char* faultName(FaultReason fault);
const char* warningName(WarningReason warning);
