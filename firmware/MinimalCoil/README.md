# Minimal coil experiment (ESP32-S3)
Experimental, untested. Existing Android GoldFinder /sample protocol is unchanged.
Use USB power. No op amp, external ADC, transistor, or custom PCB.
Start with air-core 7 cm diameter, 25–30 turns, 0.3–0.5 mm enamelled copper wire, verify continuity. This geometry is a starting point only.
Parts: 330 ohm resistor, 1k resistor, 10nF C0G ceramic capacitor, 3 small-signal Schottky diodes (e.g. BAT85), breadboard.
See .ino header for wiring. Diode stripe is cathode. Check all connections before power. Measure node A and B transients with a scope if available; do not exceed ESP32-S3 pin ratings. No 5V on GPIO.
Set board ESP32S3 Dev Module, Arduino ESP32 core 3.x. Confirm actual board GPIO4/5 are available.
The ADC samples a held coil-response voltage. This is a low-energy inductive proximity experiment, not a full PI detector. Small metal or gold may not produce a usable signal. Compare baseline with a coin, steel and gold sample; measure repeatability vs distance and false alarms. No validated detection range.
