package com.belhadia.rafiq;

import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    static final String EXTRA_TAB = "rafiq_tab";

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(RafiqAlarmsPlugin.class);
        registerPlugin(RafiqWidgetsPlugin.class);
        super.onCreate(savedInstanceState);
        takeTab(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        takeTab(intent);
    }

    /** A widget tap names the page to open; the web app asks for it with RafiqWidgets.target(). */
    private void takeTab(Intent i) {
        if (i == null) return;
        String t = i.getStringExtra(EXTRA_TAB);
        if (t != null && t.matches("[a-z]{1,12}(:[a-z]{1,3})?")) RafiqWidgetsPlugin.pendingTab = t;
    }
}
