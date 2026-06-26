# Requirements

## Functional Requirements

| ID | Requirement | Acceptance Criteria |
| --- | --- | --- |
| REQ-001 | The controller shall perform startup self-check before enabling operation. | The system remains in `BOOT` until two valid centered input cycles are observed. |
| REQ-002 | The controller shall enter `IDLE` after successful startup self-check. | With centered joystick, valid throttle, valid receiver, and no e-stop, the state becomes `IDLE`. |
| REQ-003 | The controller shall enter `DRIVE_ENABLE` when drive is requested with safe inputs. | Drive switch on, implement switch off, throttle above 5%, and no active fault. |
| REQ-004 | The controller shall enter `IMPLEMENT_ENABLE` when implement mode is requested with safe inputs. | Implement switch on, drive switch off, and no active fault. |
| REQ-005 | The controller shall latch emergency stop until reset. | E-stop sets `EMERGENCY_STOP`; releasing e-stop alone does not return to operation. |
| REQ-006 | The controller shall require centered inputs for reset. | Reset only clears latched faults when e-stop is released, joystick is centered, throttle is <= 5%, receiver is valid, and battery is above the fault threshold. |
| REQ-007 | The controller shall detect invalid operator input ranges. | Joystick outside -100..100 or throttle outside 0..100 enters `FAULT`. |
| REQ-008 | The controller shall detect receiver signal loss. | Receiver pulse outside 1000..2000 microseconds enters `FAULT`. |
| REQ-009 | The controller shall detect low battery. | Battery below 10500 mV enters `FAULT` and disables outputs. |
| REQ-010 | The controller shall derate drive output on weak battery. | Battery below 11000 mV and above the fault threshold applies reduced drive PWM and reports `BATTERY_DERATE`. |
| REQ-011 | The controller shall reject conflicting drive and implement requests. | Drive and implement requested together enters `FAULT` with `CONFLICTING_REQUESTS`. |
| REQ-012 | The controller shall show live HMI status. | HMI displays state, command, fault, warning, actuator outputs, message counter, and fault history. |
| REQ-013 | The controller shall emit CAN-style messages. | Every control tick produces status, input, actuator output, and diagnostic messages with stable IDs. |
| REQ-014 | The controller shall provide repeatable validation scenarios. | Browser model includes scenario buttons for startup, drive, implement, receiver loss, low battery, and emergency stop. |

## Non-Functional Requirements

| ID | Requirement | Acceptance Criteria |
| --- | --- | --- |
| NFR-001 | The model shall be deterministic. | Same input sequence produces the same state, command, outputs, and messages. |
| NFR-002 | The simulation shall run without package installation. | Browser demo and Node tests run from local files. |
| NFR-003 | Firmware shall separate responsibilities. | Input, safety control, HMI output, telemetry, configuration, and type definitions are separate modules. |
| NFR-004 | Documentation shall support engineering review. | Requirements, state machine, architecture, wiring, CAN messages, FMEA, traceability, test plan, and field-test report are included. |
| NFR-005 | The control loop period shall be explicit. | Firmware and simulation use a documented 100 ms control period. |
| NFR-006 | The project shall be hardware-upgrade ready. | CAN transceiver and OLED/TFT display upgrades are documented without changing core control logic. |
