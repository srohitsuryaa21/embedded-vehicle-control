# Wiring Guide

## MVP Wiring

| Function | ESP32 Pin | Signal Type | Notes |
| --- | --- | --- | --- |
| Joystick X | GPIO34 | Analog input | ADC-only pin. Map 0..4095 to -100..100. |
| Joystick Y | GPIO35 | Analog input | ADC-only pin. Map 0..4095 to -100..100. |
| Throttle potentiometer | GPIO32 | Analog input | Map 0..4095 to 0..100%. |
| Drive enable switch | GPIO18 | Digital input | Active-low with internal pull-up. |
| Implement enable switch | GPIO19 | Digital input | Active-low with internal pull-up. |
| Emergency stop | GPIO21 | Digital input | Active-low with internal pull-up. Use normally-closed hardware wiring for real systems. |
| Reset button | GPIO22 | Digital input | Active-low with internal pull-up. |
| Drive LED/PWM indicator | GPIO25 | PWM output | Represents drive command magnitude. |
| Implement LED | GPIO26 | Digital output | On in implement mode. |
| Fault LED | GPIO27 | Digital output | On in `FAULT` or `EMERGENCY_STOP`. |
| Warning LED | GPIO13 | Digital output | On for derate or receiver margin warning. |
| Buzzer | GPIO14 | Digital output | On for latched fault or e-stop. |

## Power Notes

- Use a common ground between ESP32, sensors, switches, LEDs, and buzzer driver.
- Do not drive high-current actuators directly from ESP32 pins.
- Use current-limiting resistors for LEDs.
- Use a transistor or driver for buzzer loads above GPIO current limits.
- Use a voltage divider and filtering before connecting vehicle battery measurement to an ADC pin.

## Upgrade Path

- Add SSD1306 OLED over I2C for standalone HMI display.
- Add MCP2515 CAN module over SPI or migrate to an MCU with native CAN.
- Replace simulated receiver pulse with interrupt capture or decoded receiver protocol.
- Add hardware watchdog and brownout behavior validation.
