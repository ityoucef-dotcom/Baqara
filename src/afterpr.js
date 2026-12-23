/* afterpr: شاشة «بعد الصلاة» — تظهر وحدها بعد كل فريضة (بعد الإقامة بوقت الصلاة):
   أذكار ما بعد الصلاة ذكراً ذكراً، بدائرة كبيرة تُضغط للعدّ، وتنتقل وحدها إلى الذكر التالي، ثم «تقبّل الله». */
const AP_P = ["fajr","dhuhr","asr","maghrib","isha"];
const AP_LEN = 5;        /* بعد الإقامة بخمس دقائق (طلب المستخدم 2026-12-23) */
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
const AP_SHORT = {"الاستغفار":"أستغفر الله", "التسبيح":"سبحان الله", "التحميد":"الحمد لله", "التكبير":"الله أكبر", "تمام المائة":"التهليل"};
const AP_CHIPS = ["التسبيح","التحميد","التكبير","تمام المائة"];
/* حلقة حبّات المسبحة: حبّة لكل عدّة (٣٣ للتسبيح)، تمتلئ بالضغط */
function apBeads(c, n){
  const R = 80, m = Math.max(c, 1), r = c > 20 ? 5.2 : c > 3 ? 8 : 11;
  let h = `<circle class="ap-o" cx="100" cy="100" r="96"/>`;
  for (let i=0; i<m; i++){ const a = -Math.PI/2 + i/m*2*Math.PI, x = 100 + R*Math.cos(a), y = 100 + R*Math.sin(a);
    h += `<circle class="ap-bd${i<n?" on":""}${i===n?" cur":""}" data-b="${i}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i===n? r*1.35 : r}"/>`; }
  return h;
}
function apChips(){
  const L = APR.L, idx = AP_CHIPS.map(n=>L.findIndex(x=>x.n===n)).filter(i=>i>=0);
  if (idx.length < 2) return "";
  return `<div class="ap-chips">${idx.map(i=>{ const x = L[i], st = i < APR.i ? "done" : i === APR.i ? "cur" : "";
    return `<button class="ap-chip ${st}" data-go="${i}"><b class="num">${AR(x.c)}</b><small>${AP_SHORT[x.n]}</small></button>`; }).join("")}</div>`;
}
function apDraw(){
  const ov = $("#apOv"); if (!ov || !APR) return;
  const L = APR.L, title = APR.k ? `بعد صلاة ${PNAMES[APR.k]}` : "أذكار بعد الصلاة";
  if (APR.i >= L.length){ apDone(ov, title); return; }
  const x = L[APR.i], frac = APR.n / x.c, lbl = AP_SHORT[x.n] || (x.q ? x.n : x.c > 1 ? "اضغط للعدّ" : "اضغط بعد قوله");
  const vv = x.q && x.q.map(r=>r.split(":")[1].replace("*",""));
  const src = x.q ? `${x.n} · سورة ${SURAH_NAMES[x.q[0].split(":")[0]]}${vv.length===1?"، الآية "+AR(vv[0]):"، الآيات "+AR(vv[0])+"–"+AR(vv[vv.length-1])}` : (x.s||"");
  ov.innerHTML = `<div class="ap-in">
    <header class="ap-h"><button class="btn icon ghost" id="apX" aria-label="إغلاق">${ic("x")}</button>
      <span class="ap-pill">${title}</span><span class="ap-step num">${AR(APR.i+1)} من ${AR(L.length)}</span></header>
    <div class="ap-bar"><i style="width:${(APR.i + frac)/L.length*100}%"></i></div>
    <h2 class="ap-ttl">الذِّكر بعد الصلاة</h2>
    <button class="ap-tap${x.q || (x.t||"").length > 140 ? " sm" : ""}" id="apTap" aria-label="اضغط للعدّ: ${APR.n} من ${x.c}">
      <svg viewBox="0 0 200 200" aria-hidden="true">${apBeads(x.c, APR.n)}</svg>
      <span><b class="num">${AR(APR.n)}</b><small>${lbl}</small></span></button>
    ${apChips()}
    <section class="ap-card"><small class="ap-k">${x.q ? (x.pre||"") : x.n && !AP_SHORT[x.n] ? x.n : "قال رسول الله ﷺ"}</small>
      ${x.q ? `<div class="ap-q">${quranHTML(x.q)}</div>` : `<div class="ap-t">${x.t}</div>`}
      ${src ? `<p class="ap-s">${src}</p>` : ""}</section>
    <nav class="ap-nav"><button class="btn ghost" id="apPrev" ${APR.i?"":"disabled"}>${ic("next")}السابق</button>
      <button class="btn ghost" id="apSkip">تخطَّ${ic("prev")}</button></nav></div>`;
  $("#apX").onclick = apClose;
  $("#apTap").onclick = apTap;
  ov.querySelectorAll("[data-go]").forEach(b=>b.onclick = ()=>{ APR.i = +b.dataset.go; APR.n = 0; apDraw(); });
  $("#apPrev").onclick = ()=>{ if (APR.i){ APR.i--; APR.n = 0; apDraw(); } };
  $("#apSkip").onclick = ()=>{ APR.i++; APR.n = 0; apDraw(); };
}
function apTap(){
  if (!APR) return; const x = APR.L[APR.i]; APR.n++;
  if (APR.n >= x.c){ buzz(APR.i === APR.L.length-1 ? [30,60,30] : 35); apDraw(); const i = APR.i; setTimeout(()=>{ if (APR && APR.i===i){ APR.i++; APR.n = 0; apDraw(); } }, 420); return; }
  buzz(12);
  const ov = $("#apOv"), b = ov.querySelector(".ap-tap b"), bar = ov.querySelector(".ap-bar i"), frac = APR.n/x.c;
  const svg = ov.querySelector(".ap-tap svg"); if (svg) svg.innerHTML = apBeads(x.c, APR.n);
  if (b) b.textContent = AR(APR.n);
  if (bar) bar.style.width = (APR.i + frac)/APR.L.length*100 + "%";
  const t = $("#apTap"); if (t){ t.classList.remove("hit"); void t.offsetWidth; t.classList.add("hit"); t.setAttribute("aria-label", `اضغط للعدّ: ${APR.n} من ${x.c}`); }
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
