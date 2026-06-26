#include "safety_controller.h"
#include "config.h"

SafetyController::SafetyController()
  : state_(MachineState::Boot),
    fault_(FaultReason::None),
    warning_(WarningReason::None),
    command_("SELF_CHECK"),
    selfCheckCounter_(0),
    uptimeMs_(0),
    messageCounter_(0) {}

bool SafetyController::centered(const OperatorInput& input) const {
  return abs(input.joystickX) <= VcuConfig::JoystickCenteredPercent &&
         abs(input.joystickY) <= VcuConfig::JoystickCenteredPercent &&
         input.throttle <= VcuConfig::LowThrottlePercent;
}

FaultReason SafetyController::validate(const OperatorInput& input) const {
  if (input.joystickX < -100 || input.joystickX > 100 ||
      input.joystickY < -100 || input.joystickY > 100 ||
      input.throttle < 0 || input.throttle > 100) {
    return FaultReason::InvalidOperatorInput;
  }

  if (input.receiverPulseUs < VcuConfig::ReceiverMinUs || input.receiverPulseUs > VcuConfig::ReceiverMaxUs) {
    return FaultReason::ReceiverSignalLoss;
  }

  if (input.batteryMv < VcuConfig::LowBatteryMv) {
    return FaultReason::LowBattery;
  }

  if (input.driveSwitch && input.implementSwitch) {
    return FaultReason::ConflictingRequests;
  }

  return FaultReason::None;
}

WarningReason SafetyController::warningFor(const OperatorInput& input) const {
  if (input.batteryMv < VcuConfig::DerateBatteryMv) {
    return WarningReason::BatteryDerate;
  }

  if (input.receiverPulseUs < VcuConfig::ReceiverMinUs + VcuConfig::ReceiverMarginUs ||
      input.receiverPulseUs > VcuConfig::ReceiverMaxUs - VcuConfig::ReceiverMarginUs) {
    return WarningReason::ReceiverMarginLow;
  }

  return WarningReason::None;
}

void SafetyController::transition(MachineState state, const char* command, FaultReason fault) {
  state_ = state;
  command_ = command;
  fault_ = fault;
}

bool SafetyController::resetIfSafe(const OperatorInput& input) {
  const FaultReason currentFault = validate(input);
  if (input.reset && !input.emergencyStop && currentFault == FaultReason::None && centered(input)) {
    selfCheckCounter_ = 2;
    transition(MachineState::Idle, "RESET_ACCEPTED", FaultReason::None);
    return true;
  }
  return false;
}

ControllerStatus SafetyController::tick(const OperatorInput& input) {
  uptimeMs_ += VcuConfig::ControlPeriodMs;
  messageCounter_ += 1;
  const FaultReason validationFault = validate(input);
  warning_ = validationFault == FaultReason::None ? warningFor(input) : WarningReason::None;

  if (input.emergencyStop) {
    transition(MachineState::EmergencyStop, "OUTPUTS_DISABLED", FaultReason::EmergencyStopLatched);
  } else if (state_ == MachineState::EmergencyStop || state_ == MachineState::Fault) {
    if (!resetIfSafe(input)) {
      command_ = "RESET_REQUIRED";
    }
  } else if (validationFault != FaultReason::None) {
    transition(MachineState::Fault, "OUTPUTS_DISABLED", validationFault);
  } else if (state_ == MachineState::Boot) {
    if (!centered(input)) {
      transition(MachineState::Fault, "SELF_CHECK_FAILED", FaultReason::StartupInputNotCentered);
    } else {
      selfCheckCounter_ += 1;
      command_ = "SELF_CHECK";
      if (selfCheckCounter_ >= 2) {
        transition(MachineState::Idle, "READY", FaultReason::None);
      }
    }
  } else if (input.driveSwitch && input.throttle > VcuConfig::DriveDeadbandPercent) {
    transition(MachineState::DriveEnable, input.joystickY >= 0 ? "DRIVE_FORWARD" : "DRIVE_REVERSE", FaultReason::None);
  } else if (input.implementSwitch) {
    transition(MachineState::ImplementEnable, "IMPLEMENT_ACTIVE", FaultReason::None);
  } else {
    transition(MachineState::Idle, "STANDBY", FaultReason::None);
  }

  return { state_, fault_, warning_, command_, uptimeMs_, messageCounter_ };
}

ActuatorOutput SafetyController::outputs(const OperatorInput& input) const {
  const bool driveActive = state_ == MachineState::DriveEnable;
  const bool implementActive = state_ == MachineState::ImplementEnable;
  const bool faultActive = state_ == MachineState::Fault || state_ == MachineState::EmergencyStop;
  const float derate = warning_ == WarningReason::BatteryDerate ? 0.65f : 1.0f;
  const int drivePwm = static_cast<int>(round(map(input.throttle, 0, 100, 0, 255) * derate));

  return {
    driveActive ? constrain(drivePwm, 0, 255) : 0,
    driveActive ? input.joystickX : 0,
    implementActive ? VcuConfig::ImplementPwm : 0,
    driveActive,
    implementActive,
    faultActive,
    warning_ != WarningReason::None,
    faultActive
  };
}
