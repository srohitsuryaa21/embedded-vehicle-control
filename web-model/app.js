let controller = new VehicleControl.VehicleController();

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

function renderMessages(messages) {
  const list = document.querySelector("#messages");
  list.innerHTML = "";
  messages.forEach((message) => {
    const item = document.createElement("li");
    item.innerHTML = `<b>${message.id}</b><strong>${message.name}</strong><em>${message.periodMs} ms</em><span>${message.data.join(" | ")}</span>`;
    list.appendChild(item);
  });
}

function renderFaultHistory(history) {
  const list = document.querySelector("#faultHistory");
  list.innerHTML = "";

  if (history.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "No latched faults recorded.";
    list.appendChild(empty);
    return;
  }

  history.slice().reverse().forEach((fault) => {
    const item = document.createElement("li");
    item.innerHTML = `<b>#${fault.count}</b><strong>${fault.reason}</strong><span>${fault.state} at ${fault.uptimeMs} ms</span>`;
    list.appendChild(item);
  });
}

function renderScenarioButtons() {
  const panel = document.querySelector("#scenarios");
  panel.innerHTML = "";
  VehicleControl.SCENARIOS.forEach((scenario) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = scenario.name;
    button.addEventListener("click", () => {
      if (scenario.id === "startup") {
        controller = new VehicleControl.VehicleController();
      }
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

function tick() {
  updateReadouts();
  const result = controller.tick(readInputs());

  setText("#state", result.state);
  setText("#command", result.command);
  setText("#hmiMode", result.state);
  setText("#fault", result.faultReason);
  setText("#warning", result.warning);
  setText("#transition", result.lastTransition);
  setText("#counter", result.messageCounter);
  setText("#drivePwmText", result.outputs.drivePwm);
  setText("#steeringText", `${result.outputs.steeringPercent}%`);

  document.querySelector("#drivePwmBar").style.width = `${Math.round((result.outputs.drivePwm / 255) * 100)}%`;
  document.querySelector("#steeringBar").style.width = `${Math.abs(result.outputs.steeringPercent)}%`;

  setLamp("#driveLamp", result.outputs.driveLed);
  setLamp("#implementLamp", result.outputs.implementLed);
  setLamp("#warningLamp", result.outputs.warningLed, "warn");
  setLamp("#faultLamp", result.outputs.faultLed, "fault");
  renderMessages(result.messages);
  renderFaultHistory(result.faultHistory);
}

function safeReset() {
  setInputs({ joystickX: 0, joystickY: 0, throttle: 0, receiverPulseUs: 1500, batteryMv: 12000, reset: true });
  tick();
  fields.reset.checked = false;
  tick();
}

document.querySelector("#controls").addEventListener("input", tick);
document.querySelector("#tickOnce").addEventListener("click", tick);
document.querySelector("#safeReset").addEventListener("click", safeReset);

renderScenarioButtons();
tick();
tick();
