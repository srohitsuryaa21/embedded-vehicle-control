# CAN-style Message Contract

The first implementation logs CAN-style frames over serial. The IDs, signal names, and update rates are stable so they can later map to a real CAN driver.

| ID | Name | Period | Signals |
| --- | --- | --- | --- |
| `0x180` | `VCU_STATUS` | 100 ms | `state`, `command`, `fault`, `warning`, `count` |
| `0x181` | `OPERATOR_INPUT` | 100 ms | `joystickX`, `joystickY`, `throttle`, `receiverPulseUs`, `batteryMv` |
| `0x182` | `ACTUATOR_OUTPUT` | 100 ms | `drivePwm`, `steeringPercent`, `implementPwm`, `faultLed`, `warningLed` |
| `0x183` | `DIAGNOSTIC` | 100 ms in demo, 500 ms target | `uptimeMs`, `periodMs`, `resetRequired` |

## Example Serial Output

```text
0x180 VCU_STATUS state=DRIVE_ENABLE command=DRIVE_FORWARD fault=NONE warning=NONE count=12
0x181 OPERATOR_INPUT x=18 y=70 throttle=45 rx=1500 battery=12000
0x182 ACTUATOR_OUTPUT drive=115 steer=18 implement=0 fault=0 warning=0
0x183 DIAGNOSTIC uptime=1200 period=100 reset_required=0
```

## Production Notes

- A real CAN implementation should encode fixed-width numeric signals instead of text.
- Message IDs should be reviewed against the machine network map before integration.
- Safety-critical stop signaling should not depend only on best-effort application messages.
