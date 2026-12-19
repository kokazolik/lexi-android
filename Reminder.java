package study.lexico.pocket;
import android.app.*;
import android.content.*;
import java.util.Calendar;
public class Reminder extends BroadcastReceiver {
 static final String CHANNEL="study", ACTION="study.lexico.pocket.DAILY";
 static SharedPreferences prefs(Context c){return c.getSharedPreferences("lexi",0);}
 static NotificationManager manager(Context c){return c.getSystemService(NotificationManager.class);}
 static boolean allowed(Context c){
  NotificationChannel channel=manager(c).getNotificationChannel(CHANNEL);
  return manager(c).areNotificationsEnabled() && (channel==null||channel.getImportance()!=0);
 }
 static void schedule(Context c){
  int value=prefs(c).getInt("minute",-1);
  PendingIntent p=PendingIntent.getBroadcast(c,42,new Intent(c,Reminder.class).setAction(ACTION),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
  AlarmManager am=c.getSystemService(AlarmManager.class);
  am.cancel(p);
  if(value<0){manager(c).cancel(42);return;}
  Calendar at=Calendar.getInstance();
  at.set(Calendar.HOUR_OF_DAY,value/60);at.set(Calendar.MINUTE,value%60);at.set(Calendar.SECOND,0);at.set(Calendar.MILLISECOND,0);
  if(at.getTimeInMillis()<=System.currentTimeMillis())at.add(Calendar.DATE,1);
  am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at.getTimeInMillis(),p);
 }
 public void onReceive(Context c,Intent intent){
  schedule(c);
  if(ACTION.equals(intent.getAction())&&prefs(c).getInt("minute",-1)>=0&&allowed(c)){
   send(c,false);
  }
 }
 static void send(Context c,boolean test){
   PendingIntent open=PendingIntent.getActivity(c,1,new Intent(c,Main.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP),PendingIntent.FLAG_IMMUTABLE);
   Notification n=new Notification.Builder(c,CHANNEL).setSmallIcon(c.getResources().getIdentifier("notice","drawable",c.getPackageName())).setContentTitle(test?"Лекси • Уведомления работают":"Лекси • Время для практики").setContentText("Вспомни полный ответ на экзаменационный вопрос или повтори определения.").setContentIntent(open).setAutoCancel(true).build();
   manager(c).notify(42,n);
 }
}
