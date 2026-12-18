/* iqama: minutes after each adhan (editable per prayer), shown under each time and in the next-prayer card */
const IQ_DEF = {fajr:25, dhuhr:20, asr:20, maghrib:10, isha:20};
const IQ_P = ["fajr","dhuhr","asr","maghrib","isha"];
function IQ(){ const p = PP(); if (!p.iq) p.iq = {}; for (const k of IQ_P) if (!(k in p.iq)) p.iq[k] = IQ_DEF[k]; return p.iq; }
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
