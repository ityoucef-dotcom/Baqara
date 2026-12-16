/* ----- التصميم المدمج (المرحلة ٤): «تقدّمي» — السور والأجزاء ومواضع الأخطاء، وتذكير الحفظ بعد الفجر ----- */
const plAr = (n, one, two, few, many) => n===1 ? one : n===2 ? two : `${AR(n)} ${n>2&&n<11?few:many}`;
function memVerses(n){
  const x = S.sur[n]; if (!x || !x.done || !QALL.surahs[n]) return [];
  if (n === SUR) syncSur();
  const keep = [SUR, DATA, V]; SUR = n; DATA = QALL.surahs[n]; V = DATA.verses;
  const out = [];
  try { for (const p of buildPlan(x.pace, true)) if (p.type==="new" && x.done[p.day]) out.push(...p.verses); }
  finally { [SUR, DATA, V] = keep; }
  return out;
}
let JUZT = null;
function juzTotals(){ if (JUZT) return JUZT; JUZT = Array(31).fill(0); for (let s=1; s<=114; s++) for (const v of QALL.surahs[s].verses) JUZT[v.j]++; return JUZT; }
function progressData(){
  const sur = [], juz = Array(31).fill(0); let total = 0, full = 0;
  for (const ns of Object.keys(S.sur||{})){
    const n = +ns; if (!QALL.surahs[n]) continue;
    const m = memVerses(n), started = S.sur[n].start || m.length; if (!started && n !== SUR) continue;
    const len = QALL.surahs[n].verses.length; total += m.length; if (m.length === len) full++;
    for (const a of m) juz[QALL.surahs[n].verses[a-1].j]++;
    sur.push({n, name: QALL.surahs[n].name, done: m.length, len, pct: Math.round(m.length/len*100), closed: !!S.sur[n].closed});
  }
  sur.sort((a,b)=>b.pct-a.pct || a.n-b.n);
  return {sur, juz, total, full};
}
function progressHTML(){
  const D = progressData(), T = totals(), JT = juzTotals();
  const mw = Object.keys(WW()).map(k=>k.split(":").map(Number)).filter(([s,a,wi])=>QALL.surahs[s] && QALL.surahs[s].verses[a-1] && QALL.surahs[s].verses[a-1].w[wi] != null);
  const wv = Object.keys(W()).length;
  const cell = j => { const p = JT[j] ? D.juz[j]/JT[j] : 0, pc = Math.round(p*100); const lv = pc>=100?4:pc>=60?3:pc>=25?2:pc>0?1:0;
    return `<button class="pg-j l${lv}" data-juz="${j}" aria-label="الجزء ${AR(j)}: ${AR(pc)}٪"><b>${AR(j)}</b>${pc?`<small>${AR(pc)}٪</small>`:""}</button>`; };
  return `<section class="pg">
    <div class="pg-k">
      <div class="pg-s hot">${ic("flame")}<b>${AR(T.streak)}</b><span>${T.streak===1?"يوم":T.streak<11?"أيام":"يوماً"} بلا انقطاع</span></div>
      <div class="pg-s"><b>${AR(D.total)}</b><span>آية محفوظة</span></div>
      <div class="pg-s"><b>${AR(D.full)}</b><span>${D.full>2&&D.full<11?"سور مكتملة":"سورة مكتملة"}</span></div>
    </div>
    <h2 class="pg-h">السور</h2>
    <div class="pg-sur">${D.sur.map(s=>`<button class="pg-r" data-plgo2="${s.n}"><span class="pg-n">${s.name}${s.closed?` <small>مغلقة</small>`:""}</span>
      <span class="pg-bar"><i style="width:${s.pct}%"></i></span><span class="pg-p">${AR(s.pct)}٪</span></button>`).join("") || `<p class="small muted">ابدأ خطة لتظهر سورك هنا.</p>`}</div>
    <h2 class="pg-h">الأجزاء</h2>
    <div class="pg-juz">${Array.from({length:30},(_,i)=>cell(i+1)).join("")}</div>
    <h2 class="pg-h">مواضع أخطائي</h2>
    ${mw.length || wv ? `<p class="small muted">${plAr(mw.length,"كلمة واحدة","كلمتان","كلمات","كلمة")} في ${plAr(wv,"آية واحدة","آيتين","آيات","آية")}. تعود في المراجعة حتى تثبت ثلاث مرات.</p>
      <div class="pg-mw">${mw.slice(0,30).map(([s,a,wi])=>`<span class="fs-mwc">${fsPlain(QALL.surahs[s].verses[a-1].w[wi])}<small>${QALL.surahs[s].name} ${AR(a)}</small></span>`).join("")}</div>
      <button class="btn primary" id="pgRev">${ic("repeat")}راجعها الآن</button>` : `<p class="small muted">لا مواضع معلّمة. حين تكشف كلمة في «اختبر» أو تعلّمها، تظهر هنا.</p>`}
    <h2 class="pg-h">تفاصيل أكثر</h2>
  </section>`;
}
const _rsvPg = renderStatsView;
renderStatsView = function(){
  _rsvPg.apply(this, arguments);
  const w = $("#view .wrap") || $("#view"); if (!w) return;
  w.insertAdjacentHTML("afterbegin", progressHTML());
  w.querySelectorAll("[data-juz]").forEach(b=>b.onclick = ()=>{ buzz(); toast(b.getAttribute("aria-label")); });
  w.querySelectorAll("[data-plgo2]").forEach(b=>b.onclick = ()=>{ buzz(); const n = +b.dataset.plgo2; if (n !== SUR && typeof switchPlan==="function") switchPlan(n); setTab("hifz"); });
  const rv = $("#pgRev"); if (rv) rv.onclick = ()=>{ buzz(); openSession("review"); };
};
// the download card is added a moment after rendering: keep it under the summary
new MutationObserver(()=>{ if (tab!=="stats") return; const c = $("#pwaCard"), g = $("#view .pg");
  if (c && g && (g.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_PRECEDING)) g.after(c); }).observe($("#view"), {childList:true});
const _aarPg = appAfterRender;
appAfterRender = function(){ _aarPg(); const on = tab==="stats" || tab==="hifz";
  const h = $("#hero"); if (h){ if (tab==="stats"){ h.hidden = true; h.dataset.pg = "1"; } else if (h.dataset.pg){ h.hidden = false; delete h.dataset.pg; } } const ps = $("#pstrip"); if (ps && on) ps.hidden = true; };

/* reminder to memorise after Fajr: S.pr.remHifz = minutes after Fajr (0 = off) */
const hifzMins = () => { const p = WP(); if (!("remHifz" in p)) p.remHifz = 30; return +p.remHifz || 0; };
function hifzAt(d){ const m = hifzMins(); if (!m) return null; const t = dayTimes(d); return t && t.fajr ? new Date(t.fajr.getTime() + m*60000) : null; }
const _reHz = reminderEvents;
reminderEvents = function(days){
  const ev = _reHz.apply(this, arguments); if (!hifzMins()) return ev;
  const now = new Date();
  for (let i=0; i<days; i++){ const d = shiftDay(now, i); d.setHours(12,0,0,0); const at = hifzAt(d);
    if (at && at >= now) ev.push({key:"hifz", group:"morning", at, mins:20, title:"وقت الحفظ", desc:"بعد الفجر وقت مبارك. افتح رفيق القرآن واضغط «ابدأ حفظ اليوم»", pre:0}); }
  return ev.sort((a,b)=>a.at-b.at);
};
const _wtHz = worshipTick;
worshipTick = function(now){
  _wtHz.apply(this, arguments);
  const at = hifzAt(now); if (!at) return;
  const t = dayTimes(now), day = S.start ? currentDay() : 0;
  if (now >= at && now < t.dhuhr && !(S.start && S.done[day]) && !wasFired("hifz")){
    markFired("hifz"); if (!window.__nativeRings) chime();
    showAlert({kind:"hifz", title:"وقت الحفظ", sub:"بعد الفجر وقت مبارك، والذهن صافٍ. وردك ينتظرك", actions:[{t:"ابدأ حفظ اليوم", cls:"primary", ic:"play", fn:()=>{ setTab("hifz"); openSession(); }}, {t:"لاحقاً"}]});
  }
};
function hifzRemSheet(){
  const cur = hifzMins(), opts = [[0,"بدون تذكير"],[15,"بعد الفجر بربع ساعة"],[30,"بعد الفجر بنصف ساعة"],[45,"بعد الفجر بـ٤٥ دقيقة"],[60,"بعد الفجر بساعة"]];
  openSheet(`<h2 id="shTitle">تذكير الحفظ بعد الفجر</h2>
    <p class="small muted">يذكّرك البرنامج بوردك كل يوم بعد صلاة الفجر، حسب مواقيت مدينتك. في تطبيق الهاتف يصل التذكير والبرنامج مغلق.</p>
    <div class="hz-o">${opts.map(([v,t])=>`<button class="tile ${cur===v?"on":""}" data-hz="${v}">${t}</button>`).join("")}</div>`);
  document.querySelectorAll("[data-hz]").forEach(b=>b.onclick = ()=>{ WP().remHifz = +b.dataset.hz; save(); closeSheet(); buzz();
    try { nativeSchedule(true); } catch(e){} toast(+b.dataset.hz ? "سيصلك تذكير الحفظ بعد الفجر" : "أُوقف تذكير الحفظ"); render(); });
}
// a small line on «اليوم» shows and changes the reminder
const _rhHz = renderHifz;
renderHifz = function(){
  _rhHz.apply(this, arguments);
  const g = $("#view .fc-three"); if (!g) return;
  const m = hifzMins(), t = m && cityNow() ? hifzAt(new Date()) : null;
  g.insertAdjacentHTML("afterend", `<button class="fc-rem" id="fcRem">${ic("bell")}<span>${m ? `تذكير الحفظ بعد الفجر${t?` · الساعة ${hm(t)}`:""}` : "فعّل تذكير الحفظ بعد الفجر"}</span><small>غيّر</small></button>`);
  $("#fcRem").onclick = ()=>{ buzz(); hifzRemSheet(); };
};
