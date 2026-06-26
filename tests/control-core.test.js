const assert = require("node:assert/strict");
const { VehicleController, STATES, FAULTS, WARNINGS, validateInput, warningFor } = require("../web-model/control-core");

function baseInput(overrides = {}) {
  return {
    joystickX: 0,
    joystickY: 0,
    throttle: 0,
    driveSwitch: false,
    implementSwitch: false,
    emergencyStop: false,
    reset: false,
    receiverPulseUs: 1500,
    batteryMv: 12000,
    ...overrides
  };
}

function bootReady(controller) {
  controller.tick(baseInput());
  return controller.tick(baseInput());
}

{
  const controller = new VehicleController();
  const result = bootReady(controller);
  assert.equal(result.state, STATES.IDLE);
  assert.equal(result.faultReason, FAULTS.NONE);
  assert.equal(result.command, "READY");
}

{
  const controller = new VehicleController();
  bootReady(controller);
  const result = controller.tick(baseInput({ driveSwitch: true, throttle: 40, joystickY: 75 }));
  assert.equal(result.state, STATES.DRIVE_ENABLE);
  assert.equal(result.command, "DRIVE_FORWARD");
  assert.equal(result.outputs.driveLed, true);
  assert.equal(result.outputs.drivePwm, 102);
}

{
  const controller = new VehicleController();
  bootReady(controller);
  const result = controller.tick(baseInput({ driveSwitch: true, throttle: 50, joystickY: -10 }));
  assert.equal(result.command, "DRIVE_REVERSE");
}

{
  const controller = new VehicleController();
  bootReady(controller);
  const result = controller.tick(baseInput({ implementSwitch: true }));
  assert.equal(result.state, STATES.IMPLEMENT_ENABLE);
  assert.equal(result.outputs.implementLed, true);
}

{
  const controller = new VehicleController();
  bootReady(controller);
  const result = controller.tick(baseInput({ driveSwitch: true, implementSwitch: true, throttle: 30 }));
  assert.equal(result.state, STATES.FAULT);
  assert.equal(result.faultReason, FAULTS.CONFLICTING_REQUESTS);
  assert.equal(result.faultHistory.length, 1);
}

{
  const controller = new VehicleController();
  bootReady(controller);
  controller.tick(baseInput({ emergencyStop: true }));
  const stillLatched = controller.tick(baseInput({ emergencyStop: false }));
  assert.equal(stillLatched.state, STATES.EMERGENCY_STOP);
  assert.equal(stillLatched.command, "RESET_REQUIRED");
  const reset = controller.tick(baseInput({ reset: true }));
  assert.equal(reset.state, STATES.IDLE);
  assert.equal(reset.command, "RESET_ACCEPTED");
}

{
  const controller = new VehicleController();
  bootReady(controller);
  const result = controller.tick(baseInput({ receiverPulseUs: 900 }));
  assert.equal(result.state, STATES.FAULT);
  assert.equal(result.faultReason, FAULTS.RECEIVER_SIGNAL_LOSS);
}

{
  const controller = new VehicleController();
  const result = controller.tick(baseInput({ joystickX: 20 }));
  assert.equal(result.state, STATES.FAULT);
  assert.equal(result.faultReason, FAULTS.STARTUP_INPUT_NOT_CENTERED);
}

{
  const fault = validateInput(baseInput({ batteryMv: 10250 }));
  assert.equal(fault, FAULTS.LOW_BATTERY);
}

{
  const warning = warningFor(baseInput({ batteryMv: 10800 }));
  assert.equal(warning, WARNINGS.BATTERY_DERATE);
  const controller = new VehicleController();
  bootReady(controller);
  const result = controller.tick(baseInput({ driveSwitch: true, throttle: 100, batteryMv: 10800 }));
  assert.equal(result.state, STATES.DRIVE_ENABLE);
  assert.equal(result.warning, WARNINGS.BATTERY_DERATE);
  assert.equal(result.outputs.drivePwm, 166);
}

{
  const warning = warningFor(baseInput({ receiverPulseUs: 1030 }));
  assert.equal(warning, WARNINGS.RECEIVER_MARGIN_LOW);
}

{
  const controller = new VehicleController();
  const result = bootReady(controller);
  assert.equal(result.messages.length, 4);
  assert.deepEqual(result.messages.map((message) => message.id), ["0x180", "0x181", "0x182", "0x183"]);
}

console.log("Embedded vehicle control model tests passed.");
