# State Machine

```mermaid
stateDiagram-v2
    [*] --> BOOT
    BOOT --> BOOT: centered input cycle 1
    BOOT --> IDLE: centered input cycle 2
    BOOT --> FAULT: startup input not centered
    BOOT --> EMERGENCY_STOP: e-stop pressed
    IDLE --> DRIVE_ENABLE: drive switch and throttle > 5%
    IDLE --> IMPLEMENT_ENABLE: implement switch
    IDLE --> FAULT: invalid input, receiver loss, low battery, conflict
    IDLE --> EMERGENCY_STOP: e-stop pressed
    DRIVE_ENABLE --> IDLE: drive request removed
    DRIVE_ENABLE --> FAULT: invalid input, receiver loss, low battery, conflict
    DRIVE_ENABLE --> EMERGENCY_STOP: e-stop pressed
    IMPLEMENT_ENABLE --> IDLE: implement request removed
    IMPLEMENT_ENABLE --> FAULT: invalid input, receiver loss, low battery, conflict
    IMPLEMENT_ENABLE --> EMERGENCY_STOP: e-stop pressed
    FAULT --> FAULT: unsafe reset or no reset
    FAULT --> IDLE: reset and inputs safe
    EMERGENCY_STOP --> EMERGENCY_STOP: e-stop active or reset missing
    EMERGENCY_STOP --> IDLE: e-stop released, reset, inputs safe
```

## State Definitions

| State | Meaning | Outputs |
| --- | --- | --- |
| `BOOT` | Startup self-check in progress. | All actuator outputs disabled. |
| `IDLE` | Ready, no active command. | Actuator outputs disabled. |
| `DRIVE_ENABLE` | Drive command accepted. | Drive PWM and steering active. |
| `IMPLEMENT_ENABLE` | Implement command accepted. | Implement PWM active. |
| `FAULT` | Non-e-stop safety fault latched. | Outputs disabled, fault LED and buzzer active. |
| `EMERGENCY_STOP` | Emergency stop latched. | Outputs disabled, fault LED and buzzer active. |

## Safety Rules

- Emergency stop has highest priority.
- Emergency stop and faults are latched.
- Reset only works when e-stop is released, joystick is centered, throttle is low, receiver is valid, and battery is above the low-battery threshold.
- Drive and implement modes are mutually exclusive.
- Receiver pulse must remain between 1000 and 2000 microseconds.
- Battery below 10.5 V enters `FAULT`.
- Battery below 11.0 V but above 10.5 V reports `BATTERY_DERATE` and limits drive PWM.
