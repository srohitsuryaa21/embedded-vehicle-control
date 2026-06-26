#pragma once

#include <Arduino.h>

namespace VcuConfig {
constexpr uint32_t ControlPeriodMs = 100;
constexpr int JoystickCenteredPercent = 8;
constexpr int LowThrottlePercent = 5;
constexpr int DriveDeadbandPercent = 5;
constexpr int ReceiverMinUs = 1000;
constexpr int ReceiverMaxUs = 2000;
constexpr int ReceiverMarginUs = 50;
constexpr int LowBatteryMv = 10500;
constexpr int DerateBatteryMv = 11000;
constexpr int ImplementPwm = 180;

constexpr int JoystickXPin = 34;
constexpr int JoystickYPin = 35;
constexpr int ThrottlePin = 32;
constexpr int DriveSwitchPin = 18;
constexpr int ImplementSwitchPin = 19;
constexpr int EstopPin = 21;
constexpr int ResetPin = 22;
constexpr int DriveLedPin = 25;
constexpr int ImplementLedPin = 26;
constexpr int FaultLedPin = 27;
constexpr int WarningLedPin = 13;
constexpr int BuzzerPin = 14;
}
