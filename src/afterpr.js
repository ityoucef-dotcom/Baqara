/* afterpr: شاشة «بعد الصلاة» — تظهر وحدها بعد كل فريضة (بعد الإقامة بوقت الصلاة):
   أذكار ما بعد الصلاة ذكراً ذكراً، بدائرة كبيرة تُضغط للعدّ، وتنتقل وحدها إلى الذكر التالي، ثم «تقبّل الله». */
const AP_P = ["fajr","dhuhr","asr","maghrib","isha"];
const AP_LEN = 8;        /* دقائق تقريبية لأداء الفريضة بعد الإقامة */
const AP_WIN = 40;       /* تظهر الشاشة إن فُتح البرنامج خلال هذه الدقائق بعد انتهاء الصلاة */
const apOn = () => PP().apAuto !== false;
/* متى تنتهي الفريضة تقريباً: الإقامة + مدة الصلاة؛ الجمعة: الأذان + ٤٥ دقيقة (الخطبة والصلاة) */
function apEnd(k, t, d){
  if (!t[k] || isNaN(t[k])) return null;
  if (k==="dhuhr" && d.getDay()===5) return new Date(+t[k] + 45*60000);
  const iq = typeof iqAt==="function" ? iqAt(k, t) : null;
  return new Date(+(iq || new Date(+t[k] + 15*60000)) + AP_LEN*60000);
}
function apNow(now){
  now = now || new Date(); const t = dayTimes(now);
  for (const k of AP_P){ const e = apEnd(k, t, now); if (e && now >= e && now - e < AP_WIN*60000) return {k, at:e}; }
  return null;
}
/* قائمة الأذكار من بيانات «بعد الصلاة» نفسها؛ الاستغفار ثلاثاً يُفصل عن «اللهم أنت السلام» ليُعدّ */
function apList(){
  const L = [];
  (ADHKAR.p||[]).forEach((x, i)=>{
    if (i===0 && x.t && /\(ثلاثاً\)/.test(x.t)){
      const [a, b] = x.t.split(/\s*\(ثلاثاً\)،?\s*/);
      L.push({n:"الاستغفار", t:a, c:3, s:x.s}); if (b) L.push({n:"", t:b, c:1, s:x.s}); return; }
    L.push(x);
  });
  L.forEach(x=>(x.q||[]).forEach(r=>{ if (EXTRA[r]) return; const [s, a] = r.replace("*","").split(":"); const v = QALL && QALL.surahs[s] && QALL.surahs[s].verses[a-1]; if (v) EXTRA[r] = {w:v.w}; }));
  return L;
}
function apLog(k){ S.apd = S.apd || {}; const d = todayStr(); S.apd = {[d]: S.apd[d] || {}}; if (k) S.apd[d][k] = 1; return S.apd[d]; }
let APR = null;
function apOpen(k){
  k = k || (apNow() || {}).k || "";
  APR = {k, L:apList(), i:0, n:0};
  let ov = $("#apOv"); if (!ov){ ov = document.createElement("div"); ov.id = "apOv"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); document.body.appendChild(ov); }
  ov.hidden = false; document.body.classList.add("ap-open"); apDraw();
  requestAnimationFrame(()=>ov.classList.add("on"));
}
function apClose(){ const ov = $("#apOv"); if (!ov) return; ov.classList.remove("on"); document.body.classList.remove("ap-open"); setTimeout(()=>{ ov.hidden = true; }, 250); APR = null; }
const AP_R = 88, AP_C = 2*Math.PI*AP_R;
function apDraw(){
  const ov = $("#apOv"); if (!ov || !APR) return;
  const L = APR.L, title = APR.k ? `بعد صلاة ${PNAMES[APR.k]}` : "أذكار بعد الصلاة";
  if (APR.i >= L.length){ apDone(ov, title); return; }
  const x = L[APR.i], left = x.c - APR.n, frac = APR.n / x.c;
  const vv = x.q && x.q.map(r=>r.split(":")[1].replace("*",""));
  const src = x.q ? `${x.n} · سورة ${SURAH_NAMES[x.q[0].split(":")[0]]}${vv.length===1?"، الآية "+AR(vv[0]):"، الآيات "+AR(vv[0])+"–"+AR(vv[vv.length-1])}` : (x.s||"");
  ov.innerHTML = `<div class="ap-in">
    <header class="ap-h"><button class="btn icon ghost" id="apX" aria-label="إغلاق">${ic("x")}</button>
      <div><b>${title}</b><small>تقبّل الله منا ومنكم</small></div><span class="ap-step num">${AR(APR.i+1)} من ${AR(L.length)}</span></header>
    <div class="ap-bar"><i style="width:${(APR.i + frac)/L.length*100}%"></i></div>
    <section class="ap-card">${x.n ? `<h3>${x.n}</h3>` : ""}
      ${x.q ? `${x.pre?`<div class="ap-pre">${x.pre}</div>`:""}<div class="ap-q">${quranHTML(x.q)}</div>` : `<div class="ap-t">${x.t}</div>`}
      ${src ? `<p class="ap-s">${src}</p>` : ""}</section>
    <button class="ap-tap" id="apTap" aria-label="${left>1 ? "اضغط للعدّ، بقي "+left : "تمّ، التالي"}">
      <svg viewBox="0 0 200 200" aria-hidden="true"><circle class="ap-tr" cx="100" cy="100" r="${AP_R}"/><circle class="ap-pr" cx="100" cy="100" r="${AP_R}" style="stroke-dasharray:${AP_C};stroke-dashoffset:${AP_C*(1-frac)}"/></svg>
      <span><b class="num">${x.c>1 ? AR(left) : "✓"}</b><small>${x.c>1 ? `من ${AR(x.c)} · اضغط` : "قلتُه، التالي"}</small></span></button>
    <nav class="ap-nav"><button class="btn ghost" id="apPrev" ${APR.i?"":"disabled"}>${ic("next")}السابق</button>
      <button class="btn ghost" id="apSkip">تخطَّ${ic("prev")}</button></nav></div>`;
  $("#apX").onclick = apClose;
  $("#apTap").onclick = apTap;
  $("#apPrev").onclick = ()=>{ if (APR.i){ APR.i--; APR.n = 0; apDraw(); } };
  $("#apSkip").onclick = ()=>{ APR.i++; APR.n = 0; apDraw(); };
}
function apTap(){
  if (!APR) return; const x = APR.L[APR.i]; APR.n++;
  if (APR.n >= x.c){ buzz(APR.i === APR.L.length-1 ? [30,60,30] : 35); apDraw(); const i = APR.i; setTimeout(()=>{ if (APR && APR.i===i){ APR.i++; APR.n = 0; apDraw(); } }, 380); return; }
  buzz(12);
  const pr = document.querySelector("#apOv .ap-pr"), b = document.querySelector("#apOv .ap-tap b"), bar = document.querySelector("#apOv .ap-bar i"), frac = APR.n/x.c;
  if (pr) pr.style.strokeDashoffset = AP_C*(1-frac);
  if (b) b.textContent = AR(x.c - APR.n);
  if (bar) bar.style.width = (APR.i + frac)/APR.L.length*100 + "%";
  const t = $("#apTap"); if (t){ t.classList.remove("hit"); void t.offsetWidth; t.classList.add("hit"); t.setAttribute("aria-label", "بقي " + (x.c - APR.n)); }
}
function apDone(ov, title){
  if (APR.k) apLog(APR.k); try { save(); } catch(e){}
  const d = apLog(), n = AP_P.filter(k=>d[k]).length;
  ov.innerHTML = `<div class="ap-in ap-end">
    <header class="ap-h"><button class="btn icon ghost" id="apX" aria-label="إغلاق">${ic("x")}</button><div><b>${title}</b></div><span></span></header>
    <div class="ap-fin"><span class="ap-ok">${ic("check")}</span><h2>تقبّل الله منا ومنكم</h2>
      <p>أتممتَ أذكار ما بعد الصلاة. «من سبّح الله في دبر كل صلاة ثلاثاً وثلاثين… غُفرت خطاياه وإن كانت مثل زبد البحر». رواه مسلم (597)</p>
      <div class="ap-five">${AP_P.map(k=>`<span class="${d[k]?"on":""}">${d[k]?ic("check"):""}<small>${PNAMES[k]}</small></span>`).join("")}</div>
      <p class="small muted num">اليوم: ${AR(n)} من ٥ صلوات</p></div>
    <button class="btn primary" id="apOk">الحمد لله</button>
    <label class="ap-auto"><input type="checkbox" id="apAuto" ${apOn()?"checked":""}> افتح هذه الشاشة وحدها بعد كل صلاة</label></div>`;
  $("#apX").onclick = apClose; $("#apOk").onclick = apClose;
  $("#apAuto").onchange = e=>{ PP().apAuto = e.target.checked; save(); try { nativeSchedule(true); } catch(er){} toast(e.target.checked ? "ستظهر بعد كل صلاة" : "لن تظهر وحدها، وتجدها في الأذكار"); };
}

/* تظهر وحدها والبرنامج مفتوح، مرة لكل صلاة */
const _wtAp = worshipTick;
worshipTick = function(now){
  _wtAp.apply(this, arguments);
  if (!apOn() || APR || document.hidden) return;
  const w = apNow(now); if (!w || wasFired("ap_"+w.k) || apLog()[w.k]) return;
  markFired("ap_"+w.k); apOpen(w.k);
};
/* وفي تطبيق الهاتف: إشعار بعد كل صلاة يفتح البرنامج على الشاشة */
const _reAp = reminderEvents;
reminderEvents = function(days){
  const ev = _reAp.apply(this, arguments); if (!apOn()) return ev;
  const now = new Date();
  for (let i=0; i<days; i++){ const d = shiftDay(now, i); d.setHours(12,0,0,0); const t = dayTimes(d);
    for (const k of AP_P){ const at = apEnd(k, t, d);
      if (at && at >= now) ev.push({key:"afterpr-"+k, group:"adhkar", at, mins:AP_WIN, title:`تقبّل الله · أذكار بعد صلاة ${PNAMES[k]}`, desc:"أستغفر الله ثلاثاً، اللهم أنت السلام، والتسبيح ٣٣ والتحميد ٣٣ والتكبير ٣٣. افتح لتعدّها", pre:0}); } }
  return ev.sort((a,b)=>a.at-b.at);
};
/* زر في قسم «بعد الصلاة» من الأذكار يفتح الشاشة نفسها */
const _raAp = renderAdhkar;
renderAdhkar = function(){
  _raAp.apply(this, arguments);
  if (adkTab !== "p" || $("#apGo")) return;
  const v = $("#view .wrap") || $("#view"); if (!v) return;
  const first = v.querySelector("article.adk");
  const html = `<button class="ap-go" id="apGo">${ic("check")}<span><b>ابدأ الأذكار بالعدّاد</b><small>ذكراً ذكراً، اضغط الدائرة للعدّ</small></span></button>`;
  if (first) first.insertAdjacentHTML("beforebegin", html); else v.insertAdjacentHTML("afterbegin", html);
  $("#apGo").onclick = ()=>{ buzz(); apOpen((apNow()||{}).k); };
};
document.addEventListener("keydown", e=>{ if (!APR) return; if (e.key==="Escape") apClose(); else if (e.key===" " || e.key==="Enter"){ if (document.activeElement && document.activeElement.id && document.activeElement.id!=="apTap") return; e.preventDefault(); apTap(); } });
