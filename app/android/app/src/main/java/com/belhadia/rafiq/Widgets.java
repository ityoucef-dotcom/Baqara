package com.belhadia.rafiq;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Home-screen widgets. The app (src/widgets.js) hands over one JSON payload: 30 days of prayer times,
 * iqama minutes, today's wird, morning/evening adhkar and short general adhkar. Everything is drawn
 * from that copy, so the widgets keep working while the app is closed.
 */
public final class Widgets {
    private Widgets() {}

    static final String PREFS = "rafiq_widgets";
    static final String KEY = "payload";
    static final String ACTION_REFRESH = "com.belhadia.rafiq.widgets.REFRESH";
    static final String ACTION_DHIKR_NEXT = "com.belhadia.rafiq.widgets.DHIKR_NEXT";
    static final String ACTION_TASBIH = "com.belhadia.rafiq.widgets.TASBIH";
    static final String ACTION_TASBIH_RESET = "com.belhadia.rafiq.widgets.TASBIH_RESET";

    static final String[] KEYS = {"fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"};
    static final String[] NAMES = {"الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"};
    static final int[] CELL = {R.id.wt_c0, R.id.wt_c1, R.id.wt_c2, R.id.wt_c3, R.id.wt_c4, R.id.wt_c5};
    static final int[] CELL_N = {R.id.wt_n0, R.id.wt_n1, R.id.wt_n2, R.id.wt_n3, R.id.wt_n4, R.id.wt_n5};
    static final int[] CELL_T = {R.id.wt_t0, R.id.wt_t1, R.id.wt_t2, R.id.wt_t3, R.id.wt_t4, R.id.wt_t5};

    /** After-prayer tasbih (Muslim 597): 33 + 33 + 33, then the tahlil once to complete a hundred. */
    static final String[] TASBIH = {"سُبْحَانَ اللَّهِ", "الْحَمْدُ لِلَّهِ", "اللَّهُ أَكْبَرُ",
            "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ"};
    static final int[] TASBIH_N = {33, 33, 33, 1};

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static JSONObject payload(Context c) {
        String s = prefs(c).getString(KEY, null);
        if (s == null) return null;
        try { return new JSONObject(s); } catch (Exception e) { return null; }
    }

    // ---------- text helpers ----------

    static String ar(String s) {
        if (s == null) return "";
        StringBuilder b = new StringBuilder(s.length());
        for (char ch : s.toCharArray()) b.append(ch >= '0' && ch <= '9' ? (char) ('٠' + (ch - '0')) : ch);
        return b.toString();
    }

    static String ar(int n) { return ar(String.valueOf(n)); }

    static String hm(long ms) {
        Calendar k = Calendar.getInstance();
        k.setTimeInMillis(ms);
        return ar(String.format(Locale.US, "%02d:%02d", k.get(Calendar.HOUR_OF_DAY), k.get(Calendar.MINUTE)));
    }

    static String hijri(long ms) {
        try {
            android.icu.text.SimpleDateFormat f = new android.icu.text.SimpleDateFormat("EEEE d MMMM",
                    new android.icu.util.ULocale("ar@calendar=islamic-umalqura"));
            return ar(f.format(new java.util.Date(ms)));
        } catch (Throwable e) {
            return "";
        }
    }

    // ---------- prayer times ----------

    static final class Time {
        final int k; final long at; final long iqama;
        Time(int k, long at, long iqama) { this.k = k; this.at = at; this.iqama = iqama; }
        boolean friday() {
            Calendar c = Calendar.getInstance(); c.setTimeInMillis(at);
            return k == 2 && c.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY;
        }
        String name() { return friday() ? "الجمعة" : NAMES[k]; }
    }

    /** Every time in the payload (sunrise included), oldest first. */
    static List<Time> times(JSONObject p) {
        List<Time> out = new ArrayList<>();
        if (p == null) return out;
        JSONArray days = p.optJSONArray("pr");
        JSONObject iq = p.optJSONObject("iq");
        if (days == null) return out;
        for (int d = 0; d < days.length(); d++) {
            JSONArray day = days.optJSONArray(d);
            if (day == null) continue;
            for (int k = 0; k < KEYS.length && k < day.length(); k++) {
                long at = day.optLong(k) * 1000L;
                if (at <= 0) continue;
                long q = 0;
                int m = iq != null ? iq.optInt(KEYS[k], 0) : 0;
                Time t = new Time(k, at, 0);
                if (k != 1 && m > 0 && !t.friday()) q = at + m * 60000L;
                out.add(new Time(k, at, q));
            }
        }
        return out;
    }

    static Time next(List<Time> all, long now) {
        for (Time t : all) if (t.k != 1 && t.at > now) return t;
        return null;
    }

    /** The prayer whose adhan has been called and whose iqama is still ahead, if any. */
    static Time inIqama(List<Time> all, long now) {
        for (Time t : all) if (t.k != 1 && t.at <= now && t.iqama > now) return t;
        return null;
    }

    static List<Time> dayOf(List<Time> all, long ms) {
        Calendar a = Calendar.getInstance(); a.setTimeInMillis(ms);
        List<Time> out = new ArrayList<>();
        for (Time t : all) {
            Calendar b = Calendar.getInstance(); b.setTimeInMillis(t.at);
            if (a.get(Calendar.YEAR) == b.get(Calendar.YEAR) && a.get(Calendar.DAY_OF_YEAR) == b.get(Calendar.DAY_OF_YEAR)) out.add(t);
        }
        return out;
    }

    // ---------- intents ----------

    static PendingIntent open(Context c, String tab, int code) {
        Intent i = new Intent(c, MainActivity.class);
        i.setAction(Intent.ACTION_MAIN + ".widget." + tab);
        i.putExtra(MainActivity.EXTRA_TAB, tab);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, 7000 + code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static PendingIntent action(Context c, String action, int code) {
        Intent i = new Intent(c, WidgetActionReceiver.class).setAction(action);
        return PendingIntent.getBroadcast(c, 7100 + code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    // ---------- drawing ----------

    static void updateAll(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        draw(c, m, ids(c, m, NextPrayerWidget.class), 0);
        draw(c, m, ids(c, m, PrayerTimesWidget.class), 1);
        draw(c, m, ids(c, m, DhikrWidget.class), 2);
        draw(c, m, ids(c, m, WirdWidget.class), 3);
        draw(c, m, ids(c, m, TasbihWidget.class), 4);
        scheduleNext(c);
    }

    static int[] ids(Context c, AppWidgetManager m, Class<?> k) {
        return m.getAppWidgetIds(new ComponentName(c, k));
    }

    static void draw(Context c, AppWidgetManager m, int[] ids, int kind) {
        if (ids == null || ids.length == 0) return;
        RemoteViews v;
        switch (kind) {
            case 0: v = nextPrayer(c); break;
            case 1: v = prayerTimes(c); break;
            case 2: v = dhikr(c); break;
            case 3: v = wird(c); break;
            default: v = tasbih(c); break;
        }
        for (int id : ids) m.updateAppWidget(id, v);
    }

    static void countdown(RemoteViews v, int id, long to) {
        long base = SystemClock.elapsedRealtime() + (to - System.currentTimeMillis());
        v.setChronometer(id, base, null, true);
        if (Build.VERSION.SDK_INT >= 24) v.setChronometerCountDown(id, true);
    }

    static RemoteViews nextPrayer(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_next);
        v.setOnClickPendingIntent(R.id.w_root, open(c, "prayer", 0));
        JSONObject p = payload(c);
        long now = System.currentTimeMillis();
        List<Time> all = times(p);
        Time iq = inIqama(all, now), n = next(all, now);
        String city = p != null ? p.optString("city", "") : "";
        v.setTextViewText(R.id.wn_city, city.isEmpty() ? "الصلاة القادمة" : city);
        if (iq != null) {
            v.setTextViewText(R.id.wn_label, "حان وقت الصلاة");
            v.setTextViewText(R.id.wn_name, "إقامة " + iq.name());
            v.setTextViewText(R.id.wn_time, hm(iq.iqama));
            v.setTextViewText(R.id.wn_in, "بعد");
            countdown(v, R.id.wn_count, iq.iqama);
            v.setViewVisibility(R.id.wn_count, View.VISIBLE);
            v.setTextViewText(R.id.wn_iq, n != null ? "ثم " + n.name() + " " + hm(n.at) : "");
        } else if (n != null) {
            v.setTextViewText(R.id.wn_label, "الصلاة القادمة");
            v.setTextViewText(R.id.wn_name, n.name());
            v.setTextViewText(R.id.wn_time, hm(n.at));
            v.setTextViewText(R.id.wn_in, "بعد");
            countdown(v, R.id.wn_count, n.at);
            v.setViewVisibility(R.id.wn_count, View.VISIBLE);
            v.setTextViewText(R.id.wn_iq, n.iqama > 0 ? "الإقامة " + hm(n.iqama) : (n.friday() ? "صلاة الجمعة" : ""));
        } else {
            v.setTextViewText(R.id.wn_label, "الصلاة القادمة");
            v.setTextViewText(R.id.wn_name, "افتح رفيق");
            v.setTextViewText(R.id.wn_time, "");
            v.setTextViewText(R.id.wn_in, "لتظهر أوقات مدينتك");
            v.setViewVisibility(R.id.wn_count, View.GONE);
            v.setTextViewText(R.id.wn_iq, "");
        }
        return v;
    }

    static RemoteViews prayerTimes(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_times);
        v.setOnClickPendingIntent(R.id.w_root, open(c, "prayer", 1));
        JSONObject p = payload(c);
        long now = System.currentTimeMillis();
        List<Time> all = times(p);
        List<Time> day = dayOf(all, now);
        boolean tomorrow = false;
        if (!day.isEmpty() && day.get(day.size() - 1).at < now) {          // after isha: show tomorrow
            day = dayOf(all, now + 86400000L);
            tomorrow = true;
        }
        Time n = next(all, now);
        String city = p != null ? p.optString("city", "") : "";
        v.setTextViewText(R.id.wt_city, city.isEmpty() ? "مواقيت الصلاة" : city);
        v.setTextViewText(R.id.wt_date, (tomorrow ? "غداً، " : "") + hijri(tomorrow ? now + 86400000L : now));
        for (int k = 0; k < 6; k++) {
            Time t = null;
            for (Time x : day) if (x.k == k) t = x;
            v.setTextViewText(CELL_N[k], t != null ? t.name() : NAMES[k]);
            v.setTextViewText(CELL_T[k], t != null ? hm(t.at) : "--:--");
            boolean on = t != null && n != null && t.at == n.at;
            v.setInt(CELL[k], "setBackgroundResource", on ? R.drawable.widget_cell_on : R.drawable.widget_cell);
            v.setTextColor(CELL_N[k], on ? 0xFF2A2108 : 0xFFC9DCD2);
            v.setTextColor(CELL_T[k], on ? 0xFF2A2108 : 0xFFFBF6E8);
        }
        if (p == null) v.setTextViewText(R.id.wt_date, "افتح رفيق لتظهر أوقات مدينتك");
        return v;
    }

    /** Morning adhkar from fajr to dhuhr, evening adhkar from asr to isha, short general adhkar otherwise. */
    static String dhikrSet(JSONObject p, long now) {
        List<Time> day = dayOf(times(p), now);
        long fajr = 0, dhuhr = 0, asr = 0, isha = 0;
        for (Time t : day) {
            if (t.k == 0) fajr = t.at; else if (t.k == 2) dhuhr = t.at; else if (t.k == 3) asr = t.at; else if (t.k == 5) isha = t.at;
        }
        if (fajr > 0 && now >= fajr && now < dhuhr) return "m";
        if (asr > 0 && now >= asr && now < isha) return "e";
        return "g";
    }

    static JSONArray dhikrList(JSONObject p, String set) {
        JSONArray src = null;
        if (p != null) {
            if ("g".equals(set)) src = p.optJSONArray("dh");
            else { JSONObject a = p.optJSONObject("adk"); if (a != null) src = a.optJSONArray(set); }
        }
        JSONArray out = new JSONArray();
        if (src != null) for (int i = 0; i < src.length(); i++) {
            JSONObject x = src.optJSONObject(i);
            if (x != null && x.optString("t").length() > 0 && x.optString("t").length() <= 420) out.put(x);
        }
        if (out.length() == 0 && !"g".equals(set)) return dhikrList(p, "g");
        return out;
    }

    static RemoteViews dhikr(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_dhikr);
        JSONObject p = payload(c);
        long now = System.currentTimeMillis();
        String set = dhikrSet(p, now);
        JSONArray list = dhikrList(p, set);
        v.setOnClickPendingIntent(R.id.w_root, open(c, "g".equals(set) ? "adhkar:t" : "adhkar:" + set, 2));
        v.setOnClickPendingIntent(R.id.wd_next, action(c, ACTION_DHIKR_NEXT, 0));
        v.setTextViewText(R.id.wd_title, "m".equals(set) ? "أذكار الصباح" : "e".equals(set) ? "أذكار المساء" : "ذكر");
        if (list.length() == 0) {
            v.setTextViewText(R.id.wd_text, "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ");
            v.setTextViewText(R.id.wd_meta, "افتح رفيق لتظهر الأذكار");
            v.setTextViewText(R.id.wd_count, "");
            return v;
        }
        // a new dhikr every half hour, and the «التالي» button moves on at once
        long slot = now / 1800000L;
        int off = prefs(c).getInt("dhOff", 0);
        int i = (int) ((slot + off) % list.length());
        JSONObject x = list.optJSONObject(i);
        v.setTextViewText(R.id.wd_text, x.optString("t"));
        String meta = x.optString("s", "");
        if (meta.isEmpty()) meta = x.optString("n", "");
        v.setTextViewText(R.id.wd_meta, meta);
        int cnt = x.optInt("c", 1);
        v.setTextViewText(R.id.wd_count, cnt > 1 ? ar(cnt) + " مرات" : "مرة");
        v.setTextViewText(R.id.wd_pos, ar((i + 1) + "/" + list.length()));
        return v;
    }

    static RemoteViews wird(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_wird);
        v.setOnClickPendingIntent(R.id.w_root, open(c, "hifz", 3));
        JSONObject p = payload(c);
        JSONObject w = p != null ? p.optJSONObject("wird") : null;
        if (w == null) {
            v.setTextViewText(R.id.ww_sur, "ورد اليوم");
            v.setTextViewText(R.id.ww_day, "");
            v.setTextViewText(R.id.ww_title, "افتح رفيق واختر خطة الحفظ");
            v.setTextViewText(R.id.ww_label, "");
            v.setTextViewText(R.id.ww_verse, "");
            v.setTextViewText(R.id.ww_state, "ابدأ");
            return v;
        }
        boolean done = w.optBoolean("done", false);
        v.setTextViewText(R.id.ww_sur, "ورد اليوم · " + w.optString("sur", ""));
        v.setTextViewText(R.id.ww_day, "اليوم " + ar(w.optInt("day", 0)) + " من " + ar(w.optInt("of", 0)));
        v.setTextViewText(R.id.ww_title, w.optString("title", ""));
        v.setTextViewText(R.id.ww_label, w.optString("label", ""));
        JSONArray vs = w.optJSONArray("vs");
        String verse = "";
        if (vs != null && vs.length() > 0) {
            JSONArray f = vs.optJSONArray(0);
            if (f != null) verse = f.optString(1, "") + " ﴿" + ar(f.optString(0, "")) + "﴾";
        }
        v.setTextViewText(R.id.ww_verse, verse);
        v.setViewVisibility(R.id.ww_verse, verse.isEmpty() ? View.GONE : View.VISIBLE);
        v.setTextViewText(R.id.ww_state, done ? "تمّ ✓" : "ابدأ الحفظ");
        v.setInt(R.id.ww_state, "setBackgroundResource", done ? R.drawable.widget_chip_done : R.drawable.widget_chip);
        return v;
    }

    static RemoteViews tasbih(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_tasbih);
        SharedPreferences s = prefs(c);
        int step = s.getInt("tsStep", 0) % TASBIH.length, n = s.getInt("tsN", 0), total = s.getInt("tsTotal", 0);
        v.setOnClickPendingIntent(R.id.w_root, action(c, ACTION_TASBIH, 1));
        v.setOnClickPendingIntent(R.id.ws_reset, action(c, ACTION_TASBIH_RESET, 2));
        v.setTextViewText(R.id.ws_phrase, TASBIH[step]);
        v.setTextViewText(R.id.ws_count, ar(n));
        v.setTextViewText(R.id.ws_of, "من " + ar(TASBIH_N[step]));
        v.setTextViewText(R.id.ws_total, total >= 100 ? "تمّت المئة ✓" : "المجموع " + ar(total) + " / ١٠٠");
        v.setProgressBar(R.id.ws_bar, 100, Math.min(total, 100), false);
        return v;
    }

    static void tasbihTap(Context c) {
        SharedPreferences s = prefs(c);
        int step = s.getInt("tsStep", 0) % TASBIH.length, n = s.getInt("tsN", 0) + 1, total = s.getInt("tsTotal", 0);
        if (total >= 100) { step = 0; n = 1; total = 0; }            // a new round after the hundred
        total++;
        if (n >= TASBIH_N[step] && step < TASBIH.length - 1) { step++; n = 0; }
        s.edit().putInt("tsStep", step).putInt("tsN", n).putInt("tsTotal", total).apply();
    }

    static void tasbihReset(Context c) {
        prefs(c).edit().putInt("tsStep", 0).putInt("tsN", 0).putInt("tsTotal", 0).apply();
    }

    /** Wake up at the next prayer / iqama / half hour, so the text switches on time. */
    static void scheduleNext(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        boolean any = ids(c, m, NextPrayerWidget.class).length + ids(c, m, PrayerTimesWidget.class).length
                + ids(c, m, DhikrWidget.class).length + ids(c, m, WirdWidget.class).length > 0;
        AlarmManager am = c.getSystemService(AlarmManager.class);
        PendingIntent pi = action(c, ACTION_REFRESH, 9);
        if (!any) { am.cancel(pi); return; }
        long now = System.currentTimeMillis();
        long at = (now / 1800000L + 1) * 1800000L + 2000;             // next half hour
        for (Time t : times(payload(c))) {
            if (t.at > now && t.at + 1000 < at) at = t.at + 1000;
            if (t.iqama > now && t.iqama + 1000 < at) at = t.iqama + 1000;
        }
        try {
            if (Alarms.canExact(c)) am.setExactAndAllowWhileIdle(AlarmManager.RTC, at, pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC, at, pi);
        } catch (Exception e) {
            am.set(AlarmManager.RTC, at, pi);
        }
    }
}
