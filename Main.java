package study.lexico.pocket;
import android.webkit.*;
import android.app.*;
import android.os.*;
import android.content.*;
public class Main extends Activity{
 android.media.SoundPool sounds;
 final java.util.Map<String,Integer> ids=new java.util.HashMap<>();
 void setupAudio(){
  setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
  android.media.AudioAttributes attr=new android.media.AudioAttributes.Builder()
    .setUsage(android.media.AudioAttributes.USAGE_GAME).setContentType(android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
  sounds=new android.media.SoundPool.Builder().setMaxStreams(6).setAudioAttributes(attr).build();
  for(String name:"begin chest coin correct flip flip2 missed nav pair pick pick2 piece purchase saved tap tap2 tap3 tune0 tune1 tune2 tune3 tune4 tune5 tune6 tune7 undo win wind".split(" ")){
   int id=getResources().getIdentifier(name,"raw",getPackageName());
   if(id!=0)ids.put(name,sounds.load(this,id,1));
  }
 }
 final java.util.ArrayDeque<Integer> activeSounds=new java.util.ArrayDeque<>();
 void stopEffects(){
  if(sounds!=null)for(int stream:activeSounds)sounds.stop(stream);
  activeSounds.clear();
 }
 public void onPause(){if(appUpdate!=null)appUpdate.pause();stopEffects();super.onPause();}
 public void onDestroy(){
  if(appUpdate!=null)appUpdate.close();
  if(sounds!=null){sounds.release();sounds=null;}
  if(w!=null){w.removeJavascriptInterface("LexiDevice");w.destroy();w=null;}
  super.onDestroy();
 }
 WebView w;
 AppUpdate appUpdate;
 SharedPreferences prefs;
 public void onCreate(Bundle b){
 super.onCreate(b);
 setupAudio();
 getWindow().setStatusBarColor(0xff342265);
 getWindow().setNavigationBarColor(0xff342265);
 prefs=Reminder.prefs(this);
 Reminder.manager(this).createNotificationChannel(new NotificationChannel(Reminder.CHANNEL,"Напоминания об учёбе",NotificationManager.IMPORTANCE_DEFAULT));
 w=new WebView(this);setContentView(w);
 WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setBlockNetworkLoads(true);
 if(Build.VERSION.SDK_INT>=29){
  getWindow().getDecorView().setForceDarkAllowed(false);
  w.setForceDarkAllowed(false);
  if(Build.VERSION.SDK_INT>=33)s.setAlgorithmicDarkeningAllowed(false);
  else s.setForceDark(WebSettings.FORCE_DARK_OFF);
 }
 w.setWebViewClient(new WebViewClient(){
 public boolean shouldOverrideUrlLoading(WebView v,String url){return true;}
 public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
 });
 w.addJavascriptInterface(new Bridge(),"LexiDevice");
 appUpdate=new AppUpdate(this,w);
 w.loadUrl("file:///android_asset/index.html");
 appUpdate.check(false);
 }
 public class Bridge{
 @JavascriptInterface public void updatePanelReady(){runOnUiThread(()->appUpdate.publish());}
 @JavascriptInterface public void updateAction(String action){runOnUiThread(()->appUpdate.act(action));}
 @JavascriptInterface public void checkUpdates(){runOnUiThread(()->appUpdate.check(true));}
 @JavascriptInterface public void stopSounds(){runOnUiThread(()->stopEffects());}
 @JavascriptInterface public void sound(String key,int level,int pitch){
  if(level<=0||level>100||pitch<60||pitch>160)return;
  runOnUiThread(()->{
   Integer id=ids.get(key);
   if(sounds!=null&&id!=null&&hasWindowFocus()){
    float gain=level/100f;
    int priority=key.equals("win")||key.equals("chest")?3:
       key.equals("correct")||key.equals("missed")||key.startsWith("tune")||key.equals("pair")?2:1;
    int stream=sounds.play(id,gain,gain,priority,0,pitch/100f);
    if(stream!=0){
     activeSounds.addLast(stream);
     if(activeSounds.size()>16)sounds.stop(activeSounds.removeFirst());
    }
   }
  });
 }

 @JavascriptInterface public String priorProfile(){return prefs.getString("slot0","");}
 @JavascriptInterface public String loadStudy(){return prefs.getString("exam.v4","");}
 @JavascriptInterface public void storeStudy(String data){if(data!=null)prefs.edit().putString("exam.v4",data).apply();}
 @JavascriptInterface public int time(){return prefs.getInt("minute",-1);}
 @JavascriptInterface public boolean allowed(){return Reminder.allowed(Main.this);}
 @JavascriptInterface public void test(){if(Reminder.allowed(Main.this))Reminder.send(Main.this,true);}
 @JavascriptInterface public void settings(){runOnUiThread(()->startActivity(new Intent("android.settings.APP_NOTIFICATION_SETTINGS").putExtra("android.provider.extra.APP_PACKAGE",getPackageName())));}
 @JavascriptInterface public void change(int minute){
 if(minute< -1||minute>=1440)return;
 runOnUiThread(()->{
 prefs.edit().putInt("minute",minute).apply();
 Reminder.schedule(Main.this);
 if(minute>=0&&Build.VERSION.SDK_INT>=33&&checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=0)
 requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},7);
 refresh();
 });
 }
 }
 void refresh(){if(w!=null)w.evaluateJavascript("window.updateReminder && updateReminder()",null);}
 public void onResume(){super.onResume();refresh();if(appUpdate!=null)appUpdate.resume();}
 public void onRequestPermissionsResult(int code,String[] p,int[] r){super.onRequestPermissionsResult(code,p,r);refresh();}
 @Override protected void onActivityResult(int requestCode,int resultCode,Intent data){
  super.onActivityResult(requestCode,resultCode,data);
  if(requestCode==AppUpdate.INSTALL_ACCESS)appUpdate.onInstallAccessResult();
 }
 public void onBackPressed(){if(appUpdate!=null&&appUpdate.dismiss())return;w.evaluateJavascript("window.backToMap && backToMap()",v->{if("false".equals(v))moveTaskToBack(true);});}
}
