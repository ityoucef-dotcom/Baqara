package com.belhadia.rafiq;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Taps on widget buttons and the timed refresh. Not exported: only the app's own PendingIntents reach it. */
public class WidgetActionReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        if (Widgets.ACTION_DHIKR_NEXT.equals(a)) {
            Widgets.prefs(c).edit().putInt("dhOff", Widgets.prefs(c).getInt("dhOff", 0) + 1).apply();
        } else if (Widgets.ACTION_TASBIH.equals(a)) {
            Widgets.tasbihTap(c);
        } else if (Widgets.ACTION_TASBIH_RESET.equals(a)) {
            Widgets.tasbihReset(c);
        }
        Widgets.updateAll(c);
    }
}
