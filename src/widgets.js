/* Home-screen widgets (phone app only, added by app/scripts/make-www.mjs after watch.js).
   The app hands the same data it sends to the Apple Watch (prayer times, iqama, today's wird,
   morning/evening adhkar) plus a list of short adhkar to the native widgets:
   - iPhone: RafiqWatch.sync() also stores it in the app group for the WidgetKit extension;
   - Android: RafiqWidgets.sync() stores it for the AppWidget providers.
   A tap on a widget opens the app on the matching page (target() returns it once). */
const WG_PLAT = () => window.NATIVE_APP && window.Capacitor && window.Capacitor.getPlatform ? window.Capacitor.getPlatform() : "";
const WG = () => { const P = window.Capacitor && window.Capacitor.Plugins; if (!P) return null;
  return WG_PLAT()==="android" ? P.RafiqWidgets : WG_PLAT()==="ios" ? P.RafiqWatch : null; };
// short source line: «رواه البخاري (6405)» out of the longer explanation
function wgSrc(s){ s = String(s||"").replace(/<[^>]*>/g,""); const m = s.match(/(رواه|أخرجه|متفق عليه)[^«»]*$/); return wAr((m ? m[0] : s).trim()).slice(0, 80); }
// short general adhkar (tasbih and praise sections) for the hours outside morning/evening
function wgGeneral(){
  const out = [];
  try {
    for (const k of ["a","d"]) for (const x of ((typeof ATHKAR_X!=="undefined" && ATHKAR_X[k] && ATHKAR_X[k].items) || [])){
      const t = String(x.t||"").replace(/<[^>]*>/g,"").trim();
      if (t && !x.g && t.length <= 220) out.push({t, c:x.c||1, s:wgSrc(x.s), n:x.n||""});
    }
  } catch(e){}
  return out;
}
// the watch payload gets the general list too (older watch apps ignore it)
{ const _wpWg = watchPayload;
  watchPayload = function(){ const p = _wpWg(); p.dh = wgGeneral(); return p; }; }

let wgSig = "", wgAt = 0;
async function wgSync(force){
  if (WG_PLAT()!=="android") return;            // iPhone: watchSync() already sends it
  const P = WG(); if (!P || !P.sync) return;
  let json; try { json = JSON.stringify(watchPayload()); } catch(e){ return; }
  const sig = json.replace(/"gen":\d+,/, "");
  if (!force && sig===wgSig && Date.now()-wgAt < 6*3600e3) return;
  wgSig = sig; wgAt = Date.now();
  try { await P.sync({json}); } catch(e){}
}
// open the page a widget asked for: prayer | today | adhkar:m | adhkar:e | adhkar:t …
async function wgTarget(){
  const P = WG(); if (!P || !P.target) return;
  let r; try { r = await P.target(); } catch(e){ return; }
  const to = r && r.tab ? String(r.tab) : ""; if (!to) return;
  const [t, sub] = to.split(":");
  if (!NAV_ALL.some(x=>x[0]===t) && t!=="hifz") return;
  if (t==="adhkar" && sub && /^[a-z]{1,3}$/.test(sub)) adkTab = sub;
  setTab(t);
}
if (WG()){
  setTimeout(()=>wgSync(true), 3500);
  setInterval(()=>wgSync(false), 60000);
  setTimeout(wgTarget, 400);
  document.addEventListener("visibilitychange", ()=>{ if (!document.hidden){ wgSync(false); wgTarget(); setTimeout(wgTarget, 700); } });
}
