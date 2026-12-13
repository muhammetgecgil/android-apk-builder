package com.gecgil.goldfinder;
import android.app.Activity;
import android.os.*;
import android.content.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.media.*;
import android.net.*;
import android.view.*;
import android.widget.*;
import org.json.*;
import java.net.*;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;

public class MainActivity extends Activity {
 final int BG=0xff101820,PANEL=0xff1a2936,GOLD=0xffffcc66,WHITE=0xffedf5fa,MUTED=0xff9cb4c8,GREEN=0xff6bd5a6;
 final int[] F={8000,11000,14000,17000,20000,24000,28000};
 final int N=7,CAL=20; double[] baseline=new double[N],m2=new double[N],noise=new double[N],current=new double[N],filtered=new double[N];
 ArrayDeque<Double> trace=new ArrayDeque<>(); double score=0,peak=0,threshold=4; int count=0,errors=0,epoch=0; long seq=0,lastBeep=0,demoStart=0;
 boolean demo=true,active=false,busy=false,sound=true,valid=false;
 Handler h=new Handler(Looper.getMainLooper()); ExecutorService executor=Executors.newSingleThreadExecutor();
 TextView connection,scoreText,detail,quality,thresholdText; EditText ip; ProgressBar meter; Plot spectrum,history; ToneGenerator tone;
 StringBuilder log=new StringBuilder("time_ms,mode,score,8000,11000,14000,17000,20000,24000,28000\n");
 int dp(float v){return (int)(getResources().getDisplayMetrics().density*v+.5f);}
 @Override public void onCreate(Bundle state){super.onCreate(state);
 getWindow().setStatusBarColor(BG);getWindow().setNavigationBarColor(BG);
 try{tone=new ToneGenerator(AudioManager.STREAM_MUSIC,65);}catch(Exception ignored){}
 ScrollView sc=new ScrollView(this);sc.setFillViewport(true);sc.setBackgroundColor(BG);LinearLayout root=new LinearLayout(this);root.setOrientation(1);root.setPadding(dp(16),dp(36),dp(16),dp(32));sc.addView(root);setContentView(sc);
 label(root,"GOLDFINDER / PRO 2.0",14,GOLD);label(root,"Endüktif spektrum analizörü",24,WHITE);
 connection=label(root,"DEMO • sentetik ölçüm",15,MUTED);
 LinearLayout r=row(root);button(r,"Demo",()->mode(true));button(r,"Wi-Fi ayarları",()->startActivity(new Intent(android.provider.Settings.ACTION_WIFI_SETTINGS)));button(r,"ESP32 bağlan",()->mode(false));
 ip=new EditText(this);ip.setText("192.168.4.1");ip.setSingleLine(true);ip.setTextColor(WHITE);ip.setInputType(android.text.InputType.TYPE_CLASS_TEXT|android.text.InputType.TYPE_TEXT_VARIATION_URI);root.addView(ip);
 quality=label(root,"Bağlantı: —",12,MUTED);scoreText=label(root,"—",46,GOLD);detail=label(root,"Zemin kalibrasyonu",16,WHITE);
 meter=new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);meter.setMax(100);meter.setProgressTintList(android.content.res.ColorStateList.valueOf(GOLD));root.addView(meter,new LinearLayout.LayoutParams(-1,dp(12)));
 label(root,"FREKANS TEPKİSİ / ADC RMS",13,GOLD);spectrum=new Plot(false);root.addView(spectrum,new LinearLayout.LayoutParams(-1,dp(185)));
 label(root,"HEDEF SKORU / ZAMAN",13,GOLD);history=new Plot(true);root.addView(history,new LinearLayout.LayoutParams(-1,dp(140)));
 thresholdText=label(root,"Uyarı eşiği: 4.0",14,WHITE);SeekBar sb=new SeekBar(this);sb.setMax(36);sb.setProgress(4);root.addView(sb);
 sb.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener(){public void onStartTrackingTouch(SeekBar b){}public void onStopTrackingTouch(SeekBar b){}public void onProgressChanged(SeekBar b,int p,boolean u){threshold=2+p*.5;thresholdText.setText(String.format(Locale.US,"Uyarı eşiği: %.1f",threshold));history.invalidate();}});
 r=row(root);button(r,"Zemin kalibre et",()->reset());button(r,"Ses aç / kapat",()->{sound=!sound;Toast.makeText(this,sound?"Ses açık":"Ses kapalı",0).show();});
 r=row(root);button(r,"CSV paylaş",()->{Intent i=new Intent(Intent.ACTION_SEND);i.setType("text/plain");i.putExtra(Intent.EXTRA_TEXT,log.toString());startActivity(Intent.createChooser(i,"Ölçüm kaydı"));});button(r,"Kaydı temizle",()->{log.setLength(0);log.append("time_ms,mode,score,8000,11000,14000,17000,20000,24000,28000\n");});
 label(root,"Skor, kalibrasyon gürültüsüne göre frekans tepkisi değişimidir. Altın türü veya derinlik göstermez. Demo sentetiktir; ESP32 modunda v2 firmware gerekir.",13,MUTED);
 mode(true);
 }
 TextView label(LinearLayout p,String t,int size,int col){TextView v=new TextView(this);v.setText(t);v.setTextSize(size);v.setTextColor(col);v.setPadding(0,dp(6),0,dp(6));p.addView(v);return v;}
 LinearLayout row(LinearLayout p){LinearLayout r=new LinearLayout(this);r.setOrientation(0);p.addView(r);return r;}
 void button(LinearLayout p,String t,Runnable run){Button b=new Button(this);b.setText(t);b.setTextSize(12);b.setTextColor(WHITE);b.setAllCaps(false);GradientDrawable d=new GradientDrawable();d.setColor(PANEL);d.setCornerRadius(dp(9));d.setStroke(dp(1),0xff385063);b.setBackground(d);b.setMinHeight(dp(48));b.setOnClickListener(v->run.run());LinearLayout.LayoutParams l=new LinearLayout.LayoutParams(0,-2,1);l.setMargins(dp(3),dp(3),dp(3),dp(3));p.addView(b,l);}
 void reset(){count=0;Arrays.fill(baseline,0);Arrays.fill(m2,0);Arrays.fill(noise,0);Arrays.fill(filtered,0);trace.clear();score=peak=0;valid=false;scoreText.setText("—");detail.setText("Kalibrasyon: bobini metalden uzak ve sabit tutun");meter.setProgress(0);spectrum.invalidate();history.invalidate();}
 void mode(boolean d){epoch++;demo=d;errors=0;seq=0;demoStart=SystemClock.elapsedRealtime();connection.setText(d?"DEMO • sentetik ölçüm":"ESP32 • bağlantı deneniyor");connection.setTextColor(MUTED);quality.setText("Bağlantı: —");reset();}
 void accept(double[] a,int clips,long id,long latency){current=a.clone();valid=true;seq=id;
 connection.setText(demo?"DEMO • sentetik ölçüm":"ESP32 • BAĞLI / 7 bant");connection.setTextColor(demo?MUTED:GREEN);
 quality.setText(String.format(Locale.US,"Paket %d | HTTP %d ms | Hata %d | Doygun örnek %d",id,latency,errors,clips));
 if(clips>0){invalid("ADC doygunluğu; kablo ve devreyi kontrol edin");return;}
 if(count<CAL){count++;for(int j=0;j<N;j++){double dx=a[j]-baseline[j];baseline[j]+=dx/count;m2[j]+=dx*(a[j]-baseline[j]);noise[j]=Math.sqrt(Math.max(0,m2[j]/Math.max(1,count-1)));filtered[j]=baseline[j];}scoreText.setText("KAL "+count+"/"+CAL);detail.setText("Referans alınıyor • bobin sabit");if(count==CAL)detail.setText("Kalibrasyon tamamlandı");spectrum.invalidate();return;}
 double sum=0;for(int j=0;j<N;j++){filtered[j]=.4*a[j]+.6*filtered[j];double z=(filtered[j]-baseline[j])/Math.max(2,noise[j]);sum+=z*z;}
 score=Math.sqrt(sum/N);peak=Math.max(peak,score);boolean alarm=score>=threshold;scoreText.setText(String.format(Locale.US,"%.2f",score));scoreText.setTextColor(alarm?GOLD:WHITE);detail.setText(String.format(Locale.US,"%s | Tepe %.2f",alarm?"METAL SİNYALİ ADAYI":"Tarama",peak));meter.setProgress((int)Math.min(100,50*score/threshold));trace.addLast(score);while(trace.size()>90)trace.removeFirst();
 long now=SystemClock.elapsedRealtime();if(alarm&&sound&&tone!=null&&now-lastBeep>550){tone.startTone(ToneGenerator.TONE_PROP_BEEP,100);lastBeep=now;}
 if(log.length()<180000){log.append(System.currentTimeMillis()).append(',').append(demo?"DEMO":"ESP32").append(',').append(String.format(Locale.US,"%.3f",score));for(double v:a)log.append(',').append(String.format(Locale.US,"%.3f",v));log.append('\n');}
 spectrum.invalidate();history.invalidate();}
 void invalid(String message){valid=false;scoreText.setText("—");meter.setProgress(0);detail.setText(message);connection.setTextColor(GOLD);connection.setText("ÖLÇÜM GEÇERSİZ");if(tone!=null)tone.stopTone();spectrum.invalidate();history.invalidate();}
 HttpURLConnection wifi(URL url)throws IOException{ConnectivityManager cm=(ConnectivityManager)getSystemService(CONNECTIVITY_SERVICE);for(Network n:cm.getAllNetworks()){NetworkCapabilities c=cm.getNetworkCapabilities(n);if(c!=null&&c.hasTransport(NetworkCapabilities.TRANSPORT_WIFI))return (HttpURLConnection)n.openConnection(url);}throw new IOException("GoldFinder Wi-Fi ağına bağlanın");}
 final Runnable tick=new Runnable(){public void run(){if(!active)return;
 if(demo){double t=(SystemClock.elapsedRealtime()-demoStart)/1000.;double pulse=t<7?0:35*Math.exp(-Math.pow(((t-7)%10-5)/1.2,2));double[] a=new double[N];for(int j=0;j<N;j++)a[j]=140+12*(j-3)*(j-3)+Math.sin(t*5+j)*.8+pulse*Math.exp(-Math.pow((j-3)/1.5,2));accept(a,0,seq+1,0);}
 else if(!busy){busy=true;int token=epoch;String addr=ip.getText().toString().trim();long t=SystemClock.elapsedRealtime();executor.execute(()->{double[] a=new double[N];int clips=0;long id=0;String err=null;HttpURLConnection c=null;
 try{if(!addr.matches("[0-9]{1,3}(\\.[0-9]{1,3}){3}"))throw new IOException("IPv4 adresini kontrol edin");c=wifi(new URL("http://"+addr+"/sample"));c.setConnectTimeout(1200);c.setReadTimeout(2000);c.setInstanceFollowRedirects(false);c.setUseCaches(false);
 ByteArrayOutputStream bytes=new ByteArrayOutputStream();try(InputStream in=c.getInputStream()){byte[] b=new byte[512];int n;while((n=in.read(b))!=-1){bytes.write(b,0,n);if(bytes.size()>8192)throw new IOException("Yanıt çok uzun");}}
 JSONObject obj=new JSONObject(bytes.toString("UTF-8"));if(obj.getInt("schema")!=2)throw new IOException("ESP32 v2 firmware gerekli");JSONArray freq=obj.getJSONArray("freq"),rms=obj.getJSONArray("rms"),clip=obj.getJSONArray("clip");if(freq.length()!=N||rms.length()!=N||clip.length()!=N)throw new IOException("Bant sayısı hatalı");id=obj.getLong("seq");for(int j=0;j<N;j++){a[j]=rms.getDouble(j);if(freq.getInt(j)!=F[j]||!Double.isFinite(a[j])||a[j]<0||a[j]>4095)throw new IOException("Geçersiz veri");int k=clip.getInt(j);if(k<0||k>2048)throw new IOException("Geçersiz doygunluk");clips+=k;}
 }catch(Exception ex){err=ex.getMessage();if(err==null)err="Bağlantı hatası";}finally{if(c!=null)c.disconnect();}
 final String error=err;final long packet=id,lat=SystemClock.elapsedRealtime()-t;final int cl=clips;h.post(()->{busy=false;if(!active||token!=epoch)return;if(error!=null){errors++;invalid(error);quality.setText("Hata "+errors+" | otomatik yeniden deneniyor");}else{if(!valid&&count>0)reset();accept(a,cl,packet,lat);}});});}
 h.postDelayed(this,250);}};
 @Override protected void onResume(){super.onResume();active=true;h.post(tick);}
 @Override protected void onPause(){active=false;epoch++;h.removeCallbacks(tick);if(tone!=null)tone.stopTone();super.onPause();}
 @Override protected void onDestroy(){executor.shutdownNow();if(tone!=null)tone.release();super.onDestroy();}
 class Plot extends View{final boolean time;Paint p=new Paint(3);Plot(boolean t){super(MainActivity.this);time=t;}protected void onDraw(Canvas c){super.onDraw(c);float w=getWidth(),ht=getHeight(),l=dp(30),r=w-dp(10),top=dp(16),bottom=ht-dp(24);c.drawColor(PANEL);double max=time?Math.max(8,threshold*1.3):1; if(time){for(double x:trace)max=Math.max(max,x*1.1);}else{for(int j=0;j<N;j++)max=Math.max(max,Math.max(baseline[j],current[j])*1.1);}p.setTextSize(dp(10));p.setStrokeWidth(dp(1));for(int k=0;k<=4;k++){float y=bottom-(bottom-top)*k/4;p.setColor(0xff385063);c.drawLine(l,y,r,y,p);p.setColor(MUTED);c.drawText(String.format(Locale.US,"%.0f",max*k/4),1,y,p);}if(!valid){p.setColor(MUTED);c.drawText("Veri bekleniyor",l+dp(10),top+dp(20),p);return;}
 if(time){p.setColor(0xffc47d4d);float y=(float)(bottom-(bottom-top)*threshold/max);c.drawLine(l,y,r,y,p);p.setColor(GOLD);p.setStrokeWidth(dp(2));int i=0;float x0=0,y0=0;for(double v:trace){float x=l+(r-l)*i/89f,yy=(float)(bottom-(bottom-top)*v/max);if(i>0)c.drawLine(x0,y0,x,yy,p);x0=x;y0=yy;i++;}}
 else{float step=(r-l)/(N-1);for(int j=0;j<N;j++){float x=l+j*step;p.setColor(MUTED);c.drawText(""+F[j]/1000,x-dp(5),ht-dp(5),p);if(j>0){float x0=x-step;p.setColor(0xff77a9c4);p.setStrokeWidth(dp(2));c.drawLine(x0,(float)(bottom-(bottom-top)*baseline[j-1]/max),x,(float)(bottom-(bottom-top)*baseline[j]/max),p);p.setColor(GOLD);c.drawLine(x0,(float)(bottom-(bottom-top)*current[j-1]/max),x,(float)(bottom-(bottom-top)*current[j]/max),p);}}p.setColor(GOLD);c.drawText("Ölçüm",l,dp(10),p);p.setColor(0xff77a9c4);c.drawText("Referans",l+dp(55),dp(10),p);}
 }}
}
