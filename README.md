# Embedded Vehicle Control Demonstrator

Portfolio-grade ESP32 vehicle-control unit demonstrator for operator input handling, HMI logic, deterministic safety states, CAN-style communication, and validation evidence.

## Scope

This project models a compact off-road or industrial vehicle controller. It is designed to show the engineering workflow a vehicle-controls team expects: requirements, architecture, firmware, simulation, diagnostics, validation tests, wiring notes, and field-test reporting.

The browser model is the no-hardware demonstration surface. The firmware is the ESP32/PlatformIO implementation scaffold that maps the same behavior to embedded I/O.

## Core Features

- Reads joystick, throttle, drive enable, implement enable, emergency stop, reset, receiver pulse, and battery voltage.
- Runs a deterministic safety state machine: `BOOT`, `IDLE`, `DRIVE_ENABLE`, `IMPLEMENT_ENABLE`, `FAULT`, and `EMERGENCY_STOP`.
- Latches emergency stop and system faults until a safe reset sequence is requested.
- Detects startup input offset, invalid input range, receiver signal loss, low battery, and conflicting mode requests.
- Applies low-battery derating before the critical low-battery fault threshold.
- Shows live HMI state, command, fault reason, warning reason, actuator state, message counter, and fault history.
- Emits CAN-style messages for status, operator input, actuator output, and diagnostics.
- Includes modular ESP32 firmware, browser simulation, automated logic tests, and engineering documents.

## Language And Stack

- Core embedded firmware: C++ for ESP32 using PlatformIO/Arduino.
- Simulation and automated logic tests: JavaScript with no external packages.
- Browser UI: HTML/CSS/JavaScript.
- Python: optional local static server only.

## Run The Browser Demonstrator

From the repository root:

```powershell
python -m http.server 8080
```

Open:

```text
http://localhost:8080/web-model/
```

You can also open `web-model/index.html` directly in a browser.

## Run The Logic Tests

```powershell
node tests/control-core.test.js
```

## Build The Firmware

Install PlatformIO, then run:

```powershell
cd firmware
pio run
```

Flash to an ESP32 development board:

```powershell
pio run --target upload
pio device monitor
```

## Project Structure

```text
embedded-vehicle-control/
  docs/
    architecture.md
    can-messages.md
    field-test-report.md
    fmea.md
    requirements.md
    state-machine.md
    test-plan.md
    traceability.md
    wiring.md
  firmware/
    include/
      config.h
      hmi_service.h
      input_service.h
      safety_controller.h
      telemetry_service.h
      types.h
    src/
      hmi_service.cpp
      input_service.cpp
      main.cpp
      safety_controller.cpp
      telemetry_service.cpp
      types.cpp
    platformio.ini
  tests/
    control-core.test.js
  web-model/
    app.js
    control-core.js
    index.html
    styles.css
```

## Hardware Target

MVP hardware:

- ESP32 development board
- Joystick module
- Potentiometer throttle
- Drive enable and implement enable switches
- Emergency stop button
- Reset button
- LEDs for drive, implement, warning, and fault
- Buzzer
- Optional OLED/TFT display over I2C/SPI
- Optional CAN transceiver for a second-stage hardware upgrade

## Resume Claim

Built a microcontroller-based vehicle-control prototype with operator input handling, HMI status display, safety-state logic, CAN-style message simulation, modular ESP32 firmware, wiring documentation, automated validation tests, and field-test reporting.
