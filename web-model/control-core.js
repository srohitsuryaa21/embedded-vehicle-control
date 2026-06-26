(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.VehicleControl = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  const STATES = Object.freeze({
    BOOT: "BOOT",
    IDLE: "IDLE",
    DRIVE_ENABLE: "DRIVE_ENABLE",
    IMPLEMENT_ENABLE: "IMPLEMENT_ENABLE",
    FAULT: "FAULT",
    EMERGENCY_STOP: "EMERGENCY_STOP"
  });

  const FAULTS = Object.freeze({
    NONE: "NONE",
    STARTUP_INPUT_NOT_CENTERED: "STARTUP_INPUT_NOT_CENTERED",
    INVALID_OPERATOR_INPUT: "INVALID_OPERATOR_INPUT",
    RECEIVER_SIGNAL_LOSS: "RECEIVER_SIGNAL_LOSS",
    LOW_BATTERY: "LOW_BATTERY",
    CONFLICTING_REQUESTS: "CONFLICTING_REQUESTS",
    EMERGENCY_STOP_LATCHED: "EMERGENCY_STOP_LATCHED"
  });

  const WARNINGS = Object.freeze({
    NONE: "NONE",
    BATTERY_DERATE: "BATTERY_DERATE",
    RECEIVER_MARGIN_LOW: "RECEIVER_MARGIN_LOW"
  });

  const LIMITS = Object.freeze({
    receiverMinUs: 1000,
    receiverMaxUs: 2000,
    receiverMarginUs: 50,
    lowBatteryMv: 10500,
    derateBatteryMv: 11000,
    centeredJoystick: 8,
    lowThrottle: 5,
    driveDeadband: 5,
    bootValidCycles: 2,
    maxFaultHistory: 8
  });

  const SCENARIOS = Object.freeze([
    { id: "startup", name: "Startup self-check", inputs: { joystickX: 0, joystickY: 0, throttle: 0, receiverPulseUs: 1500, batteryMv: 12000 } },
    { id: "drive", name: "Drive request", inputs: { joystickX: 18, joystickY: 70, throttle: 45, driveSwitch: true, receiverPulseUs: 1500, batteryMv: 12000 } },
    { id: "implement", name: "Implement request", inputs: { joystickX: 0, joystickY: 0, throttle: 0, implementSwitch: true, receiverPulseUs: 1500, batteryMv: 12000 } },
    { id: "receiver-loss", name: "Receiver loss fault", inputs: { joystickX: 0, joystickY: 0, throttle: 0, receiverPulseUs: 900, batteryMv: 12000 } },
    { id: "low-battery", name: "Low battery fault", inputs: { joystickX: 0, joystickY: 0, throttle: 0, receiverPulseUs: 1500, batteryMv: 10200 } },
    { id: "estop", name: "Emergency stop latch", inputs: { joystickX: 0, joystickY: 0, throttle: 0, emergencyStop: true, receiverPulseUs: 1500, batteryMv: 12000 } }
  ]);

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, Number(value)));
  }

  function bool(value) {
    return value === true || value === "true" || value === 1 || value === "1";
  }

  function normalizeInputs(input = {}) {
    return {
      joystickX: Number(input.joystickX ?? 0),
      joystickY: Number(input.joystickY ?? 0),
      throttle: Number(input.throttle ?? 0),
      driveSwitch: bool(input.driveSwitch),
      implementSwitch: bool(input.implementSwitch),
      emergencyStop: bool(input.emergencyStop),
      reset: bool(input.reset),
      receiverPulseUs: Number(input.receiverPulseUs ?? 1500),
      batteryMv: Number(input.batteryMv ?? 12000)
    };
  }

  function isCentered(input) {
    return Math.abs(input.joystickX) <= LIMITS.centeredJoystick && Math.abs(input.joystickY) <= LIMITS.centeredJoystick && input.throttle <= LIMITS.lowThrottle;
  }

  function validateInput(input) {
    if (!Number.isFinite(input.joystickX) || !Number.isFinite(input.joystickY) || !Number.isFinite(input.throttle) || input.joystickX < -100 || input.joystickX > 100 || input.joystickY < -100 || input.joystickY > 100 || input.throttle < 0 || input.throttle > 100) {
      return FAULTS.INVALID_OPERATOR_INPUT;
    }
    if (!Number.isFinite(input.receiverPulseUs) || input.receiverPulseUs < LIMITS.receiverMinUs || input.receiverPulseUs > LIMITS.receiverMaxUs) {
      return FAULTS.RECEIVER_SIGNAL_LOSS;
    }
    if (!Number.isFinite(input.batteryMv) || input.batteryMv < LIMITS.lowBatteryMv) {
      return FAULTS.LOW_BATTERY;
    }
    if (input.driveSwitch && input.implementSwitch) {
      return FAULTS.CONFLICTING_REQUESTS;
    }
    return FAULTS.NONE;
  }

  function warningFor(input) {
    if (input.batteryMv < LIMITS.derateBatteryMv) return WARNINGS.BATTERY_DERATE;
    if (input.receiverPulseUs < LIMITS.receiverMinUs + LIMITS.receiverMarginUs || input.receiverPulseUs > LIMITS.receiverMaxUs - LIMITS.receiverMarginUs) return WARNINGS.RECEIVER_MARGIN_LOW;
    return WARNINGS.NONE;
  }

  class VehicleController {
    constructor(options = {}) {
      this.state = STATES.BOOT;
      this.faultReason = FAULTS.NONE;
      this.warning = WARNINGS.NONE;
      this.selfCheckCounter = 0;
      this.messageCounter = 0;
      this.tickMs = Number(options.tickMs ?? 100);
      this.uptimeMs = 0;
      this.lastCommand = "SELF_CHECK";
      this.faultHistory = [];
      this.lastTransition = "BOOT";
    }

    recordFault(fault) {
      if (fault === FAULTS.NONE) return;
      const latest = this.faultHistory[this.faultHistory.length - 1];
      if (!latest || latest.reason !== fault || latest.state !== this.state) {
        this.faultHistory.push({ count: this.messageCounter + 1, state: this.state, reason: fault, uptimeMs: this.uptimeMs });
      }
      if (this.faultHistory.length > LIMITS.maxFaultHistory) this.faultHistory.shift();
    }

    transition(nextState, command, fault = this.faultReason) {
      if (this.state !== nextState) this.lastTransition = `${this.state}->${nextState}`;
      this.state = nextState;
      this.faultReason = fault;
      this.lastCommand = command;
      this.recordFault(fault);
    }

    resetIfSafe(input) {
      const fault = validateInput(input);
      const safeToReset = input.reset && !input.emergencyStop && fault === FAULTS.NONE && isCentered(input);
      if (!safeToReset) return false;
      this.selfCheckCounter = LIMITS.bootValidCycles;
      this.transition(STATES.IDLE, "RESET_ACCEPTED", FAULTS.NONE);
      return true;
    }

    tick(rawInput) {
      const input = normalizeInputs(rawInput);
      const validationFault = validateInput(input);
      this.uptimeMs += this.tickMs;
      this.warning = validationFault === FAULTS.NONE ? warningFor(input) : WARNINGS.NONE;

      if (input.emergencyStop) {
        this.transition(STATES.EMERGENCY_STOP, "OUTPUTS_DISABLED", FAULTS.EMERGENCY_STOP_LATCHED);
      } else if (this.state === STATES.EMERGENCY_STOP || this.state === STATES.FAULT) {
        if (!this.resetIfSafe(input)) this.lastCommand = "RESET_REQUIRED";
      } else if (validationFault !== FAULTS.NONE) {
        this.transition(STATES.FAULT, "OUTPUTS_DISABLED", validationFault);
      } else if (this.state === STATES.BOOT) {
        if (!isCentered(input)) {
          this.transition(STATES.FAULT, "SELF_CHECK_FAILED", FAULTS.STARTUP_INPUT_NOT_CENTERED);
        } else {
          this.selfCheckCounter += 1;
          this.lastCommand = "SELF_CHECK";
          if (this.selfCheckCounter >= LIMITS.bootValidCycles) this.transition(STATES.IDLE, "READY", FAULTS.NONE);
        }
      } else if (input.driveSwitch && input.throttle > LIMITS.driveDeadband) {
        this.transition(STATES.DRIVE_ENABLE, input.joystickY >= 0 ? "DRIVE_FORWARD" : "DRIVE_REVERSE", FAULTS.NONE);
      } else if (input.implementSwitch) {
        this.transition(STATES.IMPLEMENT_ENABLE, "IMPLEMENT_ACTIVE", FAULTS.NONE);
      } else {
        this.transition(STATES.IDLE, "STANDBY", FAULTS.NONE);
      }

      const outputs = this.outputs(input);
      const messages = this.messages(input, outputs);
      return {
        state: this.state,
        faultReason: this.faultReason,
        warning: this.warning,
        command: this.lastCommand,
        uptimeMs: this.uptimeMs,
        lastTransition: this.lastTransition,
        faultHistory: this.faultHistory.slice(),
        outputs,
        messages,
        messageCounter: this.messageCounter
      };
    }

    outputs(input) {
      const driveActive = this.state === STATES.DRIVE_ENABLE;
      const implementActive = this.state === STATES.IMPLEMENT_ENABLE;
      const faultActive = this.state === STATES.FAULT || this.state === STATES.EMERGENCY_STOP;
      const derateFactor = this.warning === WARNINGS.BATTERY_DERATE ? 0.65 : 1;
      return {
        drivePwm: driveActive ? Math.round(clamp(input.throttle, 0, 100) * 2.55 * derateFactor) : 0,
        steeringPercent: driveActive ? Math.round(clamp(input.joystickX, -100, 100)) : 0,
        implementPwm: implementActive ? 180 : 0,
        driveLed: driveActive,
        implementLed: implementActive,
        faultLed: faultActive,
        warningLed: this.warning !== WARNINGS.NONE,
        buzzer: faultActive
      };
    }

    messages(input, outputs) {
      this.messageCounter += 1;
      return [
        { id: "0x180", name: "VCU_STATUS", periodMs: this.tickMs, data: [this.state, this.lastCommand, this.faultReason, `warn=${this.warning}`] },
        { id: "0x181", name: "OPERATOR_INPUT", periodMs: this.tickMs, data: [`x=${Math.round(input.joystickX)}`, `y=${Math.round(input.joystickY)}`, `thr=${Math.round(input.throttle)}`, `rx=${Math.round(input.receiverPulseUs)}`] },
        { id: "0x182", name: "ACTUATOR_OUTPUT", periodMs: this.tickMs, data: [`drive=${outputs.drivePwm}`, `steer=${outputs.steeringPercent}`, `impl=${outputs.implementPwm}`, `fault=${outputs.faultLed ? 1 : 0}`] },
        { id: "0x183", name: "DIAGNOSTIC", periodMs: 500, data: [`uptime=${this.uptimeMs}`, `transition=${this.lastTransition}`, `faults=${this.faultHistory.length}`, `reset=${this.lastCommand === "RESET_ACCEPTED" ? 1 : 0}`] }
      ];
    }
  }

  return { STATES, FAULTS, WARNINGS, LIMITS, SCENARIOS, VehicleController, normalizeInputs, validateInput, warningFor, isCentered };
});
