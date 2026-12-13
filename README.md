# GoldFinder Android v1.0
Experimental Turkish Android metal-signal monitor. Not a gold identifier.
- Demo uses synthetic mV values.
- Phone mode reports magnetic field magnitude in microtesla; cannot detect gold.
- ESP32 mode polls /sample over local Wi-Fi (5 Hz nominal). Use a protected, conditioned analog output of an external metal detector; do not connect a coil directly to GPIO. Confirm ADC pin and permitted voltage for your board. Add buffering, filtering and protection as needed. No coil driver or validated gold-discrimination algorithm included.
- Flash firmware/GoldFinderESP32 with Arduino ESP32-S3 board support. Connect Android Wi-Fi to GoldFinder-ESP32 (GoldFinder01); keep connection even without internet. Change password for real use. Default 192.168.4.1. No internet service required. Local HTTP is unencrypted.
- Zero on target-free ground; adjust threshold; CSV share exports up to ~180k characters as text. Calibration is a relative baseline, not mineral identification.
- GitHub Actions builds an installable debug-signed APK. This is a prototype, not a tested commercial detector. Ground tests and lawful permissions are required.
