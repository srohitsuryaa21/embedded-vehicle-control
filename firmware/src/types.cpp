#include "types.h"

const char* stateName(MachineState state) {
  switch (state) {
    case MachineState::Boot: return "BOOT";
    case MachineState::Idle: return "IDLE";
    case MachineState::DriveEnable: return "DRIVE_ENABLE";
    case MachineState::ImplementEnable: return "IMPLEMENT_ENABLE";
    case MachineState::Fault: return "FAULT";
    case MachineState::EmergencyStop: return "EMERGENCY_STOP";
  }
  return "UNKNOWN";
}

const char* faultName(FaultReason fault) {
  switch (fault) {
    case FaultReason::None: return "NONE";
    case FaultReason::StartupInputNotCentered: return "STARTUP_INPUT_NOT_CENTERED";
    case FaultReason::InvalidOperatorInput: return "INVALID_OPERATOR_INPUT";
    case FaultReason::ReceiverSignalLoss: return "RECEIVER_SIGNAL_LOSS";
    case FaultReason::LowBattery: return "LOW_BATTERY";
    case FaultReason::ConflictingRequests: return "CONFLICTING_REQUESTS";
    case FaultReason::EmergencyStopLatched: return "EMERGENCY_STOP_LATCHED";
  }
  return "UNKNOWN";
}

const char* warningName(WarningReason warning) {
  switch (warning) {
    case WarningReason::None: return "NONE";
    case WarningReason::BatteryDerate: return "BATTERY_DERATE";
    case WarningReason::ReceiverMarginLow: return "RECEIVER_MARGIN_LOW";
  }
  return "UNKNOWN";
}
