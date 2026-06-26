# Traceability Matrix

| Requirement | Design Element | Test Evidence | Documentation |
| --- | --- | --- | --- |
| REQ-001 | `SafetyController` boot counter, browser `VehicleController` boot logic | TC-001 | `state-machine.md` |
| REQ-002 | `BOOT -> IDLE` transition | TC-001 | `state-machine.md` |
| REQ-003 | Drive mode transition and output calculation | TC-002, TC-003 | `architecture.md`, `test-plan.md` |
| REQ-004 | Implement mode transition and output calculation | TC-004 | `architecture.md`, `test-plan.md` |
| REQ-005 | E-stop priority and latched state | TC-006 | `state-machine.md`, `fmea.md` |
| REQ-006 | `resetIfSafe` reset gate | TC-007 | `state-machine.md` |
| REQ-007 | Operator input range validation | TC-005, startup offset test | `requirements.md`, `fmea.md` |
| REQ-008 | Receiver pulse validation | TC-008 | `can-messages.md`, `fmea.md` |
| REQ-009 | Battery low validation | TC-009 | `fmea.md` |
| REQ-010 | Battery derate warning and PWM reduction | TC-010 | `requirements.md`, `fmea.md` |
| REQ-011 | Drive/implement conflict detection | TC-005 | `state-machine.md` |
| REQ-012 | Browser HMI and firmware HMI service | TC-012 | `architecture.md`, `wiring.md` |
| REQ-013 | `TelemetryService` and browser message generator | TC-011 | `can-messages.md` |
| REQ-014 | Browser scenario buttons | TC-012 | `test-plan.md` |
| NFR-001 | Pure deterministic model logic | Automated test suite | `architecture.md` |
| NFR-002 | No external package requirement for simulation/tests | Manual command check | `README.md` |
| NFR-003 | Firmware service modules | Code review | `architecture.md` |
| NFR-004 | Documentation package | File inventory | `README.md` |
| NFR-005 | `ControlPeriodMs` and simulator `tickMs` | TC-011 | `architecture.md` |
| NFR-006 | Upgrade notes for CAN and display | Review | `wiring.md`, `can-messages.md` |
