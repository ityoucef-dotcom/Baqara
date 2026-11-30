package com.belhadia.rafiq;

import android.app.Notification;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.os.Build;
import android.os.Bundle;
import android.os.IBinder;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import androidx.core.app.NotificationCompat;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.json.JSONArray;

/** Reads the riding (and travel) du'a with the phone's text-to-speech, on the media stream so it plays through the car. */
public class CarDuaService extends Service {
    static final String ACTION_STOP = "com.belhadia.rafiq.STOP_CAR_DUA";
    private TextToSpeech tts;
    private final List<String> parts = new ArrayList<>();

    static List<String> stored(android.content.Context c, Intent i) {
        List<String> out = new ArrayList<>();
        if (i != null && i.getStringArrayListExtra("parts") != null) { out.addAll(i.getStringArrayListExtra("parts")); return out; }
        SharedPreferences p = c.getSharedPreferences(CarReceiver.PREFS, MODE_PRIVATE);
        try { JSONArray a = new JSONArray(p.getString("parts", "[]")); for (int k = 0; k < a.length(); k++) out.add(a.getString(k)); } catch (Exception ignored) {}
        return out;
    }

    @Override
    public int onStartCommand(Intent i, int flags, int startId) {
        if (i != null && ACTION_STOP.equals(i.getAction())) { stopSelf(); return START_NOT_STICKY; }
        parts.clear(); parts.addAll(stored(this, i));
        String body = parts.isEmpty() ? "" : parts.get(0);
        Intent stop = new Intent(this, CarDuaService.class).setAction(ACTION_STOP);
        PendingIntent stopPi = PendingIntent.getService(this, 4, stop, PendingIntent.FLAG_IMMUTABLE);
        PendingIntent open = PendingIntent.getActivity(this, 5, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        Notification n = new NotificationCompat.Builder(this, Alarms.playingChannel(this))
                .setSmallIcon(R.drawable.ic_stat_rafiq)
                .setContentTitle("دعاء الركوب")
                .setContentText(body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(String.join("\n\n", parts)))
                .setContentIntent(open)
                .setDeleteIntent(stopPi)
                .addAction(0, "إيقاف", stopPi)
                .setOngoing(true)
                .build();
        if (Build.VERSION.SDK_INT >= 29) startForeground(43, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        else startForeground(43, n);
        if (parts.isEmpty()) { stopSelf(); return START_NOT_STICKY; }
        shutdown();
        tts = new TextToSpeech(this, status -> {
            if (status != TextToSpeech.SUCCESS || tts == null) { stopSelf(); return; }
            int r = tts.setLanguage(new Locale("ar"));
            if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) { stopSelf(); return; }
            tts.setSpeechRate(0.85f);
            tts.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) {}
                @Override public void onDone(String id) { if (("p" + (parts.size() - 1)).equals(id)) stopSelf(); }
                @Override public void onError(String id) { stopSelf(); }
            });
            for (int k = 0; k < parts.size(); k++) {
                tts.speak(parts.get(k), k == 0 ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD, new Bundle(), "p" + k);
                if (k < parts.size() - 1) tts.playSilentUtterance(900, TextToSpeech.QUEUE_ADD, "s" + k);
            }
        });
        return START_NOT_STICKY;
    }

    private void shutdown() {
        if (tts != null) { try { tts.stop(); tts.shutdown(); } catch (Exception ignored) {} tts = null; }
    }

    @Override
    public void onDestroy() { shutdown(); super.onDestroy(); }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}
