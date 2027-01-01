/* ----- افهم ثم احفظ: التفسير ومعاني الكلمات والحروف قبل الحفظ، والخريطة الذهنية لكل سورة -----
   Data: fahm/NNN.json (tools/build_fahm.py). The verse meaning comes from tafsir/NNN.json (Al-Mukhtasar), as in the verse tools.
   Adds a first step «افهم» to the guided session for new portions (S.prefs.fahm, on by default),
   and a full-screen mind map of the surah (#fhmOv). */
const FHM = {c:{}, v:"taf", open:new Set(), shut:new Set(), all:false};
const FHM_SRC = `المعنى: المختصر في تفسير القرآن الكريم (مركز تفسير). معاني الكلمات: الميسّر في غريب القرآن. كل كلمة وحرف: تحليل كلمات القرآن. الإعراب: الإعراب الميسّر. التفسير المفصّل: تفسير السعدي (تيسير الكريم الرحمن). نُقلت النصوص كما هي من منشورات Quran.com. عناوين الخريطة تلخيص لموضوعات الآيات وليست تفسيراً.`;
function fhmLoad(s){
  if (!FHM.c[s]) FHM.c[s] = fetch(`fahm/${pad3(s)}.json`).then(r=>{ if (!r.ok) throw 0; return r.json(); }).catch(e=>{ delete FHM.c[s]; throw e; });
  return FHM.c[s];
}
const fhmOn = () => S.prefs.fahm !== false;
function fhmDone(){ return S.fhmDone || (S.fhmDone = {}); }
const fhmKey = p => SUR + ":" + (fsVerses(p)[0]||0) + "-" + (fsVerses(p).slice(-1)[0]||0);
const fhmRange = (a, b) => a===b ? `الآية ${AR(a)}` : `الآيات ${AR(a)}–${AR(b)}`;
/* Saadi writes verse numbers as {6} or {8 ـ 9} and quotes the Quran in {…} */
function fhmSaadi(t){
  return t.split(/\n\s*\n/).map(par=>`<p>${esc(par.trim()).replace(/\{(\d+(?:\s*[ـ-]\s*\d+)?)\}/g, (m,n)=>`<span class="fhm-an">${AR(n.replace(/\s+/g,""))}</span>`).replace(/\{([^{}]+)\}/g, (m,q)=>`<span class="fhm-qq">﴿${q}﴾</span>`)}</p>`).join("");
}
function fhmWords(a){ const w = V[a-1].w.filter(x=>!isMark(x)).map(fsPlain); return w; }
function fhmLeaf(a){ const w = fhmWords(a), head = w.slice(0, Math.min(3, w.length)).join(" "), tail = w.length > 4 ? w[w.length-1] : "";
  return `<button class="mm-leaf" data-mma="${a}"><i>${AR(a)}</i><span>﴿${head}${tail ? ` … <b>${tail}</b>` : ""}﴾</span></button>`; }

/* ---- one verse: meaning, words, every word and letter, i'rab, detailed tafsir ---- */
function fhmVerse(a, d, muk, saadiShown){
  const g = d.g[a-1], t = d.t[a-1], ir = d.i[a-1];
  const sa = d.s.find(x=>a>=x[0] && a<=x[1]);
  let saHTML = "";
  if (sa && !saadiShown.has(sa)){ saadiShown.add(sa);
    saHTML = `<details class="fhm-d"><summary>${ic("book")}التفسير المفصّل (السعدي) · ${fhmRange(sa[0], sa[1])}</summary><div class="fhm-sa">${fhmSaadi(sa[2])}</div></details>`; }
  return `<article class="fhm-v" id="fhmV${a}">
    <div class="fhm-q qtext">${fsVerseHTML(a)}</div>
    ${muk ? `<section class="fhm-s"><h4>${ic("book")}المعنى</h4><p class="fhm-m">${esc(muk)}</p></section>` : ""}
    ${g ? `<section class="fhm-s"><h4>${ic("key")}معاني الكلمات</h4><dl class="fhm-g">${g.map(([w,m])=>`<div>${w ? `<dt>${esc(w)}</dt>` : ""}<dd>${esc(m)}</dd></div>`).join("")}</dl></section>` : ""}
    ${t ? `<section class="fhm-s"><h4>${ic("eye")}كل كلمة وحرف</h4><div class="fhm-t">${t.map(wd=>`<span class="fhm-w">${wd.map(([p,w])=>`<span class="fhm-p"><b>${esc(p)}</b><small>${esc(w)}</small></span>`).join("")}</span>`).join("")}</div></section>` : ""}
    ${ir ? `<details class="fhm-d"><summary>${ic("quote")}الإعراب</summary><dl class="fhm-g fhm-i">${ir.map(([w,m])=>`<div>${w ? `<dt>${esc(w)}</dt>` : ""}<dd>${esc(m)}</dd></div>`).join("")}</dl></details>` : ""}
    ${saHTML}
  </article>`;
}
async function fhmTafsir(vs){
  const d = await fhmLoad(SUR);
  const muk = await Promise.all(vs.map(a=>tafsirOf(SUR, a).catch(()=>"")));
  const shown = new Set();
  return `<nav class="fhm-jump">${vs.map(a=>`<button data-fhj="${a}">${AR(a)}</button>`).join("")}</nav>`
    + vs.map((a,i)=>fhmVerse(a, d, muk[i], shown)).join("") + `<p class="fhm-src">${FHM_SRC}</p>`;
}

/* ---- the mind map: the surah in the middle, its topics as branches, every verse as a leaf (how it starts … how it ends) ---- */
function fhmMap(d, lo, hi, full){
  const n = V.length, th = d.th;
  return `<div class="mm">
    <div class="mm-root"><b>سورة ${DATA.name}</b><small>${AR(n)} آية · ${AR(th.length)} ${th.length>2&&th.length<11?"موضوعات":"موضوعاً"}</small></div>
    <ol class="mm-list">${th.map(([a,b,title],k)=>{
      const cur = lo && a<=hi && b>=lo, open = FHM.all || FHM.open.has(k) || (cur && !FHM.shut.has(k));
      const leaves = []; for (let x=a; x<=b; x++) leaves.push(fhmLeaf(x));
      return `<li class="mm-br c${k%6}${cur?" cur":""}${open?" open":""}" data-mmk="${k}">
        <button class="mm-node" data-mmt="${k}" aria-expanded="${open}"><span class="mm-n">${AR(k+1)}</span><span class="mm-tt"><b>${esc(title)}</b><small>${fhmRange(a,b)}${cur?" · ورد اليوم":""}</small></span>${ic("next","mm-ch")}</button>
        ${open ? `<div class="mm-leaves">${leaves.join("")}</div>` : ""}
        ${k < th.length-1 ? `<span class="mm-link" aria-hidden="true">ثم</span>` : ""}
      </li>`; }).join("")}</ol>
    <p class="fhm-src">الأغصان موضوعات السورة بالترتيب، والأوراق آياتها: بداية كل آية ونهايتها. اربط كل آية بما بعدها، وكل موضوع بالذي يليه، فيسهل استحضار الترتيب. المس آية لتقرأ معناها.</p>
  </div>`;
}
function fhmBindMap(box, d, lo, hi, full, rerender){
  box.querySelectorAll("[data-mmt]").forEach(b=>b.onclick = ()=>{ buzz(); const k = +b.dataset.mmt, li = b.closest(".mm-br");
    if (li.classList.contains("open")){ FHM.open.delete(k); FHM.shut.add(k); if (FHM.all){ FHM.all = false; box.querySelectorAll(".mm-br.open").forEach(x=>{ if (+x.dataset.mmk!==k) FHM.open.add(+x.dataset.mmk); }); } } else { FHM.open.add(k); FHM.shut.delete(k); }
    rerender(); });
  box.querySelectorAll("[data-mma]").forEach(b=>b.onclick = ()=>{ buzz(); fhmVerseSheet(+b.dataset.mma); });
}
async function fhmVerseSheet(a){
  openSheet(`<div class="fhm-sheet"><h3>سورة ${DATA.name} · ${fhmRange(a,a)}</h3><div class="fhm-q qtext">${fsVerseHTML(a)}</div><div id="fhmSh"><p class="small muted">جارٍ التحميل…</p></div></div>`);
  try { const d = await fhmLoad(SUR), m = await tafsirOf(SUR, a).catch(()=>""), g = d.g[a-1];
    const e = $("#fhmSh"); if (e) e.innerHTML = `${m ? `<section class="fhm-s"><h4>${ic("book")}المعنى</h4><p class="fhm-m">${esc(m)}</p></section>` : ""}
      ${g ? `<section class="fhm-s"><h4>${ic("key")}معاني الكلمات</h4><dl class="fhm-g">${g.map(([w,mm])=>`<div>${w ? `<dt>${esc(w)}</dt>` : ""}<dd>${esc(mm)}</dd></div>`).join("")}</dl></section>` : ""}`;
  } catch(err){ const e = $("#fhmSh"); if (e) e.innerHTML = `<p class="small muted">يحتاج اتصالاً بالإنترنت أول مرة.</p>`; }
}

/* ---- the «افهم» step of the guided session ---- */
FS_STEPS.fahm = ["افهم", "book"];
function fhmBody(){
  return `<div class="fhm-tabs" role="tablist"><button class="${FHM.v==="taf"?"on":""}" data-fhv="taf">${ic("book")}التفسير والكلمات</button><button class="${FHM.v==="map"?"on":""}" data-fhv="map">${ic("compass")}الخريطة الذهنية</button></div>
    <p class="fs-hint">${FHM.v==="taf" ? "قبل أن تحفظ: اقرأ معنى كل آية ومعاني كلماتها وما تدلّ عليه حروفها. ما تفهمه يثبت في حفظك." : "هذه خريطة السورة: موضوعاتها بالترتيب وآيات كل موضوع. موضوع ورد اليوم مفتوح."}</p>
    <div id="fhmBox" class="fhm-box"><p class="fhm-wait">جارٍ تحميل التفسير…</p></div>`;
}
async function fhmFill(){
  const box = $("#fhmBox"); if (!box || FS.steps[FS.step]!=="fahm") return;
  const vs = fsVerses(FS.p), want = FHM.v;
  try {
    if (want==="taf"){ const h = await fhmTafsir(vs); if (FHM.v!==want || !$("#fhmBox")) return; box.innerHTML = h;
      box.querySelectorAll("[data-fhj]").forEach(b=>b.onclick = ()=>{ buzz(); const e = $("#fhmV"+b.dataset.fhj); if (e) e.scrollIntoView({behavior:"smooth", block:"start"}); }); }
    else { const d = await fhmLoad(SUR); if (FHM.v!==want || !$("#fhmBox")) return;
      const draw = ()=>{ box.innerHTML = fhmMap(d, vs[0], vs[vs.length-1], false); fhmBindMap(box, d, vs[0], vs[vs.length-1], false, draw); };
      draw(); const c = box.querySelector(".mm-br.cur"); if (c) setTimeout(()=>c.scrollIntoView({block:"center"}), 60); }
  } catch(err){ if ($("#fhmBox")) box.innerHTML = `<p class="fhm-wait">تعذّر تحميل التفسير. يحتاج اتصالاً بالإنترنت أول مرة، ثم يبقى محفوظاً.</p>`; }
}
const _fhmBody = fsBody;
fsBody = function(){ return FS.steps[FS.step]==="fahm" ? fhmBody() : _fhmBody.apply(this, arguments); };
const _fhmFoot = fsFoot;
fsFoot = function(){
  if (FS.steps[FS.step]!=="fahm") return _fhmFoot.apply(this, arguments);
  return `<div class="fs-opts"><button class="fs-chip ${fhmOn()?"on":""}" id="fhmPref" aria-pressed="${fhmOn()}">${ic("book")}«افهم» قبل كل ورد</button></div>
    <div class="fs-ctl"><span></span><span class="fs-cnt">${AR(fsVerses(FS.p).length)} ${fsVerses(FS.p).length>2&&fsVerses(FS.p).length<11?"آيات":"آية"}</span><button class="fs-pri" id="fhmGo">فهمت، احفظ ›</button></div>`;
};
const _fhmBindFoot = fsBindFoot;
fsBindFoot = function(){ _fhmBindFoot.apply(this, arguments);
  const go = $("#fhmGo"); if (go) go.onclick = ()=>{ buzz(); fhmDone()[fhmKey(FS.p)] = todayStr(); save(); fsGo(FS.step+1); };
  const pf = $("#fhmPref"); if (pf) pf.onclick = ()=>{ buzz(); S.prefs.fahm = !fhmOn(); save(); toast(fhmOn() ? "ستبدأ كل ورد جديد بقراءة تفسيره" : "لن تظهر خطوة «افهم» تلقائياً. تجدها في أعلى الجلسة"); fsUI(); };
};
const _fhmBind = fsBind;
fsBind = function(){ _fhmBind.apply(this, arguments);
  if (FS.steps[FS.step]!=="fahm") return;
  document.querySelectorAll("#fcS [data-fhv]").forEach(b=>b.onclick = ()=>{ buzz(); FHM.v = b.dataset.fhv; fsRender(); });
  fhmFill();
};
const _fhmSave = fsSave;
fsSave = function(){ _fhmSave.apply(this, arguments); if (S.fsess) { S.fsess.f = FS.steps[0]==="fahm" ? 1 : 0; save(); } };
/* the session: «افهم» comes first for a new portion (always in the list, opened first until you have read it) */
openSession = function(start){
  if (!S.start){ S.start = todayStr(); save(); }
  const day = currentDay(), p = PLAN[day-1]; if (!p) return setTab("today");
  viewDay = day;
  FS.p = p;
  const base = p.type==="new" ? ["listen","repeat","test","review"] : ["listen","test","review"];
  FS.steps = p.type==="new" ? ["fahm", ...base] : base;
  const has = FS.steps[0]==="fahm", read = has && fhmDone()[fhmKey(p)];
  const r = S.fsess && S.fsess.s===SUR && S.fsess.day===day ? S.fsess : null;
  const rstep = r ? (r.step||0) + (has && !r.f ? 1 : 0) : 0;
  let step = start ? Math.max(0, FS.steps.indexOf(start)) : r ? Math.min(rstep, FS.steps.length-1) : 0;
  if (has && !start && !r && (read || !fhmOn())) step = 1;              // already read it, or chose not to see it first
  if (has && fhmOn() && !read && (start==="repeat" || start==="listen")) step = 0;   // the meaning before the memorising
  FS.step = step;
  FS.i = r && !start ? Math.min(r.i||0, fsVerses(p).length-1) : 0; FS.lvl = (r && r.lvl) || FS.lvl;
  FS.k = 0; FS.mode = ""; FS.seen = new Set(); FS.rv = new Set(); FHM.v = "taf"; FHM.open = new Set(); FHM.shut = new Set(); FHM.all = false;
  fsSave(); fsRender();
  document.addEventListener("keydown", fsKeys);
};

/* ---- the mind map on its own (from the memorising page) ---- */
function fhmOpenMap(){
  FHM.open = new Set(); FHM.shut = new Set(); FHM.all = false;
  let o = $("#fhmOv");
  if (!o){ document.body.insertAdjacentHTML("beforeend", `<div id="fhmOv" class="fs fhm-ov" role="dialog" aria-modal="true" aria-labelledby="fhmTitle"></div>`); o = $("#fhmOv"); }
  const p = S.start ? PLAN[currentDay()-1] : null, vs = p && p.type==="new" ? fsVerses(p) : [];
  const lo = vs[0] || 0, hi = vs[vs.length-1] || 0;
  o.innerHTML = `<header class="fs-h"><button class="fs-x" id="fhmX" aria-label="إغلاق">${ic("x")}</button>
      <div class="fs-tt"><b id="fhmTitle">الخريطة الذهنية</b><small>سورة ${DATA.name}</small></div>
      <div class="fs-sz"><button id="fhmAll" aria-label="افتح الكل">${ic("eye")}</button></div></header>
    <main class="fs-b" id="fhmMB"><p class="fhm-wait">جارٍ تحميل الخريطة…</p></main>`;
  document.body.classList.add("fs-open");
  const close = ()=>{ o.remove(); document.body.classList.remove("fs-open"); document.removeEventListener("keydown", key); };
  const key = e=>{ if (e.key==="Escape" && (!$("#sheet") || $("#sheet").hidden)) close(); };
  document.addEventListener("keydown", key);
  $("#fhmX").onclick = ()=>{ buzz(); close(); };
  fhmLoad(SUR).then(d=>{
    const box = $("#fhmMB"); if (!box) return;
    const draw = ()=>{ box.innerHTML = fhmMap(d, lo, hi, true); fhmBindMap(box, d, lo, hi, true, draw); };
    $("#fhmAll").onclick = ()=>{ buzz(); FHM.all = !FHM.all; if (!FHM.all){ FHM.open = new Set(); d.th.forEach((x,k)=>FHM.shut.add(k)); } else FHM.shut = new Set(); draw(); };
    draw(); const c = box.querySelector(".mm-br.cur"); if (c) setTimeout(()=>c.scrollIntoView({block:"center"}), 60);
  }).catch(()=>{ const box = $("#fhmMB"); if (box) box.innerHTML = `<p class="fhm-wait">تعذّر تحميل الخريطة. تحتاج اتصالاً بالإنترنت أول مرة.</p>`; });
}
const _rhFhm = renderHifz;
renderHifz = function(){ const r = _rhFhm.apply(this, arguments);
  try { const go = $("#fcGo"); if (go && !$("#fhmEntry")){
    const p = S.start ? PLAN[currentDay()-1] : null, isNew = !p || p.type==="new";
    go.insertAdjacentHTML("afterend", `<div class="fhm-entry" id="fhmEntry">
      ${isNew ? `<button id="fhmUnd">${ic("book")}<span><b>افهم قبل أن تحفظ</b><small>تفسير ورد اليوم ومعاني كلماته وحروفه</small></span></button>` : ""}
      <button id="fhmMapB">${ic("compass")}<span><b>الخريطة الذهنية</b><small>موضوعات سورة ${DATA.name} وآياتها</small></span></button></div>`);
    const u = $("#fhmUnd"); if (u) u.onclick = ()=>{ buzz(); openSession("fahm"); };
    $("#fhmMapB").onclick = ()=>{ buzz(); fhmOpenMap(); };
  } } catch(e){ console.error(e); }
  return r; };
