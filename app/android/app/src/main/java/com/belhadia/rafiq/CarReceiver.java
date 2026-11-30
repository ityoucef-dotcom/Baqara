package com.belhadia.rafiq;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.bluetooth.BluetoothDevice;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

/** When the phone connects to the chosen car's Bluetooth, read the riding du'a aloud.
 *  The reading starts from an exact alarm a few seconds later: that gives the car time to route audio,
 *  and an exact alarm may start a foreground service from the background. */
public class CarReceiver extends BroadcastReceiver {
    static final String PREFS = "rafiq_car";
    static final String ACTION_READ = "com.belhadia.rafiq.CAR_DUA";
    static final long COOLDOWN = 15 * 60 * 1000L;

    @Override
    public void onReceive(Context c, Intent i) {
        SharedPreferences p = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (ACTION_READ.equals(i.getAction())) {
            Intent s = new Intent(c, CarDuaService.class);
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(s); else c.startService(s);
            return;
        }
        if (!BluetoothDevice.ACTION_ACL_CONNECTED.equals(i.getAction())) return;
        if (!p.getBoolean("on", false)) return;
        BluetoothDevice d = i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE);
        String addr = p.getString("addr", "");
        if (d == null || addr.isEmpty() || !addr.equalsIgnoreCase(d.getAddress())) return;
        long now = System.currentTimeMillis();
        if (now - p.getLong("last", 0) < COOLDOWN) return;
        p.edit().putLong("last", now).apply();
        Intent r = new Intent(c, CarReceiver.class).setAction(ACTION_READ);
        PendingIntent pi = PendingIntent.getBroadcast(c, 77, r, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        AlarmManager am = c.getSystemService(AlarmManager.class);
        long at = now + 4000;
        if (Alarms.canExact(c)) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
    }
}
