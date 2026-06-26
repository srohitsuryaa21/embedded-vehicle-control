# Validation Test Plan

| Test ID | Requirement | Scenario | Steps | Expected Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| TC-001 | REQ-001, REQ-002 | Startup self-check passes | Keep joystick centered, throttle 0, receiver 1500 us for two ticks. | State changes from `BOOT` to `IDLE`. | Automated test and browser startup scenario. |
| TC-002 | REQ-003 | Drive enable | Set drive switch on and throttle above 5%. | State changes to `DRIVE_ENABLE`; drive output is active. | Automated test. |
| TC-003 | REQ-003 | Reverse drive command | Set drive switch on, throttle above 5%, joystick Y negative. | Command reports `DRIVE_REVERSE`. | Automated test. |
| TC-004 | REQ-004 | Implement enable | Set implement switch on with drive off. | State changes to `IMPLEMENT_ENABLE`; implement output is active. | Automated test. |
| TC-005 | REQ-011 | Conflicting requests | Set drive and implement switches on together. | State changes to `FAULT`; reason is `CONFLICTING_REQUESTS`. | Automated test. |
| TC-006 | REQ-005 | Emergency stop latch | Press e-stop, then release without reset. | State remains `EMERGENCY_STOP`; command is `RESET_REQUIRED`. | Automated test. |
| TC-007 | REQ-006 | Safe reset | Release e-stop, center joystick, throttle 0, press reset. | State returns to `IDLE`; command is `RESET_ACCEPTED`. | Automated test. |
| TC-008 | REQ-008 | Receiver loss | Set receiver pulse below 1000 us or above 2000 us. | State changes to `FAULT`; reason is `RECEIVER_SIGNAL_LOSS`. | Automated test. |
| TC-009 | REQ-009 | Low battery fault | Set battery below 10500 mV. | State changes to `FAULT`; reason is `LOW_BATTERY`. | Automated test. |
| TC-010 | REQ-010 | Battery derate | Set battery to 10800 mV and request drive. | State remains drive-capable, warning is `BATTERY_DERATE`, drive PWM is reduced. | Automated test. |
| TC-011 | REQ-013 | CAN-style logging | Run any valid tick. | Messages `0x180`, `0x181`, `0x182`, and `0x183` are emitted. | Automated test and serial monitor. |
| TC-012 | REQ-012, REQ-014 | Browser HMI scenarios | Click each validation scenario in the browser model. | HMI updates state, warning, fault, outputs, messages, and fault history. | Manual browser review. |

## Test Commands

```powershell
node tests/control-core.test.js
```

For firmware smoke testing:

```powershell
cd firmware
pio run
pio run --target upload
pio device monitor
```

## Exit Criteria

- All automated tests pass.
- Browser model demonstrates normal operation, warnings, faults, and reset behavior.
- Firmware compiles under PlatformIO for `esp32dev`.
- Serial output contains the documented CAN-style message IDs.
- Field-test report has pass/fail entries and follow-up actions.
