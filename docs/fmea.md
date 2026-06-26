# FMEA

This is a demonstrator-level failure mode and effects analysis. It is not a substitute for ISO 13849, IEC 61508, ISO 26262, or machine-specific safety certification.

| Item | Failure Mode | Effect | Detection | Mitigation | Residual Action |
| --- | --- | --- | --- | --- | --- |
| Joystick | Stuck off-center at startup | Unexpected drive intent after boot | Startup centered-input self-check | Enter `FAULT` with `STARTUP_INPUT_NOT_CENTERED` | Add sensor plausibility and calibration storage. |
| Throttle | Out-of-range ADC value | Invalid speed command | Range validation | Enter `FAULT` with `INVALID_OPERATOR_INPUT` | Add dual-channel throttle for production. |
| Receiver | Pulse missing or outside range | Loss of remote command authority | Receiver pulse limits 1000..2000 us | Enter `FAULT` with `RECEIVER_SIGNAL_LOSS` | Add timeout based on last valid edge timestamp. |
| Battery | Voltage sag | Brownout or weak actuator command | Battery threshold and derate warning | Derate below 11.0 V; fault below 10.5 V | Add filtered ADC measurement and brownout logging. |
| Mode switches | Drive and implement both requested | Ambiguous command mode | Conflict check | Enter `FAULT` with `CONFLICTING_REQUESTS` | Add mechanical interlock or guarded switch panel. |
| Emergency stop | Pressed during operation | Immediate stop required | Dedicated e-stop input priority | Enter `EMERGENCY_STOP`, disable outputs, latch until reset | Use certified e-stop circuit for real machinery. |
| Firmware loop | Timing stalls | Late output response | Fixed loop period in code | Current demo avoids blocking delays | Add watchdog and timing diagnostics. |
| HMI output | LED or buzzer fails | Operator may miss fault | Not directly detected | Serial fault state still available | Add lamp test and display fault on OLED/TFT. |
| CAN telemetry | Serial/CAN message lost | External module misses state update | Counter and periodic messages | Repeated cyclic messages | Add bus-off handling and heartbeat supervision. |

## Highest Priority Improvements

1. Add a watchdog and loop-time overrun counter.
2. Replace simulated battery and receiver values with real sampled signals.
3. Add an OLED/TFT display page with mode, fault, warning, and counters.
4. Add real CAN transport while keeping the existing message contract.
