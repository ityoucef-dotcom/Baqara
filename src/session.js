/* ----- التصميم المدمج (المرحلة ٢): جلسة الحفظ الموجّهة — استمع، كرّر، اختبر، راجع ----- */
const FS = {p:null, steps:[], step:0, i:0, k:0, lvl:"first", seen:new Set(), rv:new Set(),
  au:new Audio(), q:[], qi:0, reps:1, onDone:null, playing:false, mode:"", lastT:null, buf:0};
FS.au.preload = "auto";
const FS_STEPS = {listen:["استمع","headphones"], repeat:["كرّر","repeat"], test:["اختبر","target"], review:["راجع","check"]};
const FS_LVLS = [["full","كاملة"],["fade","جزئي"],["first","أول حرف"],["hide","مخفية"]];
const fsVerses = p => p.verses && p.verses.length ? p.verses : (p.block||[]).flatMap(n=>NEWS[n].verses);
const fsPlain = w => segs(w).map(([t])=>t).join("");
/* words you got wrong: S.weakW {"s:a:wi": {at}}; their verse also joins the weak verses, so it comes back in review */
function WW(){ return S.weakW || (S.weakW = {}); }
const wwKey = (a, wi, s=SUR) => s+":"+a+":"+wi;
function markWord(a, wi, on){
  const k = wwKey(a, wi);
  if (on){ WW()[k] = {at: todayStr()}; if (!W()[wkey(a)]) W()[wkey(a)] = {at: todayStr(), ok: 0}; }
  else delete WW()[k];
  save();
}
function fsVerseHTML(a){ const v = V[a-1];
  return v.w.map((w,wi)=>isMark(w) ? w : `<span class="${WW()[wwKey(a,wi)]?"mx":""}">${segs(w).map(([t,c])=>c>=0?`<span class="t${c}">${t}</span>`:t).join("")}</span>`).join(" ") + " " + fsAya(a); }
function fsSave(){ S.fsess = {s:SUR, day:FS.p.day, step:FS.step, i:FS.i, lvl:FS.lvl}; save(); }

/* audio: each verse `reps` times, then the next */
function fsStop(){ FS.au.pause(); FS.playing = false; FS.q = []; fsUI(); }
function fsPlay(list, reps, mode, onDone, seq){
  try { if (PL.el && !PL.el.paused) PL.el.pause(); } catch(e){}
  FS.q = list.slice(); FS.qi = 0; FS.k = 0; FS.reps = reps; FS.mode = mode; FS.seq = !!seq; FS.onDone = onDone || null; fsLoad();
}
function fsLoad(){
  const a = FS.q[FS.qi]; if (!a) return;
  FS.au.src = audioURL(a); FS.au.playbackRate = S.prefs.rate || 1;
  const pr = FS.au.play(); if (pr && pr.catch) pr.catch(()=>{ FS.playing = false; fsUI(); });
  FS.playing = true;
  const nx = FS.q[FS.qi+1]; if (nx){ const pre = new Audio(); pre.preload = "auto"; pre.src = audioURL(nx); }
  fsUI();
}
FS.au.addEventListener("ended", ()=>{
  if (FS.seq){ if (FS.qi < FS.q.length-1){ FS.qi++; fsLoad(); return; }
    FS.k++; if (FS.mode==="repeat"){ logAdd("reps", 1); save(); }
    if (FS.k < FS.reps){ FS.qi = 0; fsLoad(); return; }
    FS.playing = false; const cb = FS.onDone; FS.onDone = null; fsUI(); if (cb) cb(); return; }
  FS.k++;
  if (FS.mode==="repeat"){ logAdd("reps", 1); save(); }
  if (FS.k < FS.reps){ fsLoad(); return; }
  if (FS.qi < FS.q.length-1){ FS.qi++; FS.k = 0; fsLoad(); return; }
  FS.playing = false; const cb = FS.onDone; FS.onDone = null; fsUI(); if (cb) cb();
});
FS.au.addEventListener("error", ()=>{ FS.playing = false; fsUI(); toast("تعذّر تحميل التلاوة. تحقّق من الاتصال أو حمّل تلاوة السورة"); });
FS.au.addEventListener("timeupdate", ()=>{ const t = FS.au.currentTime; if (FS.lastT!==null && t>FS.lastT && t-FS.lastT<2){ FS.buf += t-FS.lastT; if (FS.buf>=15){ logAdd("listen", Math.round(FS.buf)); FS.buf = 0; save(); } } FS.lastT = t; });
FS.au.addEventListener("pause", ()=>{ FS.lastT = null; if (FS.buf>=1){ logAdd("listen", Math.round(FS.buf)); FS.buf = 0; save(); } });

/* words for the test step */
function fsWord(a, wi, w){
  if (isMark(w)) return `<span class="w mk">${w}</span>`;
  const key = a+":"+wi, seen = FS.seen.has(key), mx = WW()[wwKey(a,wi)] ? " mx" : "";
  let hid = false;
  if (FS.lvl==="fade") hid = hash(a,wi) < .5;
  else if (FS.lvl==="first" || FS.lvl==="hide") hid = true;
  if (!hid || seen) return `<span class="w${seen?" peek":""}${mx}" data-a="${a}" data-i="${wi}">${fsPlain(w)}</span>`;
  if (FS.lvl==="first"){ const t = fsPlain(w), m = t.match(/^.[ً-ٰٟۖ-ۭ]*/); return `<span class="w fl" data-a="${a}" data-i="${wi}"><b>${m?m[0]:""}</b>ـــ</span>`; }
  return `<span class="w h" data-a="${a}" data-i="${wi}">${fsPlain(w)}</span>`;
}
// the test laid out page by page, framed like the printed mushaf, so the page itself is remembered
function fsPages(vs){
  const pages = []; for (const a of vs){ const pg = V[a-1].p; if (!pages.length || pages[pages.length-1].p !== pg) pages.push({p:pg, j:V[a-1].j, a:[]}); pages[pages.length-1].a.push(a); }
  return pages.map(g=>`<div class="fs-page"><div class="fs-pgh"><span>الجزء ${AR(g.j)}</span><span>صفحة ${AR(g.p)}</span></div>
    <div class="qtext fs-t fs-pq" style="--qsize:${S.prefs.size}rem">${g.a.map(a=>V[a-1].w.map((w,wi)=>fsWord(a,wi,w)).join(" ")+" "+fsAya(a)).join(" ")}</div></div>`).join("");
}
const fsAya = a => `<span class="fs-am">${AR(a)}</span>`;

/* record your recitation, then hear it beside the reciter */
const FSR = {mr:null, stream:null, chunks:[], url:null, au:null, t0:0, timer:null, on:false};
const canRec = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
function recStop(keep=true){
  clearInterval(FSR.timer); FSR.on = false;
  if (FSR.mr && FSR.mr.state !== "inactive"){ FSR.keep = keep; FSR.mr.stop(); }
  if (FSR.stream){ FSR.stream.getTracks().forEach(t=>t.stop()); FSR.stream = null; }
  if (FSR.au){ FSR.au.pause(); }
}
function recClear(){ recStop(false); if (FSR.url){ URL.revokeObjectURL(FSR.url); FSR.url = null; } FSR.au = null; }
async function recStart(){
  fsStop(); recClear();
  try { FSR.stream = await navigator.mediaDevices.getUserMedia({audio:true}); }
  catch(e){ toast("لم يُسمح بالميكروفون. اسمح به من إعدادات الجهاز ثم أعد المحاولة"); return; }
  FSR.chunks = []; FSR.keep = true; FSR.mr = new MediaRecorder(FSR.stream);
  FSR.mr.ondataavailable = e=>{ if (e.data && e.data.size) FSR.chunks.push(e.data); };
  FSR.mr.onstop = ()=>{ if (FSR.keep && FSR.chunks.length){ FSR.url = URL.createObjectURL(new Blob(FSR.chunks, {type: FSR.mr.mimeType || "audio/mp4"})); } fsUI(); };
  FSR.mr.start(); FSR.on = true; FSR.t0 = Date.now();
  FSR.timer = setInterval(()=>{ const b = $("#fsRecT"); if (b) b.textContent = recTime(); }, 500);
  fsUI();
}
const recTime = () => { const s = Math.floor((Date.now()-FSR.t0)/1000); return AR(Math.floor(s/60)) + ":" + AR(String(s%60).padStart(2,"0")); };
function recPlay(then){
  if (!FSR.url) return; fsStop();
  FSR.au = new Audio(FSR.url); FSR.au.onended = ()=>{ if (then) then(); };
  const pr = FSR.au.play(); if (pr && pr.catch) pr.catch(()=>toast("تعذّر تشغيل التسجيل"));
}
function recBar(){
  if (!canRec()) return "";
  if (FSR.on) return `<div class="fs-opts"><button class="fs-chip rec on" id="fsRecStop">${ic("x")}أوقف التسجيل <b id="fsRecT" dir="ltr">${recTime()}</b></button></div>`;
  if (FSR.url) return `<div class="fs-opts"><button class="fs-chip" id="fsRecMine">${ic("play")}تسجيلي</button><button class="fs-chip" id="fsRecCmp">${ic("headphones")}تسجيلي ثم القارئ</button><button class="fs-chip" id="fsRecNew">${ic("mic")}سجّل من جديد</button></div>`;
  return `<div class="fs-opts"><button class="fs-chip rec" id="fsRecGo">${ic("mic")}سجّل تسميعي</button></div>`;
}
function fsBody(){
  const p = FS.p, vs = fsVerses(p), st = FS.steps[FS.step];
  if (st==="listen") return `<p class="fs-hint">استمع إلى الورد كاملاً وتابع بعينك. الآية التي تُتلى تظهر بلون مختلف.</p>
    <div class="qtext fs-q" style="--qsize:${S.prefs.size}rem">${vs.map(a=>`<span class="fs-v" data-v="${a}">${fsVerseHTML(a)}</span>`).join(" ")}</div>`;
  if (st==="repeat"){ const a = vs[FS.i], weak = isWeak(a);
    if (FS.link) return `<p class="fs-hint"><b>اربط:</b> اقرأ الآية ${AR(vs[FS.i-1])} ثم ${AR(a)} متصلتين ${AR(LINKR)} مرات، حتى لا تنقطع بينهما.</p>
    <div class="fs-card link"><div class="qtext fs-q one" style="--qsize:${Math.max(S.prefs.size,1.5)}rem"><span class="fs-prev">${fsVerseHTML(vs[FS.i-1])}</span> ${fsVerseHTML(a)}</div></div>`;
    return `<p class="fs-hint">الآية ${AR(FS.i+1)} من ${AR(vs.length)}. ردّدها مع القارئ حتى تمتلئ الحلقة، ثم اقرأها وحدك.</p>
    <div class="fs-card"><div class="qtext fs-q one" style="--qsize:${Math.max(S.prefs.size,1.7)}rem">${fsVerseHTML(a)}</div>
      <button class="fs-weak ${weak?"on":""}" id="fsWeak">${ic("target")}${weak?"معلَّمة للتثبيت":"علّمها للتثبيت"}</button></div>`; }
  if (st==="test") return `<div class="fs-seg" role="tablist">${FS_LVLS.map(([k,n])=>`<button class="${FS.lvl===k?"on":""}" data-lvl="${k}">${n}</button>`).join("")}</div>
    <p class="fs-hint">اقرأ من حفظك. المس الكلمة المخفية لتكشفها فتُعلَّم بالأحمر وتعود لك في المراجعة. المس أي كلمة ظاهرة لتعلّمها أو تلغي علامتها.</p>
    <button class="fs-chip fs-pgt ${S.prefs.fsPage?"on":""}" id="fsPgView" aria-pressed="${!!S.prefs.fsPage}">${ic("book")}على شكل صفحة المصحف</button>
    ${S.prefs.fsPage ? fsPages(vs) : `<div class="qtext fs-q fs-t" style="--qsize:${S.prefs.size}rem">${vs.map(a=>V[a-1].w.map((w,wi)=>fsWord(a,wi,w)).join(" ")+" "+fsAya(a)).join(" ")}</div>`}`;
  // review
  const rv = p.type==="new" ? reviewsFor(p) : [], f = typeof farToday==="function" ? farToday() : null;
  const mw = Object.keys(WW()).map(k=>k.split(":").map(Number)).filter(([s,a,wi])=>s===SUR && V[a-1] && V[a-1].w[wi] != null).sort((x,y)=>x[1]-y[1]||x[2]-y[2]);
  const mwHTML = mw.length ? `<div class="fs-mw"><b>كلمات علّمتها (${AR(mw.length)})</b><div>${mw.slice(0,24).map(([,a,wi])=>`<button class="fs-mwc" data-mwa="${a}">${fsPlain(V[a-1].w[wi])}<small>${AR(a)}</small></button>`).join("")}</div><small>المس كلمة لتسمع آيتها. تعود آياتها في المراجعة حتى تثبت.</small></div>` : "";
  return `${mwHTML}<p class="fs-hint">${rv.length || (f && !f.done) ? "استمع إلى كل ورد قديم واقرأه من حفظك، ثم علّمه." : "لا مراجعة مقرّرة اليوم. أحسنت!"}</p>
    <div class="fs-rv">${rv.map(r=>{ const q = NEWS[r.n], on = FS.rv.has(r.n); return `<div class="fs-r ${on?"on":""}">
      <button class="fs-rp" data-rvp="${r.n}" aria-label="استمع">${ic("play")}</button>
      <span><b>${portionLabel(q)}</b><small>${r.why}</small></span>
      <button class="fs-rc" data-rvc="${r.n}" aria-label="راجعته">${ic("check")}</button></div>`; }).join("")}
    ${f && !f.done ? `<div class="fs-r far"><span class="fs-rp">${ic("repeat")}</span><span><b>المراجعة البعيدة</b><small>${[...new Set(f.pick.map(u=>u.name))].join("، ")} · ${AR(f.pick.length)} ${f.pick.length>2&&f.pick.length<11?"أوراد":"ورد"}</small></span><button class="fs-rc" id="fsFar" aria-label="افتح">${ic("next")}</button></div>` : ""}</div>`;
}
function fsFoot(){
  const st = FS.steps[FS.step], last = FS.step === FS.steps.length-1, vs = fsVerses(FS.p);
  const playIc = FS.playing ? ic("pause") : ic("play");
  const nextLab = last ? "" : `التالي: ${FS_STEPS[FS.steps[FS.step+1]][0]}`;
  const opts = `<div class="fs-opts"><button class="fs-chip" id="fsRec">${ic("mic")}${reciter().n.split(" ").slice(0,2).join(" ")}</button>
    <label class="fs-chip">${ic("repeat")}<select id="fsReps" aria-label="عدد التكرار">${[1,3,5,7,10,15,20].map(n=>`<option value="${n}" ${n===S.prefs.rep?"selected":""}>${AR(n)}×</option>`).join("")}</select></label>
    <label class="fs-chip">${ic("clock")}<select id="fsRate" aria-label="السرعة">${[.75,1,1.25,1.5].map(n=>`<option value="${n}" ${n===(S.prefs.rate||1)?"selected":""}>${AR(String(n))}×</option>`).join("")}</select></label></div>`;
  if (st==="listen") return `${opts}<div class="fs-ctl"><span></span><button class="fs-play" id="fsPlay" aria-label="تشغيل">${playIc}</button><button class="fs-nx" data-fsnext>${nextLab} ›</button></div>`;
  if (st==="repeat"){ const reps = FS.link ? LINKR : Math.max(1, S.prefs.rep), k = FS.mode==="repeat" ? Math.min(FS.k, reps) : 0, full = k >= reps;
    return `${opts.replace('</div>', `<button class="fs-chip ${linkOn()?"on":""}" id="fsLink" aria-pressed="${linkOn()}">${ic("repeat")}ربط الآيات</button></div>`)}<div class="fs-ctl">
      <button class="fs-sec" id="fsAgain">أعِدها</button>
      <button class="fs-ring ${full?"full":""}" id="fsPlay" style="--p:${Math.round(k/reps*100)}" aria-label="تشغيل التكرار"><span>${FS.playing?ic("pause"):`${AR(k)}<small>/${AR(reps)}</small>`}</span></button>
      <button class="fs-pri ${full?"pulse":""}" id="fsGot">${FS.link ? (FS.i < vs.length-1 ? "اتصلتا ›" : "اتصلتا، اختبر ›") : FS.i < vs.length-1 || (linkOn() && FS.i>0) ? "حفظتها ›" : "حفظتها، اختبر ›"}</button></div>`; }
  if (st==="test") return `${recBar()}<div class="fs-ctl"><button class="fs-sec" id="fsShow">أظهر الكل</button><span class="fs-cnt">${FS.seen.size ? `كشفت ${AR(FS.seen.size)}` : ""}</span><button class="fs-pri" data-fsnext>${nextLab} ›</button></div>`;
  return `<div class="fs-ctl"><button class="fs-done" id="fsFinish">${ic("check")}أنهيت ورد اليوم</button></div>`;
}
function fsRender(){
  let o = $("#fcS");
  if (!o){ document.body.insertAdjacentHTML("beforeend", `<div id="fcS" class="fs" role="dialog" aria-modal="true" aria-labelledby="fsTitle"></div>`); o = $("#fcS"); }
  const p = FS.p, vs = fsVerses(p);
  o.innerHTML = `<header class="fs-h"><button class="fs-x" id="fsClose" aria-label="إغلاق الجلسة">${ic("x")}</button>
      <div class="fs-tt"><b id="fsTitle">سورة ${DATA.name}</b><small>اليوم ${AR(p.day)} · ${p.type==="new" ? portionLabel(p) : "مراجعة وتثبيت"}</small></div>
      <div class="fs-sz"><button id="fsSm" aria-label="تصغير الخط">ا−</button><button id="fsLg" aria-label="تكبير الخط">ا+</button></div></header>
    <nav class="fs-steps">${FS.steps.map((s,i)=>`<button class="${i<FS.step?"done":i===FS.step?"now":""}" data-fsgo="${i}">${i<FS.step?ic("check"):ic(FS_STEPS[s][1])}<span>${FS_STEPS[s][0]}</span></button>`).join("")}</nav>
    <main class="fs-b" id="fsB">${fsBody()}</main>
    <footer class="fs-f" id="fsF">${fsFoot()}</footer>`;
  document.body.classList.add("fs-open");
  fsBind(); fsMark();
}
function fsUI(){ const f = $("#fsF"); if (!f) return; f.innerHTML = fsFoot(); fsBindFoot(); fsMark(); }
function fsMark(){
  document.querySelectorAll("#fcS .fs-v.on").forEach(e=>e.classList.remove("on"));
  if (FS.steps[FS.step]!=="listen" || !FS.playing) return;
  const el = document.querySelector(`#fcS .fs-v[data-v="${FS.q[FS.qi]}"]`);
  if (el){ el.classList.add("on"); const r = el.getBoundingClientRect(), b = $("#fsB").getBoundingClientRect(); if (r.top < b.top+20 || r.bottom > b.bottom-20) el.scrollIntoView({behavior:"smooth", block:"center"}); }
}
function fsGo(i){ fsStop(); recStop(true); FS.link = false; FS.step = Math.max(0, Math.min(FS.steps.length-1, i)); if (FS.steps[FS.step]==="repeat") FS.k = 0; fsSave(); fsRender(); $("#fsB").scrollTop = 0; }
const LINKR = 3, linkOn = () => S.prefs.link !== false;
function fsRepeatNow(){ const vs = fsVerses(FS.p), a = vs[FS.i];
  if (FS.link) fsPlay([vs[FS.i-1], a], LINKR, "repeat", ()=>{ fsPop(); }, true);
  else fsPlay([a], Math.max(1, S.prefs.rep), "repeat", ()=>{ fsPop(); }); }
function fsPop(){ const r = document.querySelector("#fcS .fs-ring"); if (r){ r.classList.remove("pop"); void r.offsetWidth; r.classList.add("pop"); } buzz(); }
function fsBindFoot(){
  const o = $("#fcS"), st = FS.steps[FS.step], vs = fsVerses(FS.p);
  o.querySelectorAll("[data-fsnext]").forEach(b=>b.onclick = ()=>{ buzz(); fsGo(FS.step+1); });
  const pl = $("#fsPlay");
  if (pl) pl.onclick = ()=>{ buzz();
    if (FS.playing){ FS.au.pause(); FS.playing = false; fsUI(); return; }
    if (FS.q.length && FS.au.src && FS.au.currentTime > 0 && !FS.au.ended){ const pr = FS.au.play(); if (pr && pr.catch) pr.catch(()=>{}); FS.playing = true; fsUI(); return; }
    if (st==="listen") fsPlay(vs, 1, "listen"); else fsRepeatNow();
  };
  const ag = $("#fsAgain"); if (ag) ag.onclick = ()=>{ buzz(); fsRepeatNow(); };
  const lk = $("#fsLink"); if (lk) lk.onclick = ()=>{ buzz(); S.prefs.link = !linkOn(); save(); fsUI(); };
  const got = $("#fsGot"); if (got) got.onclick = ()=>{ buzz(); fsStop();
    if (!FS.link && FS.i > 0 && linkOn()){ FS.link = true; FS.k = 0; FS.mode = ""; fsRender(); const c = document.querySelector("#fcS .fs-card"); if (c) c.classList.add("in"); fsRepeatNow(); return; }
    FS.link = false;
    if (FS.i < vs.length-1){ FS.i++; FS.k = 0; FS.mode = ""; fsSave(); fsRender(); const c = document.querySelector("#fcS .fs-card"); if (c) c.classList.add("in"); fsRepeatNow(); }
    else { FS.i = 0; fsGo(FS.step+1); } };
  const sh = $("#fsShow"); if (sh) sh.onclick = ()=>{ vs.forEach(a=>V[a-1].w.forEach((w,wi)=>{ if (!isMark(w)) FS.seen.add(a+":"+wi); })); fsRender(); };
  const rc = $("#fsRec"); if (rc) rc.onclick = ()=>{ fsStop(); openReciters(()=>{ closeSheet(); fsRender(); }); };
  const rp = $("#fsReps"); if (rp) rp.onchange = ()=>{ S.prefs.rep = +rp.value; save(); if (FS.mode==="repeat" && !FS.link) FS.reps = S.prefs.rep; fsUI(); };
  const rt = $("#fsRate"); if (rt) rt.onchange = ()=>{ S.prefs.rate = +rt.value; FS.au.playbackRate = S.prefs.rate; save(); };
  const fin = $("#fsFinish"); if (fin) fin.onclick = fsFinish;
  const rg = $("#fsRecGo"), rn = $("#fsRecNew"), rs = $("#fsRecStop"), rm = $("#fsRecMine"), rcmp = $("#fsRecCmp");
  if (rg) rg.onclick = ()=>{ buzz(); recStart(); };
  if (rn) rn.onclick = ()=>{ buzz(); recStart(); };
  if (rs) rs.onclick = ()=>{ buzz(); recStop(true); };
  if (rm) rm.onclick = ()=>{ buzz(); recPlay(); };
  if (rcmp) rcmp.onclick = ()=>{ buzz(); toast("تسجيلك أولاً، ثم القارئ"); recPlay(()=>fsPlay(vs, 1, "listen")); };
}
function fsBind(){
  const o = $("#fcS"), vs = fsVerses(FS.p);
  $("#fsClose").onclick = fsClose;
  $("#fsSm").onclick = ()=>{ S.prefs.size = Math.max(1.1, +(S.prefs.size - .15).toFixed(2)); save(); fsRender(); };
  $("#fsLg").onclick = ()=>{ S.prefs.size = Math.min(3.2, +(S.prefs.size + .15).toFixed(2)); save(); fsRender(); };
  o.querySelectorAll("[data-fsgo]").forEach(b=>b.onclick = ()=>{ buzz(); fsGo(+b.dataset.fsgo); });
  o.querySelectorAll("[data-lvl]").forEach(b=>b.onclick = ()=>{ buzz(); FS.lvl = b.dataset.lvl; FS.seen = new Set(); fsSave(); fsRender(); });
  const wk = $("#fsWeak"); if (wk) wk.onclick = ()=>{ buzz(); toggleWeak(vs[FS.i]); fsRender(); };
  const pv = $("#fsPgView"); if (pv) pv.onclick = ()=>{ buzz(); S.prefs.fsPage = !S.prefs.fsPage; save(); fsRender(); };
  o.querySelectorAll(".fs-t").forEach(t=>t.onclick = e=>{ const w = e.target.closest(".w[data-a]"); if (!w) return; const a = +w.dataset.a, wi = +w.dataset.i; buzz();
    if (w.matches(".h,.fl")){ FS.seen.add(a+":"+wi); markWord(a, wi, true); w.outerHTML = `<span class="w peek mx" data-a="${a}" data-i="${wi}">${fsPlain(V[a-1].w[wi])}</span>`; }
    else { const on = !w.classList.contains("mx"); markWord(a, wi, on); w.classList.toggle("mx", on); }
    fsUI(); });
  o.querySelectorAll("[data-rvp]").forEach(b=>b.onclick = ()=>{ buzz(); const q = NEWS[+b.dataset.rvp]; fsPlay(q.verses, 1, "review"); });
  o.querySelectorAll("[data-rvc]").forEach(b=>b.onclick = ()=>{ buzz(); const n = +b.dataset.rvc; if (FS.rv.has(n)) FS.rv.delete(n); else FS.rv.add(n); b.closest(".fs-r").classList.toggle("on"); });
  o.querySelectorAll("[data-mwa]").forEach(b=>b.onclick = ()=>{ buzz(); fsPlay([+b.dataset.mwa], 1, "review"); });
  const fr = $("#fsFar"); if (fr) fr.onclick = ()=>{ fsClose(); viewDay = FS.p.day; setTab("today"); setTimeout(()=>{ const x = $("#farBox"); if (x) x.scrollIntoView({behavior:"smooth", block:"start"}); }, 150); };
  fsBindFoot();
}
function fsKeys(e){
  if (!$("#fcS") || $("#sheet") && !$("#sheet").hidden) return;
  if (e.key==="Escape") fsClose();
  else if (e.key===" " && !/SELECT|BUTTON/.test(document.activeElement.nodeName)){ e.preventDefault(); const b = $("#fsPlay"); if (b) b.click(); }
}
function openSession(start){
  if (!S.start){ S.start = todayStr(); save(); }
  const day = currentDay(), p = PLAN[day-1]; if (!p) return setTab("today");
  viewDay = day;
  FS.p = p; FS.steps = p.type==="new" ? ["listen","repeat","test","review"] : ["listen","test","review"];
  const r = S.fsess && S.fsess.s===SUR && S.fsess.day===day ? S.fsess : null;
  FS.step = start ? Math.max(0, FS.steps.indexOf(start)) : r ? Math.min(r.step, FS.steps.length-1) : 0;
  FS.i = r && !start ? Math.min(r.i||0, fsVerses(p).length-1) : 0; FS.lvl = (r && r.lvl) || FS.lvl;
  FS.k = 0; FS.mode = ""; FS.seen = new Set(); FS.rv = new Set();
  fsSave(); fsRender();
  document.addEventListener("keydown", fsKeys);
}
function fsClose(){
  fsStop(); recClear(); const o = $("#fcS"); if (o) o.remove(); document.body.classList.remove("fs-open");
  document.removeEventListener("keydown", fsKeys); render();
}
function fsFinish(){
  const p = FS.p, last = p.day === PLAN.length; buzz();
  fsStop(); recClear(); const o = $("#fcS"); if (o) o.remove(); document.body.classList.remove("fs-open"); document.removeEventListener("keydown", fsKeys);
  S.fsess = null;
  if (!S.done[p.day]){ viewDay = p.day; setTab("today"); const db = $("#doneBtn"); if (db) db.click(); }
  setTab("hifz"); fsCelebrate(last ? `أتممت سورة ${DATA.name}!` : "أحسنت! أنهيت ورد اليوم", last);
}
function fsCelebrate(msg, big){
  const cols = ["#e2bf6a","#0f6b5c","#2fb59a","#ff7a59","#3a5cc8"], n = big ? 70 : 28;
  const d = document.createElement("div"); d.className = "fs-party" + (big ? " big" : ""); d.setAttribute("aria-hidden","true");
  d.innerHTML = Array.from({length:n}, (_,i)=>`<i style="--x:${(i*37)%100}vw;--d:${(i%7)*.08}s;--r:${i*47}deg;background:${cols[i%cols.length]}"></i>`).join("") + `<b>${esc(msg)}</b>`;
  document.body.appendChild(d); setTimeout(()=>d.remove(), big ? 3600 : 2400);
}
// the big button and the three tiles open the session
fcGo = function(where){
  if (where==="far"){ if (!S.start){ S.start = todayStr(); save(); } viewDay = currentDay(); setTab("today"); setTimeout(()=>{ const x = $("#farBox"); if (x) x.scrollIntoView({behavior:"smooth", block:"start"}); }, 150); return; }
  openSession(where==="near" ? "review" : where==="new" ? "repeat" : "");
};
// today's page gets a way into the session too
const _rtFs = renderToday;
renderToday = function(){ _rtFs.apply(this, arguments);
  const w = $("#view .wrap"); if (!w || !S.start || viewDay!==currentDay()) return;
  w.insertAdjacentHTML("afterbegin", `<button class="fc-go fs-entry" id="fsEntry">${ic("play")}<span>${S.done[viewDay] ? "راجع الورد في جلسة موجّهة" : "ابدأ الجلسة الموجّهة"}</span></button>`);
  $("#fsEntry").onclick = ()=>{ buzz(); openSession(); };
};

const _promFs = promoteAfter;
promoteAfter = function(p){ const r = _promFs.apply(this, arguments);
  for (const k of Object.keys(WW())){ const [s,a] = k.split(":"); if (+s===SUR && !W()[wkey(+a)]) delete WW()[k]; }
  return r; };
