/* iqama: minutes after each adhan (editable per prayer), shown under each time and in the next-prayer card */
const IQ_DEF = {fajr:20, dhuhr:15, asr:15, maghrib:10, isha:15};
const IQ_P = ["fajr","dhuhr","asr","maghrib","isha"];
function IQ(){ const p = PP(); if (!p.iq) p.iq = {};
  if (p.iqV !== 2){ p.iqV = 2; Object.assign(p.iq, IQ_DEF); try { save(); } catch(e){} }  /* 2026-12-22: user asked fajr 20, dhuhr/asr/isha 15, maghrib 10 (applied once; later edits in the sheet are kept) */ for (const k of IQ_P) if (!(k in p.iq)) p.iq[k] = IQ_DEF[k]; return p.iq; }
function iqAt(k, t){ const m = IQ()[k]; if (!m || !t[k] || isNaN(t[k])) return null; return new Date(+t[k] + m*60000); }
const iqRemOn = () => PP().remIqama !== false;
const iqFri = (k, d) => k==="dhuhr" && d.getDay()===5;
function iqSheet(){
  const q = IQ(), opts = m => [0,5,10,15,20,25,30,35,40,45].map(x=>`<option value="${x}" ${x===m?"selected":""}>${x ? AR(x)+" دقيقة" : "لا تُعرض"}</option>`).join("");
  openSheet(`<h2 id="shTitle">وقت الإقامة بعد الأذان</h2>
    <p class="small muted" style="margin:0 2px 10px">اضبطها على مسجدك. يوم الجمعة لا تظهر إقامة للظهر.</p>
    <label class="ck iq-on"><input type="checkbox" id="iqRem" ${iqRemOn()?"checked":""}> نبّهني عند وقت الإقامة</label>
    <div class="iq-f">${IQ_P.map(k=>`<label><span>${PNAMES[k]}</span><select data-iq="${k}">${opts(q[k])}</select></label>`).join("")}</div>
    <div class="row"><button class="btn primary" data-close>تم</button><button class="btn ghost" id="iqReset">القيم المعتادة</button></div>`);
  const resched = ()=>{ try { nativeSchedule(true); } catch(e){} };
  document.querySelectorAll("[data-iq]").forEach(s=>s.onchange = ()=>{ IQ()[s.dataset.iq] = +s.value; save(); resched(); if (tab==="prayer") renderPrayer(); });
  $("#iqRem").onchange = e=>{ PP().remIqama = e.target.checked; save(); resched(); toast(e.target.checked ? "سيصلك تنبيه عند الإقامة" : "أُوقف تنبيه الإقامة"); };
  $("#iqReset").onclick = ()=>{ PP().iq = Object.assign({}, IQ_DEF); save(); closeSheet(); if (tab==="prayer") renderPrayer(); iqSheet(); };
}
const _rpIq = renderPrayer;
renderPrayer = function(){
  _rpIq.apply(this, arguments);
  const now = new Date(), t = dayTimes(now), rows = document.querySelectorAll("#view .ptimes:not(.wt) .pt");
  const ks = ["fajr","sunrise","dhuhr","asr","maghrib","isha"];
  rows.forEach((r,i)=>{ const k = ks[i]; if (!IQ_P.includes(k) || r.querySelector(".iq")) return;
    if (iqFri(k, now)){ r.insertAdjacentHTML("beforeend", `<small class="iq">صلاة الجمعة</small>`); return; }
    const at = iqAt(k, t); if (!at) return;
    r.insertAdjacentHTML("beforeend", `<small class="iq">الإقامة <span class="num">${hm(at)}</span></small>`); });
  const pb = $("#view .pbig");
  if (pb && !pb.querySelector(".iq")){ const n = nextPrayer(now), nt = n.at.getDate()===now.getDate() ? t : dayTimes(n.at), at = IQ_P.includes(n.k) && !iqFri(n.k, n.at) ? iqAt(n.k, nt) : null;
    if (at) pb.insertAdjacentHTML("beforeend", `<span class="iq">الإقامة <span class="num">${hm(at)}</span></span>`); }
  const row = $("#adhPrev") && $("#adhPrev").parentElement;
  if (row && !$("#iqBtn")){ row.insertAdjacentHTML("beforeend", `<button class="btn" id="iqBtn">${ic("clock")}وقت الإقامة</button>`); $("#iqBtn").onclick = ()=>{ buzz(); iqSheet(); }; }
};

/* alert at iqama: on the page, and scheduled as a notification in the phone app */
const _reIq = reminderEvents;
reminderEvents = function(days){
  const ev = _reIq.apply(this, arguments); if (!iqRemOn()) return ev;
  const now = new Date();
  for (let i=0; i<days; i++){ const d = shiftDay(now, i); d.setHours(12,0,0,0); const t = dayTimes(d);
    for (const k of IQ_P){ if (iqFri(k, d)) continue; const at = iqAt(k, t);
      if (at && at >= now) ev.push({key:"iqama-"+k, group:"iqama", at, mins:5, title:"إقامة صلاة "+PNAMES[k], desc:"حان وقت الإقامة. قم إلى الصلاة", pre:0}); } }
  return ev.sort((a,b)=>a.at-b.at);
};
const _wtIq = worshipTick;
worshipTick = function(now){
  _wtIq.apply(this, arguments);
  if (!iqRemOn()) return;
  const t = dayTimes(now);
  for (const k of IQ_P){ if (iqFri(k, now)) continue; const at = iqAt(k, t); if (!at) continue;
    if (now >= at && now - at < 3*60000 && !wasFired("iq_"+k)){
      markFired("iq_"+k); if (!window.__nativeRings) chime();
      showAlert({kind:"pre", title:`إقامة صلاة ${PNAMES[k]}`, sub:`حان وقت الإقامة (${hm(at)}). قم إلى الصلاة`, actions:[{t:"حسناً", cls:"primary"}]}); } }
};

/* ---- بعد كل أذان: الإقامة تحت كل وقت في الرئيسية، عدّاد «الإقامة بعد» بين الأذان والإقامة، وذكر وقت الإقامة في تنبيه الأذان وإشعاره ---- */
function iqWin(now){
  now = now || new Date(); const t = dayTimes(now);
  for (const k of IQ_P){ if (iqFri(k, now) || !t[k] || isNaN(t[k])) continue; const at = iqAt(k, t);
    if (at && now >= t[k] && now < at) return {k, adhan:t[k], at}; }
  return null;
}
const iqLeft = ms => { const s = Math.max(0, Math.ceil(ms/1000)), m = Math.floor(s/60), x = s%60; return String(m).padStart(2,"0")+":"+String(x).padStart(2,"0"); };
function iqWinHTML(w){
  return `<div class="iq-win" data-iqwin="${+w.at}" role="status"><span>${ic("mosque")}أُذّن لصلاة ${PNAMES[w.k]}</span><span>الإقامة بعد <b class="num" data-iqcd>${iqLeft(w.at - new Date())}</b> <small class="num">(${hm(w.at)})</small></span></div>`;
}
let iqTimer = null;
function iqStartTimer(){
  clearInterval(iqTimer);
  iqTimer = setInterval(()=>{ const els = document.querySelectorAll("[data-iqwin]"); if (!els.length){ clearInterval(iqTimer); return; }
    const now = Date.now();
    els.forEach(el=>{ const left = +el.dataset.iqwin - now;
      if (left <= 0){ el.classList.add("now"); el.innerHTML = `<span>${ic("mosque")}حان وقت الإقامة</span><span>قم إلى الصلاة</span>`; el.removeAttribute("data-iqwin"); setTimeout(()=>el.remove(), 3*60000); return; }
      const cd = el.querySelector("[data-iqcd]"); if (cd) cd.textContent = iqLeft(left); }); }, 1000);
}
if (typeof hbPrayerHTML === "function"){
  const _hbIq = hbPrayerHTML;
  hbPrayerHTML = function(){
    const html = _hbIq.apply(this, arguments), tp = document.createElement("template"); tp.innerHTML = html;
    const now = new Date(), t = dayTimes(now), ks = ["fajr","sunrise","dhuhr","asr","maghrib","isha"];
    tp.content.querySelectorAll(".hb-t").forEach((el,i)=>{ const k = ks[i]; if (!IQ_P.includes(k)) return;
      if (iqFri(k, now)){ el.insertAdjacentHTML("beforeend", `<small class="iq">الجمعة</small>`); return; }
      const at = iqAt(k, t); if (at) el.insertAdjacentHTML("beforeend", `<small class="iq"><i>الإقامة</i><span class="num">${hm(at)}</span></small>`); });
    const w = iqWin(now), nx = tp.content.querySelector(".hb-next");
    if (w && nx) nx.insertAdjacentHTML("beforebegin", iqWinHTML(w));
    if (w) setTimeout(iqStartTimer, 0);
    return tp.innerHTML;
  };
}
const _rpIq2 = renderPrayer;
renderPrayer = function(){
  _rpIq2.apply(this, arguments);
  const pb = $("#view .pbig"), w = iqWin();
  if (pb && w && !document.querySelector("#view .iq-win")){ pb.insertAdjacentHTML("afterend", iqWinHTML(w)); iqStartTimer(); }
};
const _saIq = showAlert;
showAlert = function(o){
  if (o && o.kind==="adhan" && !o._iq){
    const k = IQ_P.find(x=>o.title && o.title.endsWith(PNAMES[x])), now = new Date();
    if (k){ o = Object.assign({}, o, {_iq:1});
      if (iqFri(k, now)) o.sub = (o.sub||"") + " · صلاة الجمعة";
      else { const at = iqAt(k, dayTimes(now)); if (at) o.sub = (o.sub||"") + ` · الإقامة ${hm(at)} (بعد ${AR(IQ()[k])} دقيقة)`; } }
  }
  return _saIq.call(this, o);
};
const _reIq2 = reminderEvents;
reminderEvents = function(days){
  const ev = _reIq2.apply(this, arguments);
  for (const e of ev){ if (e.group!=="prayer" || !/^salat-/.test(e.key)) continue; const k = e.key.slice(6); if (!IQ_P.includes(k)) continue;
    if (iqFri(k, e.at)){ e.desc += ". صلاة الجمعة"; continue; }
    const m = IQ()[k]; if (m) e.desc += `. الإقامة ${hm(new Date(+e.at + m*60000))} (بعد ${AR(m)} دقيقة)`; }
  return ev;
};
