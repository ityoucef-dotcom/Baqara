/* Extras: smart plan hint, share progress, hands-free «استمع وردّد» */

/* ---------- 3. smart plan: suggest, never change on its own ---------- */
function recentMarks(days=7){
  const d = new Date(); d.setDate(d.getDate()-days); const from = ymd(d);
  return Object.values(S.weakW||{}).filter(v=>v && v.at && v.at >= from).length;
}
function smartHint(){
  if (!S.start) return null;
  const dis = S.smartDis || ""; if (dis && dis >= todayStr()) return null;
  const n = recentMarks(), T = totals(), day = currentDay(), left = PLAN.slice(day).some(p=>p.type==="new");
  if (n >= 8) return {k:"slow", n, title:"خذ يوم تثبيت", body:`علّمت ${AR(n)} ${n<11?"كلمات":"كلمة"} أخطأت فيها هذا الأسبوع. راجعها اليوم قبل الجديد، أو خفّف مقدار الحفظ اليومي.`, go:"راجع أخطائي", alt:"خفّف الخطة"};
  if (n === 0 && T.streak >= 7 && left) return {k:"fast", n, title:"حفظك ثابت، ما شاء الله", body:`${AR(T.streak)} يوماً بلا انقطاع وبلا أخطاء معلَّمة هذا الأسبوع. إن شئت زِد مقدار الحفظ اليومي.`, go:"زِد مقدار الحفظ", alt:""};
  return null;
}
function smartHTML(){ const h = smartHint(); if (!h) return "";
  return `<div class="ex-smart ${h.k}" id="exSmart"><div class="ex-sh">${ic(h.k==="slow"?"target":"star")}<b>${h.title}</b><button class="ex-dis" id="exDis" aria-label="إخفاء">${ic("x")}</button></div>
    <p>${h.body}</p><div class="ex-sb"><button class="ex-b pri" id="exGo">${h.go}</button>${h.alt?`<button class="ex-b" id="exAlt">${h.alt}</button>`:""}</div></div>`; }
function bindSmart(){
  const h = smartHint(); if (!h) return;
  const dis = $("#exDis"); if (dis) dis.onclick = ()=>{ buzz(); const d = new Date(); d.setDate(d.getDate()+3); S.smartDis = ymd(d); save(); $("#exSmart").remove(); };
  const go = $("#exGo"); if (go) go.onclick = ()=>{ buzz(); if (h.k==="slow") openSession("review"); else { setTab("surahs"); toast("اختر مقداراً أكبر من «كم تحفظ كل يوم؟»"); } };
  const alt = $("#exAlt"); if (alt) alt.onclick = ()=>{ buzz(); setTab("surahs"); toast("اختر مقداراً أصغر من «كم تحفظ كل يوم؟»"); };
}

/* ---------- 4. share progress with a friend ---------- */
const SHARE_URL = "https://ityoucef-dotcom.github.io/Baqara/";
function shareText(){
  const T = totals(), P = typeof progressData==="function" ? progressData() : {total:T.verses};
  const parts = [];
  if (S.start) parts.push(`اليوم ${AR(currentDay())} من خطة سورة ${DATA.name}`);
  if (T.streak) parts.push(`${AR(T.streak)} ${T.streak===1?"يوم":T.streak<11?"أيام":"يوماً"} بلا انقطاع`);
  parts.push(`${AR(P.total)} ${P.total>2&&P.total<11?"آيات":"آية"} محفوظة`);
  return `أحفظ القرآن مع «رفيق الحفظ»: ${parts.join("، ")}. ادعُ لي بالثبات، وتعال نتسابق في الخير:`;
}
async function shareProgress(){
  buzz(); const text = shareText();
  try { if (navigator.share){ await navigator.share({title:"رفيق الحفظ", text, url:SHARE_URL}); return; } } catch(e){ if (e && e.name==="AbortError") return; }
  try { await navigator.clipboard.writeText(text+" "+SHARE_URL); toast("نُسخ النص، الصقه لصاحبك"); }
  catch(e){ toast(text+" "+SHARE_URL); }
}
const shareChip = id => `<button class="ex-chip" id="${id}">${ic("share")}شارك تقدّمك مع رفيق</button>`;

/* ---------- 5. hands-free «استمع وردّد» ---------- */
const LR = {q:[], i:0, phase:"idle", au:new Audio(), t:0, lock:null, gap:0};
function lrQueue(){
  const p = fcPlan(); const out = [];
  if (p){
    if (p.type==="new") for (const a of p.verses) for (let k=0; k<3; k++) out.push({a, kind:"new", k});
    for (const r of reviewsFor(p)) for (const a of NEWS[r.n].verses) out.push({a, kind:"rev"});
  }
  if (!out.length){ const m = typeof memVerses==="function" ? memVerses(SUR) : []; for (const a of (m.length?m:V.slice(0,7).map((_,i)=>i+1))) out.push({a, kind:"rev"}); }
  return out;
}
function openListen(){
  if ($("#lrS")) return;
  try { if (PL.el && !PL.el.paused) PL.el.pause(); } catch(e){}
  LR.q = lrQueue(); LR.i = Math.min(S.lrAt && S.lrAt.d===todayStr() ? S.lrAt.i : 0, LR.q.length-1); LR.phase = "idle";
  const o = document.createElement("div"); o.id = "lrS"; o.className = "fs lr"; o.setAttribute("role","dialog"); o.setAttribute("aria-label","استمع وردّد");
  document.body.appendChild(o); document.body.classList.add("fs-open");
  lrRender(); lrPlay();
  document.addEventListener("keydown", lrKeys);
}
function lrClose(){ clearTimeout(LR.t); LR.au.pause(); LR.phase = "idle"; lrUnlock();
  const o = $("#lrS"); if (o) o.remove(); if (!$("#fcS")) document.body.classList.remove("fs-open");
  document.removeEventListener("keydown", lrKeys);
  try { navigator.mediaSession.playbackState = "none"; } catch(e){} }
function lrKeys(e){ if (e.key==="Escape") lrClose(); else if (e.key===" " && e.target===document.body){ e.preventDefault(); lrToggle(); } }
async function lrLockOn(){ try { if (navigator.wakeLock && !LR.lock) LR.lock = await navigator.wakeLock.request("screen"); } catch(e){} }
function lrUnlock(){ try { if (LR.lock) LR.lock.release(); } catch(e){} LR.lock = null; }
function lrMeta(it){
  try {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({title:`سورة ${DATA.name} · الآية ${AR(it.a)}`, artist:reciter().n, album:"استمع وردّد"});
    navigator.mediaSession.setActionHandler("play", ()=>lrToggle());
    navigator.mediaSession.setActionHandler("pause", ()=>lrToggle());
    navigator.mediaSession.setActionHandler("nexttrack", ()=>lrStep(1));
    navigator.mediaSession.setActionHandler("previoustrack", ()=>lrStep(-1));
  } catch(e){}
}
function lrPlay(){
  clearTimeout(LR.t); const it = LR.q[LR.i]; if (!it){ lrDone(); return; }
  LR.phase = "listen"; LR.au.src = audioURL(it.a); LR.au.playbackRate = S.prefs.rate || 1;
  const pr = LR.au.play(); if (pr && pr.catch) pr.catch(()=>{ LR.phase = "paused"; lrRender(); });
  lrMeta(it); lrLockOn(); S.lrAt = {d:todayStr(), i:LR.i}; save(); lrRender();
  try { navigator.mediaSession.playbackState = "playing"; } catch(e){}
}
LR.au.addEventListener("ended", ()=>{
  if (LR.phase!=="listen") return;
  logAdd("listen", 1);
  const dur = (LR.au.duration && isFinite(LR.au.duration) ? LR.au.duration : 6) / (S.prefs.rate || 1);
  LR.gap = Math.min(40, Math.max(2.5, dur*1.1)); LR.phase = "say"; lrRender();
  LR.t = setTimeout(()=>{ if (LR.phase==="say") lrStep(1); }, LR.gap*1000);
});
function lrStep(d){ clearTimeout(LR.t); LR.au.pause(); LR.i = Math.max(0, LR.i+d); if (LR.i >= LR.q.length){ lrDone(); return; } lrPlay(); }
function lrToggle(){ buzz();
  if (LR.phase==="listen"){ LR.au.pause(); LR.phase = "paused"; }
  else if (LR.phase==="say"){ clearTimeout(LR.t); LR.phase = "paused"; }
  else if (LR.phase==="done"){ LR.i = 0; lrPlay(); return; }
  else { lrPlay(); return; }
  try { navigator.mediaSession.playbackState = "paused"; } catch(e){}
  lrRender(); }
function lrDone(){ LR.phase = "done"; LR.i = LR.q.length; S.lrAt = null; save(); lrUnlock(); lrRender(); if (typeof chime==="function") chime(); }
function lrRender(){
  const o = $("#lrS"); if (!o) return;
  const it = LR.q[Math.min(LR.i, LR.q.length-1)], n = LR.q.length, done = LR.phase==="done";
  const lab = done ? "انتهى الورد المسموع، تقبّل الله" : LR.phase==="say" ? "دورك: ردّدها الآن" : LR.phase==="paused" ? "متوقف" : it.kind==="new" ? `استمع · المرة ${AR(it.k+1)} من ${AR(3)}` : "استمع · مراجعة";
  o.innerHTML = `<div class="fs-h"><button class="fs-x" id="lrX" aria-label="إغلاق">${ic("x")}</button>
      <div class="fs-tt"><b>استمع وردّد</b><small>للسيارة والمشي · لا تحتاج النظر للشاشة</small></div></div>
    <div class="lr-b">
      <div class="lr-ph ${LR.phase}">${lab}</div>
      ${done ? "" : `<div class="qtext lr-q" style="--qsize:${Math.max(S.prefs.size,1.6)}rem">${typeof fsVerseHTML==="function" ? fsVerseHTML(it.a) : esc(V[it.a-1].t||"")}</div>
      <div class="lr-meta">سورة ${DATA.name} · الآية ${AR(it.a)} · ${AR(LR.i+1)} من ${AR(n)}</div>`}
      <div class="lr-bar"><i style="width:${Math.round(Math.min(LR.i,n)/Math.max(1,n)*100)}%"></i></div>
    </div>
    <div class="lr-ctl">
      <button class="lr-s" id="lrPrev" aria-label="السابقة">${ic("prev")}</button>
      <button class="lr-p" id="lrPlay" aria-label="${LR.phase==="listen"||LR.phase==="say"?"إيقاف":"تشغيل"}">${LR.phase==="listen"||LR.phase==="say" ? ic("pause") : done ? ic("repeat") : ic("play")}</button>
      <button class="lr-s" id="lrNext" aria-label="التالية">${ic("next")}</button>
    </div>`;
  $("#lrX").onclick = lrClose; $("#lrPlay").onclick = lrToggle;
  $("#lrPrev").onclick = ()=>{ buzz(); lrStep(-1); }; $("#lrNext").onclick = ()=>{ buzz(); lrStep(1); };
}
document.addEventListener("visibilitychange", ()=>{ if (document.visibilityState==="visible" && $("#lrS") && LR.phase!=="done" && LR.phase!=="paused") lrLockOn(); });

/* ---------- home + progress hooks ---------- */
const _rhEx = renderHifz;
renderHifz = function(){
  _rhEx();
  const go = $("#view .fc-go"); if (!go) return;
  go.insertAdjacentHTML("afterend", `<div class="ex-row"><button class="ex-chip" id="exListen">${ic("headphones")}استمع وردّد</button>${shareChip("exShare")}</div>`);
  $("#exListen").onclick = ()=>{ buzz(); openListen(); };
  $("#exShare").onclick = shareProgress;
  const s = smartHTML(); if (s){ const t = $("#view .fc-three"); (t||go).insertAdjacentHTML("afterend", s); bindSmart(); }
};
const _rsvEx = renderStatsView;
renderStatsView = function(){
  _rsvEx.apply(this, arguments);
  const pg = $("#view .pg"); if (!pg || $("#pgShare")) return;
  pg.insertAdjacentHTML("beforeend", `<div class="ex-row">${shareChip("pgShare")}</div>`);
  $("#pgShare").onclick = shareProgress;
};
