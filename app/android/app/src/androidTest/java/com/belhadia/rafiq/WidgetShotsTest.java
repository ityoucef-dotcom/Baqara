package com.belhadia.rafiq;

import static org.junit.Assert.*;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.util.Base64;
import android.util.Log;
import android.util.TypedValue;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.RemoteViews;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.Scanner;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;

/** Draws every widget with sample data into PNG files (pulled by CI) and checks the tasbih counting. */
@RunWith(AndroidJUnit4.class)
public class WidgetShotsTest {

    private static int dp(Context c, float v) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, c.getResources().getDisplayMetrics());
    }

    private static void shot(Context c, RemoteViews rv, int wDp, int hDp, String name) throws Exception {
        FrameLayout host = new FrameLayout(c);
        View v = rv.apply(c, host);
        int w = dp(c, wDp), h = dp(c, hDp), pad = dp(c, 8);
        v.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(h, View.MeasureSpec.EXACTLY));
        v.layout(0, 0, w, h);
        Bitmap b = Bitmap.createBitmap(w + 2 * pad, h + 2 * pad, Bitmap.Config.ARGB_8888);
        Canvas k = new Canvas(b);
        k.drawColor(Color.rgb(205, 210, 215));
        k.translate(pad, pad);
        v.draw(k);
        // the app is uninstalled after the test run, so the picture goes into the log (read back by CI)
        ByteArrayOutputStream png = new ByteArrayOutputStream();
        b.compress(Bitmap.CompressFormat.PNG, 100, png);
        String s = Base64.encodeToString(png.toByteArray(), Base64.NO_WRAP);
        for (int i = 0; i < s.length(); i += 3000) Log.i("WSHOT", name + " " + s.substring(i, Math.min(s.length(), i + 3000)));
    }

    @Test
    public void drawWidgets() throws Exception {
        Context c = InstrumentationRegistry.getInstrumentation().getTargetContext();
        InputStream in = InstrumentationRegistry.getInstrumentation().getContext().getAssets().open("widget-sample.json");
        String json = new Scanner(in, "UTF-8").useDelimiter("\\A").next();
        assertNotNull(new JSONObject(json));

        // empty state first (before the app has sent anything)
        Widgets.prefs(c).edit().clear().commit();
        shot(c, Widgets.nextPrayer(c), 250, 120, "a0-next-empty");

        Widgets.prefs(c).edit().putString(Widgets.KEY, json).commit();
        assertEquals(180, Widgets.times(Widgets.payload(c)).size());

        shot(c, Widgets.nextPrayer(c), 250, 120, "a1-next");
        shot(c, Widgets.prayerTimes(c), 360, 120, "a2-times");
        shot(c, Widgets.dhikr(c), 300, 180, "a3-dhikr");
        shot(c, Widgets.wird(c), 300, 180, "a4-wird");

        for (int i = 0; i < 45; i++) Widgets.tasbihTap(c);
        assertEquals(1, Widgets.prefs(c).getInt("tsStep", -1));
        assertEquals(12, Widgets.prefs(c).getInt("tsN", -1));
        assertEquals(45, Widgets.prefs(c).getInt("tsTotal", -1));
        shot(c, Widgets.tasbih(c), 170, 170, "a5-tasbih");

        for (int i = 0; i < 55; i++) Widgets.tasbihTap(c);
        assertEquals(100, Widgets.prefs(c).getInt("tsTotal", -1));
        assertEquals(3, Widgets.prefs(c).getInt("tsStep", -1));
        Widgets.tasbihTap(c);                                     // a new round after the hundred
        assertEquals(1, Widgets.prefs(c).getInt("tsTotal", -1));
        Widgets.tasbihReset(c);
        assertEquals(0, Widgets.prefs(c).getInt("tsTotal", -1));
    }
}
