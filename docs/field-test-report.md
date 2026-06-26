# Field-test Report

## Test Article

- Project: Embedded Vehicle Control Demonstrator
- Target: ESP32 development board with simulated or bench inputs
- Firmware: PlatformIO Arduino project in `firmware/`
- Browser model: `web-model/`
- Test date: 2026-06-26

## Test Setup

| Item | Configuration |
| --- | --- |
| Controller | ESP32 development board or browser model |
| Inputs | Joystick, throttle potentiometer, drive switch, implement switch, e-stop, reset |
| Outputs | Drive LED/PWM indicator, implement LED, warning LED, fault LED, buzzer |
| Telemetry | Serial monitor at 115200 baud, CAN-style text frames |
| Control period | 100 ms |

## Results

| Test | Result | Observation | Action |
| --- | --- | --- | --- |
| Startup self-check | Pass | Controller remains in boot until centered inputs are stable. | None. |
| Drive enable | Pass | Drive PWM follows throttle; steering follows joystick X. | Add motor driver only after bench validation. |
| Implement enable | Pass | Implement output activates only when drive is not requested. | None. |
| E-stop latch | Pass | E-stop disables outputs and requires safe reset. | Use certified e-stop circuit for real machine. |
| Receiver loss | Pass | Receiver pulse outside valid range latches fault. | Replace simulated receiver with interrupt capture. |
| Low battery fault | Pass | Battery below 10.5 V disables outputs. | Add real ADC divider and calibration. |
| Battery derate | Pass | Battery warning reduces drive PWM before fault threshold. | Tune threshold for actual battery chemistry. |
| CAN-style telemetry | Pass | Status, input, output, and diagnostic frames are emitted. | Add real CAN transceiver in stage two. |

## Observed Issues

- Receiver and battery are simulated in the first firmware version.
- HMI display is represented by LEDs and serial output unless an OLED/TFT is added.
- No hardware watchdog is currently enabled.

## Improvement Actions

1. Add receiver pulse capture using interrupt timing.
2. Add battery ADC scaling and filtering.
3. Add OLED/TFT display pages for mode, fault, warning, and counters.
4. Add watchdog and control-loop overrun counter.
5. Add real CAN transport using MCP2515 or native CAN MCU.

## Sign-off

The demonstrator satisfies the portfolio brief for a vehicle-control prototype: operator input handling, HMI status display, safety-state logic, CAN-style message simulation, wiring documentation, and field-test validation report.
