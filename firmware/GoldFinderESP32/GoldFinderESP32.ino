#include <WiFi.h>
#include <WebServer.h>
WebServer server(80);
const int INPUT_PIN=4; // ESP32-S3 ADC1; confirm board pinout
void setup(){
 Serial.begin(115200);
 analogReadResolution(12);
 WiFi.softAP("GoldFinder-ESP32","GoldFinder01");
 server.on("/sample",HTTP_GET,[](){
   uint32_t sum=0;
   for(int i=0;i<16;i++)sum+=analogReadMilliVolts(INPUT_PIN);
   server.send(200,"application/json",String("{\"mv\":")+String(sum/16.0,2)+"}");
 });
 server.begin();
}
void loop(){server.handleClient();delay(2);}
