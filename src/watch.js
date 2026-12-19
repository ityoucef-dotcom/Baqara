/* Apple Watch: the iPhone app sends prayer times (30 days), iqama minutes, today's wird and the
   morning/evening adhkar to the watch app (native plugin RafiqWatch, WatchConnectivity). */
const WATCH = () => window.NATIVE_APP && window.Capacitor && window.Capacitor.getPlatform && window.Capacitor.getPlatform()==="ios" && window.Capacitor.Plugins && window.Capacitor.Plugins.RafiqWatch;
const wAr = s => String(s||"").replace(/[0-9]/g, d=>"٠١٢٣٤٥٦٧٨٩"[d]);   // Arabic-Indic digits, as in the app
// plain text of one verse (from the Quran data or the adhkar extras), without tajweed colours
function wVerseText(x){ return x && x.w ? x.w.map(w=>isMark(w) ? w : segs(w).map(s=>s[0]).join("")).join(" ") : ""; }
function wAdhkar(list){
  return (list||[]).map(x=>{
    if (x.q){
      const t = x.q.map(r=>{ const [s,a] = r.replace("*","").split(":").map(Number); return wVerseText(EXTRA[r] || (QALL.surahs[s] && QALL.surahs[s].verses[a-1])); }).join(" ");
      return {t:(x.pre ? x.pre+" " : "")+t, c:x.c||1, s:wAr(x.s), n:x.n||""};
    }
    return {t:String(x.t||"").replace(/<[^>]*>/g,""), c:x.c||1, s:wAr(x.s), n:x.n||""};
  }).filter(x=>x.t);
}
function wWird(){
  try {
    if (!PLAN.length) return null;
    const d = currentDay(), p = PLAN[d-1]; if (!p) return null;
    const vs = p.type==="new" ? p.verses.slice(0, 40).map(n=>[String(n), wVerseText(V[n-1])]) : [];
    return {sur:SURAH_NAMES[SUR] || "", day:d, of:PLAN.length, title:wAr(p.type==="new" ? "حفظ جديد: "+pageLabel(p) : reviewTitle(p)), label:wAr(portionLabel(p)), done:!!(S.done && S.done[d]), vs};
  } catch(e){ return null; }
}
function watchPayload(){
  const now = new Date(), pr = [];
  for (let i=0;i<30;i++){
    const d = shiftDay(now,i); d.setHours(12,0,0,0);
    const t = dayTimes(d);
    pr.push(["fajr","sunrise","dhuhr","asr","maghrib","isha"].map(k=>t[k] && !isNaN(t[k]) ? Math.round(t[k].getTime()/1000) : 0));
  }
  const iq = typeof IQ==="function" ? Object.assign({}, IQ()) : {};
  return {v:1, city:cityNow().name || "", gen:Math.round(Date.now()/1000), pr, iq, wird:wWird(), adk:{m:wAdhkar(ADHKAR.m), e:wAdhkar(ADHKAR.e)}};
}
let watchSig = "", watchAt = 0;
async function watchSync(force){
  const P = WATCH(); if (!P) return;
  let json; try { json = JSON.stringify(watchPayload()); } catch(e){ return; }
  // same content: resend at most every 6 hours (the watch keeps its copy)
  const sig = json.replace(/"gen":\d+,/, "");
  if (!force && sig===watchSig && Date.now()-watchAt < 6*3600e3) return;
  watchSig = sig; watchAt = Date.now();
  try { await P.sync({json}); } catch(e){}
}
if (WATCH()){
  setTimeout(()=>watchSync(true), 3000);
  setInterval(()=>watchSync(false), 60000);
  document.addEventListener("visibilitychange", ()=>{ if (!document.hidden) watchSync(false); });
}
