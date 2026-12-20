package com.belhadia.rafiq;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * window.Capacitor.Plugins.RafiqWidgets
 * sync({json}) keeps the app's data for the home-screen widgets and redraws them;
 * target() returns (once) the page a widget tap asked for, e.g. "prayer" or "adhkar:m".
 */
@CapacitorPlugin(name = "RafiqWidgets")
public class RafiqWidgetsPlugin extends Plugin {
    static volatile String pendingTab = null;

    @PluginMethod
    public void sync(PluginCall call) {
        String json = call.getString("json");
        if (json != null && json.length() < 2_000_000) {
            Widgets.prefs(getContext()).edit().putString(Widgets.KEY, json).apply();
            Widgets.updateAll(getContext());
        }
        call.resolve();
    }

    @PluginMethod
    public void target(PluginCall call) {
        JSObject r = new JSObject();
        String t = pendingTab;
        pendingTab = null;
        if (t != null) r.put("tab", t);
        call.resolve(r);
    }
}
