package com.gecgil.goldfinder;
import android.app.Activity;
import android.os.*;
import android.content.*;
import android.graphics.*;
import android.hardware.*;
import android.media.*;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.graphics.drawable.GradientDrawable;
import android.view.*;
import android.widget.*;
import org.json.JSONObject;
import java.net.*;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;

public class MainActivity extends Activity implements SensorEventListener {
 final int bg=0xff101822, panel=0xff1b2835, gold=0xffffce68, white=0xffedf4fa, muted=0xff9cb4c8;
 final Handler h=new Handler(Looper.getMainLooper());
 final ExecutorService worker=Executors.newSingleThreadExecutor();
 final ArrayDeque<Double> history=new ArrayDeque<>();
 final StringBuilder log=new StringBuilder("time_ms,mode,raw,baseline,delta,threshold\n");
 TextView status,value,detail,thresholdLabel,quality,calibrationInfo; ProgressBar strength; Button soundButton; EditText host; Graph graph; SeekBar seek;
 SensorManager sensors; Sensor magnetic; ToneGenerator tone;
 String mode="DEMO"; double raw=0, baseline=0, filtered=0, threshold=15; boolean calibrated=false, audible=true, busy=false, active=false; int epoch=0, samples=0; long start,lastBeep,lastSample,requestStart; int zeroCount=0, errors=0; double zeroSum=0,zeroSq=0,noise=0,peak=0; boolean zeroing=true; 
 @Override public void onCreate(Bundle b){ super.onCreate(b);
 getWindow().setStatusBarColor(bg); getWindow().setNavigationBarColor(bg);
 sensors=(SensorManager)getSystemService(SENSOR_SERVICE); magnetic=sensors.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD);
 try{tone=new ToneGenerator(AudioManager.STREAM_MUSIC,65);}catch(Exception ignored){}
 ScrollView scroll=new ScrollView(this); scroll.setFillViewport(true); scroll.setBackgroundColor(bg);
 LinearLayout root=new LinearLayout(this); root.setOrientation(1); root.setPadding(dp(18),dp(32),dp(18),dp(28)); scroll.addView(root); setContentView(scroll);
 label(root,"GOLDFINDER  /  PRO 1.1",14,gold); label(root,"Elektromanyetik tarama",27,white);
 status=label(root,"DEMO • sentetik veri",15,muted);
 LinearLayout modes=row(root); button(modes,"Demo",()->change("DEMO")); button(modes,"Telefon",()->change("MAG")); button(modes,"ESP32",()->change("ESP32"));
 host=new EditText(this); host.setSingleLine(true); host.setText("192.168.4.1"); host.setTextColor(white); host.setHintTextColor(muted); host.setHint("ESP32 IP adresi"); host.setInputType(android.text.InputType.TYPE_CLASS_TEXT|android.text.InputType.TYPE_TEXT_VARIATION_URI); root.addView(host); LinearLayout connection=row(root); button(connection,"Wi-Fi ayarları",()->startActivity(new Intent(android.provider.Settings.ACTION_WIFI_SETTINGS))); button(connection,"Bağlan / test",()->change("ESP32")); quality=label(root,"Bağlantı: —",14,muted);
 value=label(root,"—",46,gold); detail=label(root,"Kalibrasyon bekleniyor",15,white); strength=new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal); strength.setMax(100); strength.setProgressTintList(android.content.res.ColorStateList.valueOf(gold)); root.addView(strength,new LinearLayout.LayoutParams(-1,dp(12))); calibrationInfo=label(root,"Referans / gürültü / tepe",13,muted); label(root,"CANLI SİNYAL  •  Δ",14,gold);
 graph=new Graph(this); root.addView(graph,new LinearLayout.LayoutParams(-1,dp(220)));
 thresholdLabel=label(root,"Uyarı eşiği: 15.0",16,white);
 seek=new SeekBar(this); seek.setMax(200); seek.setProgress(15); root.addView(seek);
 seek.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener(){public void onStartTrackingTouch(SeekBar s){} public void onStopTrackingTouch(SeekBar s){} public void onProgressChanged(SeekBar s,int p,boolean user){threshold=Math.max(1,p);thresholdLabel.setText(String.format(Locale.US,"Uyarı eşiği: %.1f",threshold));graph.invalidate();}});
 LinearLayout actions=row(root); button(actions,"Zemin kalibrasyonu",()->beginZero()); button(actions,"Sesi aç/kapat",()->{audible=!audible;Toast.makeText(this,audible?"Ses açık":"Ses kapalı",0).show();});
 LinearLayout logs=row(root); button(logs,"CSV paylaş",()->{Intent i=new Intent(Intent.ACTION_SEND);i.setType("text/plain");i.putExtra(Intent.EXTRA_TEXT,log.toString());startActivity(Intent.createChooser(i,"Ölçüm kaydı"));}); button(logs,"Kaydı temizle",()->{log.setLength(0);log.append("time_ms,mode,raw,baseline,delta,threshold\n");});
 label(root,"Telefon modu yalnızca manyetik alan değişimini gösterir; altın tanımaz. ESP32 modu harici metal dedektörü analog çıkışını gerektirir. Demo verileri gerçek değildir.",14,muted);
 change("DEMO");
 }
 int dp(float n){return (int)(n*getResources().getDisplayMetrics().density+.5f);}
 TextView label(LinearLayout p,String s,int size,int color){TextView t=new TextView(this);t.setText(s);t.setTextSize(size);t.setTextColor(color);t.setPadding(0,dp(6),0,dp(6));p.addView(t);return t;}
 LinearLayout row(LinearLayout p){LinearLayout r=new LinearLayout(this);r.setOrientation(0);p.addView(r);return r;}
 void button(LinearLayout p,String text,Runnable run){Button b=new Button(this);b.setText(text);b.setAllCaps(false);b.setTextColor(white);b.setTextSize(13);GradientDrawable shape=new GradientDrawable();shape.setColor(panel);shape.setCornerRadius(dp(9));shape.setStroke(dp(1),0xff385063);b.setBackground(shape);b.setMinHeight(dp(48));b.setOnClickListener(v->run.run());LinearLayout.LayoutParams bp=new LinearLayout.LayoutParams(0,-2,1);bp.setMargins(dp(3),dp(4),dp(3),dp(4));p.addView(b,bp);}
 void change(String next){epoch++;mode=next;sensors.unregisterListener(this);samples=0;calibrated=false;history.clear();baseline=0;filtered=0;raw=0;start=SystemClock.elapsedRealtime();lastSample=0;errors=0;quality.setText("Bağlantı: —");beginZero();value.setText("—");detail.setText("Kalibrasyon bekleniyor");graph.invalidate();
 status.setTextColor(muted);if(mode.equals("MAG")){status.setText(magnetic==null?"Manyetik sensör yok":"TELEFON • manyetik alan (µT)");if(active&&magnetic!=null)sensors.registerListener(this,magnetic,SensorManager.SENSOR_DELAY_UI);}
 else if(mode.equals("ESP32"))status.setText("ESP32 • bağlantı deneniyor");
 else status.setText("DEMO • sentetik veri"); }
 void beginZero(){zeroing=true;calibrated=false;zeroCount=0;zeroSum=0;zeroSq=0;noise=0;peak=0;history.clear();strength.setProgress(0);calibrationInfo.setText("Kalibrasyon: bobini sabit ve metalden uzak tutun");graph.invalidate();}
 HttpURLConnection openWifi(URL url) throws IOException {ConnectivityManager cm=(ConnectivityManager)getSystemService(CONNECTIVITY_SERVICE);for(Network n:cm.getAllNetworks()){NetworkCapabilities caps=cm.getNetworkCapabilities(n);if(caps!=null&&caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI))return (HttpURLConnection)n.openConnection(url);}throw new IOException("GoldFinder Wi-Fi ağına bağlanın");}
 void sample(double x){if(!Double.isFinite(x))return;lastSample=SystemClock.elapsedRealtime();raw=x;filtered=samples==0?x:0.3*x+0.7*filtered;samples++;if(zeroing){zeroCount++;zeroSum+=x;zeroSq+=x*x;value.setText("KAL "+zeroCount+"/20");detail.setText("Referans ölçülüyor; hareket ettirmeyin");if(zeroCount<20)return;baseline=zeroSum/zeroCount;noise=Math.sqrt(Math.max(0,zeroSq/zeroCount-baseline*baseline));filtered=baseline;zeroing=false;calibrated=true;}double d=filtered-baseline;peak=Math.max(peak,Math.abs(d));strength.setProgress((int)Math.min(100,Math.abs(d)/Math.max(1,threshold)*50));calibrationInfo.setText(String.format(Locale.US,"Referans %.1f  |  RMS gürültü %.2f  |  Tepe %.1f",baseline,noise,peak));boolean alert=Math.abs(d)>=threshold;value.setText(String.format(Locale.US,"%+.1f %s",d,mode.equals("MAG")?"µT":"mV"));detail.setText(String.format(Locale.US,"%s • Ham %.1f | Referans %.1f",alert?"SİNYAL DEĞİŞİMİ":"Tarama",raw,baseline));value.setTextColor(alert?gold:white);history.addLast(d);while(history.size()>120)history.removeFirst();graph.invalidate();
 long now=SystemClock.elapsedRealtime();if(alert&&audible&&tone!=null&&now-lastBeep>550){tone.startTone(ToneGenerator.TONE_PROP_BEEP,100);lastBeep=now;}
 if(log.length()<180000)log.append(String.format(Locale.US,"%d,%s,%.3f,%.3f,%.3f,%.3f\n",System.currentTimeMillis(),mode,raw,baseline,d,threshold));}
 final Runnable tick=new Runnable(){public void run(){if(!active)return;if(mode.equals("ESP32")&&lastSample>0&&SystemClock.elapsedRealtime()-lastSample>2500){status.setText("ESP32 • VERİ KESİLDİ");value.setText("—");strength.setProgress(0);}if(mode.equals("DEMO")){double t=(SystemClock.elapsedRealtime()-start)/1000.0;double pulse=75*Math.exp(-Math.pow((t%12-6)/1.1,2));sample(200+Math.sin(t*2)*2+pulse);}
 else if(mode.equals("ESP32")&&!busy){String ip=host.getText().toString().trim();int token=epoch;long sent=SystemClock.elapsedRealtime();busy=true;worker.execute(()->{double reading=Double.NaN;String error="";HttpURLConnection c=null;try{if(!ip.matches("[0-9]{1,3}(\\.[0-9]{1,3}){3}"))throw new IOException("IPv4 adresi girin");c=openWifi(new URL("http://"+ip+"/sample"));c.setConnectTimeout(900);c.setReadTimeout(900);c.setInstanceFollowRedirects(false);try(InputStream in=c.getInputStream()){ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] buf=new byte[256];int n;while((n=in.read(buf))!=-1){out.write(buf,0,n);if(out.size()>4096)throw new IOException("Yanıt çok uzun");}reading=new JSONObject(out.toString("UTF-8")).getDouble("mv");}}catch(Exception e){error=e.getMessage();}finally{if(c!=null)c.disconnect();}final double v=reading;final String err=error;h.post(()->{busy=false;if(!active||token!=epoch)return;if(Double.isFinite(v)){status.setText("ESP32 • BAĞLI / mV");status.setTextColor(0xff70d5ab);quality.setText(String.format(Locale.US,"HTTP %d ms  |  Hata: %d  |  örnek: %d",SystemClock.elapsedRealtime()-sent,errors,samples));sample(v);}else{errors++;status.setTextColor(gold);status.setText("ESP32 • veri yok: "+err);quality.setText("Bağlantı hatası: "+errors+" • otomatik yeniden deneniyor");strength.setProgress(0);if(!zeroing&&calibrated)beginZero();value.setText("—");detail.setText("Bağlantıyı ve IP adresini kontrol edin");}});});}h.postDelayed(this,200);}};
 @Override protected void onResume(){super.onResume();active=true;if(mode.equals("MAG")&&magnetic!=null)sensors.registerListener(this,magnetic,SensorManager.SENSOR_DELAY_UI);h.post(tick);}
 @Override protected void onPause(){active=false;epoch++;h.removeCallbacks(tick);sensors.unregisterListener(this);super.onPause();}
 @Override protected void onDestroy(){worker.shutdownNow();if(tone!=null)tone.release();super.onDestroy();}
 public void onSensorChanged(SensorEvent e){if(active&&mode.equals("MAG")){float[] v=e.values;sample(Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]));}}public void onAccuracyChanged(Sensor s,int a){}
 class Graph extends View {Paint p=new Paint(3);Graph(Context c){super(c);}protected void onDraw(Canvas c){super.onDraw(c);float w=getWidth(),ht=getHeight(),mid=ht/2; c.drawColor(panel);double scale=Math.max(20,threshold*1.25);for(double d:history)scale=Math.max(scale,Math.abs(d)*1.1);p.setStrokeWidth(dp(1));p.setColor(0xff385063);for(int i=1;i<4;i++)c.drawLine(0,ht*i/4,w,ht*i/4,p);p.setColor(0xffa18042);float y=(float)(mid-threshold/scale*(mid-8));c.drawLine(0,y,w,y,p);c.drawLine(0,ht-y,w,ht-y,p);p.setColor(gold);p.setStrokeWidth(dp(2));int i=0;float lx=0,ly=0;for(double d:history){float x=w*i/119f;float yy=(float)(mid-d/scale*(mid-8));if(i>0)c.drawLine(lx,ly,x,yy,p);lx=x;ly=yy;i++;}p.setTextSize(dp(11));p.setColor(muted);c.drawText(String.format(Locale.US,"+%.0f",scale),8,dp(15),p);c.drawText(String.format(Locale.US,"-%.0f",scale),8,ht-8,p);}}
}
