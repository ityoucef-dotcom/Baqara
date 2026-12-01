package com.belhadia.rafiq;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.app.NotificationManagerCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import org.json.JSONArray;
import org.json.JSONObject;

/** Same interface as the iOS RafiqAlarms plugin: status, requestPermissions, schedule, cancelAll, test. */
@CapacitorPlugin(name = "RafiqAlarms", permissions = {
        @Permission(alias = "notifications", strings = {Manifest.permission.POST_NOTIFICATIONS}),
        @Permission(alias = "bluetooth", strings = {Manifest.permission.BLUETOOTH_CONNECT})
})
public class RafiqAlarmsPlugin extends Plugin {

    private String notifState() {
        Context c = getContext();
        if (NotificationManagerCompat.from(c).areNotificationsEnabled()) return "authorized";
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") == PermissionState.PROMPT) return "notDetermined";
        return "denied";
    }

    @PluginMethod
    public void status(PluginCall call) {
        Context c = getContext();
        int alarms = 0, notifs = 0;
        long now = System.currentTimeMillis();
        JSONArray items = Alarms.stored(c);
        for (int k = 0; k < items.length(); k++) {
            JSONObject it = items.optJSONObject(k);
            if (it == null || it.optLong("at") <= now) continue;
            if (it.optBoolean("alarm", false) && Alarms.canExact(c)) alarms++; else notifs++;
        }
        JSObject r = new JSObject();
        r.put("alarms", Alarms.canExact(c) ? "authorized" : "denied");
        r.put("notifications", notifState());
        r.put("scheduledAlarms", alarms);
        r.put("pendingNotifications", notifs);
        r.put("platform", "android");
        call.resolve(r);
    }

    @PluginMethod
    public void requestPermissions(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED) {
            requestPermissionForAlias("notifications", call, "permCallback");
        } else {
            permCallback(call);
        }
    }

    @PermissionCallback
    private void permCallback(PluginCall call) {
        Context c = getContext();
        if (!Alarms.canExact(c) && Build.VERSION.SDK_INT >= 31) {
            try {
                Intent i = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + c.getPackageName()));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                c.startActivity(i);
            } catch (Exception ignored) {}
        }
        JSObject r = new JSObject();
        r.put("notifications", notifState());
        r.put("alarms", Alarms.canExact(c) ? "authorized" : "denied");
        call.resolve(r);
    }

    @PluginMethod
    public void schedule(PluginCall call) {
        JSArray items = call.getArray("items", new JSArray());
        int[] n = Alarms.schedule(getContext(), items);
        JSObject r = new JSObject();
        r.put("alarms", n[0]);
        r.put("notifications", n[1]);
        r.put("failed", n[2]);
        r.put("alarmState", Alarms.canExact(getContext()) ? "authorized" : "denied");
        call.resolve(r);
    }

    @PluginMethod
    public void cancelAll(PluginCall call) {
        Alarms.cancelAll(getContext());
        call.resolve();
    }

    @PluginMethod
    public void test(PluginCall call) {
        Context c = getContext();
        boolean alarm = Boolean.TRUE.equals(call.getBoolean("alarm", false));
        double secs = call.getDouble("seconds", 10.0);
        try {
            JSONObject it = new JSONObject();
            it.put("id", "test-" + System.currentTimeMillis());
            it.put("at", System.currentTimeMillis() + (long) (secs * 1000));
            it.put("title", call.getString("title", "تجربة المنبّه"));
            it.put("body", call.getString("body", ""));
            it.put("sound", call.getString("sound", "chime.caf"));
            it.put("alarm", alarm);
            android.app.AlarmManager am = c.getSystemService(android.app.AlarmManager.class);
            if (Alarms.canExact(c)) am.setExactAndAllowWhileIdle(android.app.AlarmManager.RTC_WAKEUP, it.getLong("at"), Alarms.fireIntent(c, it));
            else am.setAndAllowWhileIdle(android.app.AlarmManager.RTC_WAKEUP, it.getLong("at"), Alarms.fireIntent(c, it));
            JSObject r = new JSObject();
            r.put("kind", alarm ? "alarm" : "notification");
            call.resolve(r);
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    /* ----- riding du'a in the car ----- */
    private boolean btGranted() {
        return Build.VERSION.SDK_INT < 31 || getPermissionState("bluetooth") == PermissionState.GRANTED;
    }

    @PluginMethod
    public void carPermission(PluginCall call) {
        if (btGranted()) { carDevices(call); return; }
        requestPermissionForAlias("bluetooth", call, "carPermCallback");
    }

    @PermissionCallback
    private void carPermCallback(PluginCall call) { carDevices(call); }

    @PluginMethod
    public void carDevices(PluginCall call) {
        JSObject r = new JSObject();
        JSArray list = new JSArray();
        if (!btGranted()) { r.put("permission", "denied"); r.put("devices", list); call.resolve(r); return; }
        try {
            android.bluetooth.BluetoothManager bm = getContext().getSystemService(android.bluetooth.BluetoothManager.class);
            android.bluetooth.BluetoothAdapter a = bm == null ? null : bm.getAdapter();
            if (a != null) for (android.bluetooth.BluetoothDevice d : a.getBondedDevices()) {
                JSObject o = new JSObject();
                o.put("name", d.getName());
                o.put("address", d.getAddress());
                list.put(o);
            }
        } catch (SecurityException e) { r.put("permission", "denied"); r.put("devices", list); call.resolve(r); return; }
        r.put("permission", "granted");
        r.put("devices", list);
        call.resolve(r);
    }

    @PluginMethod
    public void carConfig(PluginCall call) {
        android.content.SharedPreferences.Editor e = getContext().getSharedPreferences(CarReceiver.PREFS, Context.MODE_PRIVATE).edit();
        e.putBoolean("on", Boolean.TRUE.equals(call.getBoolean("on", false)));
        e.putString("addr", call.getString("addr", ""));
        e.putString("name", call.getString("name", ""));
        JSArray parts = call.getArray("parts", new JSArray());
        e.putString("parts", parts.toString());
        e.apply();
        call.resolve();
    }

    @PluginMethod
    public void carSpeak(PluginCall call) {
        Context c = getContext();
        java.util.ArrayList<String> parts = new java.util.ArrayList<>();
        try { JSArray a = call.getArray("parts", new JSArray()); for (int k = 0; k < a.length(); k++) parts.add(a.getString(k)); } catch (Exception ignored) {}
        Intent s = new Intent(c, CarDuaService.class);
        if (!parts.isEmpty()) s.putStringArrayListExtra("parts", parts);
        if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(s); else c.startService(s);
        call.resolve();
    }

    /* ----- text-to-speech for listening to the adhkar (the WebView has no speechSynthesis) ----- */
    private android.speech.tts.TextToSpeech tts;
    private boolean ttsReady = false;
    private final java.util.Map<String, PluginCall> ttsCalls = new java.util.HashMap<>();
    private final java.util.List<Runnable> ttsWaiting = new java.util.ArrayList<>();

    private void withTts(Runnable r) {
        if (ttsReady) { r.run(); return; }
        ttsWaiting.add(r);
        if (tts != null) return;
        tts = new android.speech.tts.TextToSpeech(getContext(), status -> {
            ttsReady = status == android.speech.tts.TextToSpeech.SUCCESS;
            if (ttsReady) {
                tts.setLanguage(new java.util.Locale("ar"));
                tts.setOnUtteranceProgressListener(new android.speech.tts.UtteranceProgressListener() {
                    @Override public void onStart(String id) {}
                    @Override public void onDone(String id) { finish(id, null); }
                    @Override public void onError(String id) { finish(id, "error"); }
                    @Override public void onStop(String id, boolean interrupted) { finish(id, null); }
                });
            }
            java.util.List<Runnable> w = new java.util.ArrayList<>(ttsWaiting); ttsWaiting.clear();
            for (Runnable x : w) x.run();
        });
    }

    private void finish(String id, String err) {
        PluginCall c; synchronized (ttsCalls) { c = ttsCalls.remove(id); }
        if (c == null) return;
        if (err == null) c.resolve(); else c.reject(err);
    }

    @PluginMethod
    public void ttsVoices(PluginCall call) {
        withTts(() -> {
            JSArray list = new JSArray();
            if (ttsReady && tts.getVoices() != null) {
                java.util.List<android.speech.tts.Voice> vs = new java.util.ArrayList<>(tts.getVoices());
                vs.sort((a, b) -> a.getName().compareTo(b.getName()));
                int n = 0;
                for (android.speech.tts.Voice v : vs) {
                    if (!"ar".equals(v.getLocale().getLanguage())) continue;
                    if (v.isNetworkConnectionRequired()) continue;
                    java.util.Set<String> f = v.getFeatures();
                    if (f != null && f.contains(android.speech.tts.TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                    n++;
                    JSObject o = new JSObject();
                    o.put("name", v.getName());
                    o.put("label", "صوت " + n + (v.getLocale().getCountry().isEmpty() ? "" : " (" + v.getLocale().getDisplayCountry(new java.util.Locale("ar")) + ")"));
                    o.put("lang", v.getLocale().toLanguageTag());
                    list.put(o);
                }
            }
            JSObject r = new JSObject();
            r.put("voices", list);
            call.resolve(r);
        });
    }

    @PluginMethod
    public void ttsSpeak(PluginCall call) {
        String text = call.getString("text", "");
        String voice = call.getString("voice", "");
        float rate = call.getFloat("rate", 0.85f);
        withTts(() -> {
            if (!ttsReady) { call.reject("no tts"); return; }
            int lr = tts.isLanguageAvailable(new java.util.Locale("ar"));
            if (lr < android.speech.tts.TextToSpeech.LANG_AVAILABLE) { call.reject("no arabic"); return; }
            if (voice != null && !voice.isEmpty() && tts.getVoices() != null)
                for (android.speech.tts.Voice v : tts.getVoices()) if (v.getName().equals(voice)) { tts.setVoice(v); break; }
            tts.setSpeechRate(rate);
            String id = "u" + System.nanoTime();
            synchronized (ttsCalls) { ttsCalls.put(id, call); }
            tts.speak(text, android.speech.tts.TextToSpeech.QUEUE_ADD, new android.os.Bundle(), id);
        });
    }

    @PluginMethod
    public void ttsStop(PluginCall call) {
        if (tts != null) tts.stop();
        java.util.List<PluginCall> cs; synchronized (ttsCalls) { cs = new java.util.ArrayList<>(ttsCalls.values()); ttsCalls.clear(); }
        for (PluginCall c : cs) c.resolve();
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        if (tts != null) { tts.shutdown(); tts = null; ttsReady = false; }
        super.handleOnDestroy();
    }
}
