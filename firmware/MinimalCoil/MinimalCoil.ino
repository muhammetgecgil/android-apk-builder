// GoldFinder minimal experimental coil interface (ESP32-S3).
// Not validated hardware, no gold classification or depth estimate.
// GPIO5 -> 330 ohm -> node A -> air-core coil -> GND
// D1 Schottky: anode A, cathode B (peak detector).
// D2 Schottky: anode GND, cathode A (negative transient clamp).
// D3 Schottky: anode B, cathode 3V3 (positive transient clamp).
// 10 nF ceramic capacitor: B -> GND.
// B -> 1k resistor -> GPIO4 (ADC1/reset).
// Common GND. USB power only. Check waveform and voltage limits first.
// Arduino ESP32 core 3.x. Do not connect coil directly to GPIO.
#include <WiFi.h>
#include <WebServer.h>

constexpr int DRIVE = 5;
constexpr int SENSE = 4;
WebServer server(80);

uint32_t readCoilMv() {
  digitalWrite(DRIVE, LOW);
  pinMode(SENSE, OUTPUT);
  digitalWrite(SENSE, LOW);
  delayMicroseconds(100);
  pinMode(SENSE, INPUT);
  for(int j=0;j<3;j++){
    digitalWrite(DRIVE,HIGH);
    delayMicroseconds(6);
    digitalWrite(DRIVE,LOW);
    delayMicroseconds(8);
  }
  return analogReadMilliVolts(SENSE);
}
void setup(){
  Serial.begin(115200);
  pinMode(DRIVE,OUTPUT);
  digitalWrite(DRIVE,LOW);
  analogReadResolution(12);
  analogSetPinAttenuation(SENSE,ADC_11db);
  WiFi.mode(WIFI_AP);
  WiFi.softAP("GoldFinder-ESP32","GoldFinder01");
  server.on("/sample",HTTP_GET,[](){
    uint32_t sum=0;
    for(int k=0;k<64;k++)sum+=readCoilMv();
    server.send(200,"application/json",String("{\"mv\":")+String(sum/64.0,2)+"}");
  });
  server.begin();
  Serial.println(WiFi.softAPIP());
}
void loop(){server.handleClient();delay(2);}
