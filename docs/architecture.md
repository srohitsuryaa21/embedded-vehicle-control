# Architecture

## System Overview

The demonstrator is organized as a vehicle control unit with clear boundaries between input acquisition, safety decision logic, HMI outputs, and communication.

```mermaid
flowchart LR
    Operator[Operator Controls] --> Input[Input Service]
    Input --> Safety[Safety Controller]
    Safety --> Outputs[HMI and Actuator Outputs]
    Safety --> Telemetry[CAN-style Telemetry]
    Telemetry --> Serial[Serial Monitor or CAN Gateway]
    Safety --> Browser[Browser Validation Model]
```

## Firmware Modules

| Module | Responsibility |
| --- | --- |
| `config.h` | Hardware pins, timing, thresholds, and calibration constants. |
| `types.h/.cpp` | Shared enums, structs, and string conversion helpers. |
| `input_service` | Reads joystick, throttle, switches, emergency stop, reset, receiver, and battery inputs. |
| `safety_controller` | Owns state machine, validation, fault latching, warning detection, reset rules, and output calculation. |
| `hmi_service` | Drives LEDs, buzzer, and serial HMI summary output. |
| `telemetry_service` | Emits CAN-style serial frames for status, input, output, and diagnostics. |
| `main.cpp` | Schedules the 100 ms control loop and wires services together. |

## Timing

- Control loop period: 100 ms.
- Status, input, output, and diagnostic messages are emitted once per control tick in the demo.
- A production design would separate high-priority safety sampling from lower-rate display refresh if hardware load increased.

## Safety Priority

1. Emergency stop.
2. Latched fault reset handling.
3. Input validation faults.
4. Startup self-check.
5. Drive or implement mode command.
6. Idle standby.

## Assumptions

- This is a demonstrator, not a certified safety controller.
- Emergency stop input is modeled as an active-low digital input with pull-up.
- Receiver input is simulated as a pulse-width value until a real capture input or CAN receiver is added.
- Battery voltage is simulated in the first hardware version and can later be read from a divider through an ADC pin.
