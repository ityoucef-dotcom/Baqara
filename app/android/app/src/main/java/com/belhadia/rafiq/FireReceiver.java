package com.belhadia.rafiq;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

/** The app's own alarms (prayer reminders, adhan, car du'a). Not exported, so only this app's
 *  PendingIntents (sent through AlarmManager) can reach it; other apps cannot fake an adhan or a notification. */
public class FireReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        String action = i.getAction();
        if (Alarms.ACTION_FIRE.equals(action)) { AlarmReceiver.fire(c, i); return; }
        if (CarReceiver.ACTION_READ.equals(action)) {
            Intent s = new Intent(c, CarDuaService.class);
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(s); else c.startService(s);
        }
    }
}
