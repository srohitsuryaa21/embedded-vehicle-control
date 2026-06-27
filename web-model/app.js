let controller = new VehicleControl.VehicleController();
let vehiclePosition = 48;
let lastResult = null;

const fields = {
  joystickX: document.querySelector("#joystickX"),
  joystickY: document.querySelector("#joystickY"),
  throttle: document.querySelector("#throttle"),
  receiverPulseUs: document.querySelector("#receiverPulseUs"),
  batteryMv: document.querySelector("#batteryMv"),
  driveSwitch: document.querySelector("#driveSwitch"),
  implementSwitch: document.querySelector("#implementSwitch"),
  emergencyStop: document.querySelector("#emergencyStop"),
  reset: document.querySelector("#reset")
};

const missionCopy = {
  startup: {
    title: "Wake up the controller",
    body: "The machine only becomes ready when joystick and throttle are centered for two safe ticks."
  },
  drive: {
    title: "Drive across the test lane",
    body: "Drive switch plus throttle enables drive power. Steering moves the vehicle on the lane."
  },
  implement: {
    title: "Run the front tool",
    body: "Implement mode powers the blade/tool, but only when drive mode is not requested."
  },
  "receiver-loss": {
    title: "Lose radio signal",
    body: "Bad receiver pulse means command signal is unsafe, so the controller disables outputs."
  },
  "low-battery": {
    title: "Low battery shutdown",
    body: "Below the safety threshold, the controller enters fault and keeps outputs disabled."
  },
  estop: {
    title: "Emergency stop drill",
    body: "E-stop always wins. Release it, center controls, then press Safe reset to recover."
  }
};

function readInputs() {
  return {
    joystickX: Number(fields.joystickX.value),
    joystickY: Number(fields.joystickY.value),
    throttle: Number(fields.throttle.value),
    receiverPulseUs: Number(fields.receiverPulseUs.value),
    batteryMv: Number(fields.batteryMv.value),
    driveSwitch: fields.driveSwitch.checked,
    implementSwitch: fields.implementSwitch.checked,
    emergencyStop: fields.emergencyStop.checked,
    reset: fields.reset.checked
  };
}

function setInputs(values) {
  const input = VehicleControl.normalizeInputs(values);
  fields.joystickX.value = input.joystickX;
  fields.joystickY.value = input.joystickY;
  fields.throttle.value = input.throttle;
  fields.receiverPulseUs.value = input.receiverPulseUs;
  fields.batteryMv.value = input.batteryMv;
  fields.driveSwitch.checked = input.driveSwitch;
  fields.implementSwitch.checked = input.implementSwitch;
  fields.emergencyStop.checked = input.emergencyStop;
  fields.reset.checked = input.reset;
}

function setText(id, value) {
  document.querySelector(id).textContent = value;
}

function setLamp(id, active, variant = "active") {
  const element = document.querySelector(id);
  element.classList.toggle("active", active && variant === "active");
  element.classList.toggle("fault-active", active && variant === "fault");
  element.classList.toggle("warn-active", active && variant === "warn");
}

function friendlyState(result) {
  if (result.state === VehicleControl.STATES.BOOT) return "Boot check running. Keep everything centered.";
  if (result.state === VehicleControl.STATES.IDLE) return "Ready and waiting. Choose Drive or Implement to command the machine.";
  if (result.state === VehicleControl.STATES.DRIVE_ENABLE) return result.command === "DRIVE_REVERSE" ? "Reverse drive is active. The controller is allowing motion." : "Forward drive is active. Throttle controls power.";
  if (result.state === VehicleControl.STATES.IMPLEMENT_ENABLE) return "Implement output is active. Drive is locked out while the tool runs.";
  if (result.state === VehicleControl.STATES.EMERGENCY_STOP) return "Emergency stop is latched. Release E-stop, center controls, then use Safe reset.";
  if (result.faultReason === VehicleControl.FAULTS.RECEIVER_SIGNAL_LOSS) return "Radio signal is outside the safe pulse range. Outputs stay disabled.";
  if (result.faultReason === VehicleControl.FAULTS.LOW_BATTERY) return "Battery is below the safe threshold. The controller has shut down outputs.";
  if (result.faultReason === VehicleControl.FAULTS.CONFLICTING_REQUESTS) return "Drive and implement were requested together. The controller rejected the conflict.";
  if (result.faultReason === VehicleControl.FAULTS.STARTUP_INPUT_NOT_CENTERED) return "Startup failed because controls were not centered.";
  return "A safety fault is latched. Center controls and press Safe reset.";
}

function warningText(result) {
  if (result.warning === VehicleControl.WARNINGS.BATTERY_DERATE) return "Battery is weak, so drive power is limited.";
  if (result.warning === VehicleControl.WARNINGS.RECEIVER_MARGIN_LOW) return "Radio signal is near the edge of the safe range.";
  return "";
}

function renderScenarioButtons() {
  const panel = document.querySelector("#scenarios");
  panel.innerHTML = "";
  VehicleControl.SCENARIOS.forEach((scenario) => {
    const copy = missionCopy[scenario.id];
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mission-card";
    button.innerHTML = `<span>${scenario.name}</span><small>${copy.body}</small>`;
    button.addEventListener("click", () => {
      if (scenario.id === "startup") {
        controller = new VehicleControl.VehicleController();
        vehiclePosition = 48;
      }
      setText("#missionTitle", copy.title);
      setInputs(scenario.inputs);
      tick();
    });
    panel.appendChild(button);
  });
}

function updateReadouts() {
  setText("#joyXOut", fields.joystickX.value);
  setText("#joyYOut", fields.joystickY.value);
  setText("#throttleOut", `${fields.throttle.value}%`);
  setText("#receiverOut", `${fields.receiverPulseUs.value} us`);
  setText("#batteryOut", `${fields.batteryMv.value} mV`);
}

function renderMessages(messages) {
  const list = document.querySelector("#messages");
  list.innerHTML = "";
  messages.forEach((message) => {
    const item = document.createElement("li");
    item.innerHTML = `<b>${message.id}</b><strong>${message.name}</strong><span>${message.data.join(" | ")}</span>`;
    list.appendChild(item);
  });
}

function renderFaultHistory(history) {
  const list = document.querySelector("#faultHistory");
  list.innerHTML = "";

  if (history.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "No faults yet. Keep the machine safe.";
    list.appendChild(empty);
    return;
  }

  history.slice().reverse().forEach((fault) => {
    const item = document.createElement("li");
    item.innerHTML = `<b>#${fault.count}</b><strong>${fault.reason}</strong><span>${fault.state} at ${fault.uptimeMs} ms</span>`;
    list.appendChild(item);
  });
}

function renderScene(result, input) {
  const vehicle = document.querySelector("#vehicle");
  const arena = document.querySelector("#arena");
  const banner = document.querySelector("#sceneBanner");
  const blade = document.querySelector("#blade");
  const driveDirection = input.joystickY >= 0 ? 1 : -1;

  if (result.state === VehicleControl.STATES.DRIVE_ENABLE) {
    vehiclePosition += driveDirection * Math.max(0.4, result.outputs.drivePwm / 95);
  }
  vehiclePosition = Math.max(8, Math.min(84, vehiclePosition));

  const laneOffset = Math.round(input.joystickX * 0.16);
  vehicle.style.left = `${vehiclePosition}%`;
  vehicle.style.transform = `translateX(-50%) translateY(${laneOffset}px) rotate(${input.joystickX * 0.035}deg)`;
  vehicle.style.setProperty("--wheel-speed", result.state === VehicleControl.STATES.DRIVE_ENABLE ? "0.38s" : "1.8s");

  arena.dataset.state = result.state.toLowerCase();
  arena.classList.toggle("is-fault", result.outputs.faultLed);
  arena.classList.toggle("is-warning", result.outputs.warningLed);
  arena.classList.toggle("is-driving", result.state === VehicleControl.STATES.DRIVE_ENABLE);
  arena.classList.toggle("is-implement", result.state === VehicleControl.STATES.IMPLEMENT_ENABLE);
  blade.classList.toggle("active", result.state === VehicleControl.STATES.IMPLEMENT_ENABLE);

  if (result.outputs.faultLed) {
    banner.textContent = result.state === VehicleControl.STATES.EMERGENCY_STOP ? "EMERGENCY STOP" : "FAULT LATCHED";
  } else if (result.outputs.warningLed) {
    banner.textContent = "WARNING: LIMITED POWER";
  } else if (result.state === VehicleControl.STATES.DRIVE_ENABLE) {
    banner.textContent = "DRIVE ENABLED";
  } else if (result.state === VehicleControl.STATES.IMPLEMENT_ENABLE) {
    banner.textContent = "IMPLEMENT ACTIVE";
  } else if (result.state === VehicleControl.STATES.IDLE) {
    banner.textContent = "READY";
  } else {
    banner.textContent = "BOOT CHECK";
  }
}

function tick() {
  updateReadouts();
  const input = readInputs();
  const result = controller.tick(input);
  lastResult = result;

  setText("#state", result.state);
  setText("#command", result.command);
  setText("#hmiMode", result.state);
  setText("#fault", result.faultReason);
  setText("#warning", result.warning);
  setText("#transition", result.lastTransition);
  setText("#counter", result.messageCounter);
  setText("#drivePwmText", result.outputs.drivePwm);
  setText("#steeringText", `${result.outputs.steeringPercent}%`);
  setText("#coachText", warningText(result) || friendlyState(result));

  document.querySelector("#drivePwmBar").style.width = `${Math.round((result.outputs.drivePwm / 255) * 100)}%`;
  document.querySelector("#steeringBar").style.width = `${Math.abs(result.outputs.steeringPercent)}%`;

  setLamp("#driveLamp", result.outputs.driveLed);
  setLamp("#implementLamp", result.outputs.implementLed);
  setLamp("#warningLamp", result.outputs.warningLed, "warn");
  setLamp("#faultLamp", result.outputs.faultLed, "fault");

  renderScene(result, input);
  renderMessages(result.messages);
  renderFaultHistory(result.faultHistory);
}

function safeReset() {
  setInputs({ joystickX: 0, joystickY: 0, throttle: 0, receiverPulseUs: 1500, batteryMv: 12000, reset: true });
  tick();
  fields.reset.checked = false;
  tick();
  setText("#missionTitle", "Recover the machine");
}

document.querySelector("#controls").addEventListener("input", tick);
document.querySelector("#tickOnce").addEventListener("click", tick);
document.querySelector("#safeReset").addEventListener("click", safeReset);

renderScenarioButtons();
tick();
tick();
setInterval(() => {
  if (lastResult && lastResult.state === VehicleControl.STATES.DRIVE_ENABLE) tick();
}, 450);
