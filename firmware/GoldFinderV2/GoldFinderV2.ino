// GoldFinder Pro 2.0 / ESP32-S3 ONLY, Arduino-ESP32 3.2.x (IDF 5.4)
// Wiring: GPIO5 --220R-- A --1uF film-- L1 air-core -- GND
// A --4.7k-- B(GPIO4/ADC1_CH3); B --10k-- GND
// Schottky D1: anode GND, cathode B; D2: anode B, cathode 3V3.
// USB power only, common GND. Never connect bare coil to GPIO.
// ADC values are raw counts; amplitude is AC RMS, not calibrated mV.
#include <WiFi.h>
#include <WebServer.h>
#include <esp_adc/adc_continuous.h>
#include <soc/soc_caps.h>
#include <math.h>
constexpr int DRIVE=5, SENSE=4;
constexpr uint32_t FS=80000;
constexpr int N=7;
const uint32_t F[N]={8000,11000,14000,17000,20000,24000,28000};
WebServer server(80);
adc_continuous_handle_t adc=nullptr;
bool ready=false;
uint32_t seq=0;
alignas(4) uint8_t buf[1024];
bool initAdc(){
 adc_continuous_handle_cfg_t h={};
 h.max_store_buf_size=8192; h.conv_frame_size=sizeof(buf);
 if(adc_continuous_new_handle(&h,&adc)!=ESP_OK)return false;
 adc_digi_pattern_config_t p={};
 p.atten=ADC_ATTEN_DB_12; p.channel=ADC_CHANNEL_3; p.unit=ADC_UNIT_1; p.bit_width=ADC_BITWIDTH_12;
 adc_continuous_config_t c={};
 c.sample_freq_hz=FS; c.conv_mode=ADC_CONV_SINGLE_UNIT_1; c.format=ADC_DIGI_OUTPUT_FORMAT_TYPE2;
 c.pattern_num=1; c.adc_pattern=&p;
 return adc_continuous_config(adc,&c)==ESP_OK;
}
bool band(uint32_t f,double &rms,int &clip){
 if(!ledcChangeFrequency(DRIVE,f,8)||!ledcWrite(DRIVE,128))return false;
 delay(4);
 if(adc_continuous_flush_pool(adc)!=ESP_OK||adc_continuous_start(adc)!=ESP_OK)return false;
 int n=0; double sum=0,sq=0; clip=0; uint32_t t=millis(); bool ok=true;
 while(n<2048 && millis()-t<120){
   uint32_t bytes=0;
   if(adc_continuous_read(adc,buf,sizeof(buf),&bytes,40)!=ESP_OK){ok=false;break;}
   for(uint32_t i=0;i+SOC_ADC_DIGI_RESULT_BYTES<=bytes && n<2048;i+=SOC_ADC_DIGI_RESULT_BYTES){
     auto *v=reinterpret_cast<adc_digi_output_data_t*>(buf+i);
     if(v->type2.channel!=ADC_CHANNEL_3 || v->type2.unit!=0)continue;
     int x=v->type2.data; if(x<8||x>4087)clip++; sum+=x;sq+=double(x)*x;n++;
   }
 }
 if(adc_continuous_stop(adc)!=ESP_OK)ok=false;
 if(!ok||n<2048)return false;
 double mean=sum/n; rms=sqrt(fmax(0,sq/n-mean*mean));return true;
}
void sample(){
 if(!ready){server.send(503,"application/json","{\"error\":\"ADC/PWM init\"}");return;}
 double a[N];int cl[N];uint32_t t=millis();
 for(int i=0;i<N;i++)if(!band(F[i],a[i],cl[i])){ledcWrite(DRIVE,0);server.send(503,"application/json","{\"error\":\"ADC capture\"}");return;}
 ledcWrite(DRIVE,0);
 String s="{\"schema\":2,\"seq\":"+String(++seq)+",\"fs\":"+String(FS)+",\"ms\":"+String(millis()-t)+",\"freq\":[";
 for(int i=0;i<N;i++){if(i)s+=",";s+=String(F[i]);}s+="],\"rms\":[";
 for(int i=0;i<N;i++){if(i)s+=",";s+=String(a[i],3);}s+="],\"clip\":[";
 for(int i=0;i<N;i++){if(i)s+=",";s+=String(cl[i]);}s+="]}";
 server.sendHeader("Cache-Control","no-store");server.send(200,"application/json",s);
}
void setup(){
 Serial.begin(115200);
 bool pwm=ledcAttach(DRIVE,F[0],8);
 if(pwm)ledcWrite(DRIVE,0);
 ready=pwm&&initAdc();
 WiFi.mode(WIFI_AP);WiFi.softAP("GoldFinder-ESP32","GoldFinder01");
 server.on("/sample",HTTP_GET,sample);
 server.on("/",HTTP_GET,[]{server.send(200,"text/plain","GoldFinder Pro 2.0 /sample");});
 server.begin();Serial.println(WiFi.softAPIP());Serial.println(ready?"ADC ready":"ADC error");
}
void loop(){server.handleClient();delay(2);}
