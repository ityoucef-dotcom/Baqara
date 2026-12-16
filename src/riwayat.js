/* ----- المصحف بروايات مختلفة: نصوص مجمع الملك فهد (KFGQPC) وخطوطها، تُحمَّل عند أول فتح وتبقى بدون إنترنت ----- */
const RIWAYAT = [["hafs","حفص","عن عاصم"],["warsh","ورش","عن نافع"],["qaloon","قالون","عن نافع"],["doori","الدوري","عن أبي عمرو"],
  ["soosi","السوسي","عن أبي عمرو"],["shouba","شعبة","عن عاصم"],["bazzi","البزي","عن ابن كثير"],["qumbul","قنبل","عن ابن كثير"]];
const riw = () => RIWAYAT.some(r=>r[0]===S.prefs.riwaya) ? S.prefs.riwaya : "hafs";
const riwName = id => { const r = RIWAYAT.find(x=>x[0]===id); return r[1] + " " + r[2]; };
const RW = {};
async function loadRiw(id){
  if (RW[id]) return RW[id];
  const r = await fetch(`data/riwayat/${id}.json`); if (!r.ok) throw new Error("load");
  const d = await r.json(); d.pages = {}; d.sur = {}; d.juz = {};
  for (const x of d.a){ (d.pages[x[2]] = d.pages[x[2]] || []).push(x); if (!d.sur[x[0]]) d.sur[x[0]] = {p:x[2], n:0}; d.sur[x[0]].n++; if (!d.juz[x[3]]) d.juz[x[3]] = x[2]; }
  d.basmIsVerse = d.a[0][4].includes(d.b);  // Kufi and Makki counts number the basmala of al-Fatiha
  try { const f = new FontFace("riw-" + id, `url(data/riwayat/${id}.woff2)`); await f.load(); document.fonts.add(f); } catch(e){}
  RW[id] = d; return d;
}
function riwPanel(){
  return `<section class="panel riwp"><div class="spread"><b>الرواية</b><span class="small muted">${riwName(riw())}</span></div>
    <div class="chips-x riwsel">${RIWAYAT.map(([k,n])=>`<button class="chip ${riw()===k?"on":""}" data-riw="${k}">${n}</button>`).join("")}</div></section>`;
}
function bindRiw(){ document.querySelectorAll("[data-riw]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); S.prefs.riwaya = b.dataset.riw; save(); renderMushaf(); }); }
function riwPageHTML(d, pg){
  let h = "";
  for (const [s,a,,,t] of d.pages[pg] || []){
    if (a===1){ h += `<div class="surah-band">سورة ${QALL.surahs[s].name}</div>`; if (s!==9 && !(s===1 && d.basmIsVerse)) h += `<div class="basm">${esc(d.b)}</div>`; }
    h += `<span class="v">${esc(t)}</span> `;
  }
  return h;
}
let riwView = "sur";
async function renderRiwMushaf(){
  const id = riw();
  $("#view").innerHTML = `<div class="wrap" style="gap:14px">${riwPanel()}<p class="small muted" id="riwLoad" style="text-align:center">جارٍ تحميل مصحف ${riwName(id)}…</p></div>`;
  bindRiw();
  let d; try { d = await loadRiw(id); } catch(e){ const l = $("#riwLoad"); if (l) l.textContent = "تعذّر تحميل هذه الرواية. تحتاج إلى الإنترنت أول مرة فقط."; return; }
  if (tab!=="mushaf" || riw()!==id) return;
  const last = (S.mqr||{})[id];
  $("#view").innerHTML = `<div class="wrap" style="gap:14px">${riwPanel()}
    <p class="small muted">نص مجمع الملك فهد لطباعة المصحف الشريف لرواية ${riwName(id)}، ويبقى محفوظاً في جهازك بعد أول فتح. البحث والتفسير والتلوين بأحكام التجويد في رواية حفص.</p>
    ${last?`<button class="hmemo" data-rp="${last}"><span class="hti" style="--hue:45">${ic("book")}</span><div><b>تابع القراءة</b><small>صفحة ${AR(last)}</small></div></button>`:""}
    <div><div class="seg" role="tablist"><button class="${riwView==="sur"?"on":""}" data-rv="sur">السور</button><button class="${riwView==="juz"?"on":""}" data-rv="juz">الأجزاء</button></div>
    <div class="mlist">${riwView==="sur" ? Array.from({length:114},(_,i)=>i+1).map(s=>`<button class="mrow" data-rp="${d.sur[s].p}"><span class="mn num">${AR(s)}</span><span class="mt"><b>${QALL.surahs[s].name}</b><small>${ayaN(d.sur[s].n)}</small></span><span class="small muted num">ص ${AR(d.sur[s].p)}</span></button>`).join("")
      : Object.keys(d.juz).map(Number).sort((x,y)=>x-y).map(j=>`<button class="mrow" data-rp="${d.juz[j]}"><span class="mn num">${AR(j)}</span><span class="mt"><b>الجزء ${AR(j)}</b></span><span class="small muted num">ص ${AR(d.juz[j])}</span></button>`).join("")}</div></div>
  </div>`;
  bindRiw();
  $("#view").onclick = e=>{ const v = e.target.closest("[data-rv]"); if (v){ riwView = v.dataset.rv; renderRiwMushaf(); return; }
    const b = e.target.closest("[data-rp]"); if (b){ buzz(); openRiwAt(d, +b.dataset.rp); } };
}
function openRiwAt(d, pg){
  const ov = document.createElement("div"); ov.className = "pgv khr mqr"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-label","المصحف، رواية " + riwName(d.r));
  ov.innerHTML = `<div class="pgv-h"><button class="btn icon ghost" id="rqX" aria-label="إغلاق">${ic("x")}</button><b id="rqL"></b>
      <button class="btn icon ghost" id="rqPrev" aria-label="الصفحة السابقة">${ic("next")}</button><button class="btn icon ghost" id="rqNext" aria-label="الصفحة التالية" style="transform:scaleX(-1)">${ic("next")}</button></div>
    <div class="mq-pg" id="rqPg"></div>`;
  document.body.appendChild(ov); document.body.classList.add("sheet-open");
  const box = ov.querySelector("#rqPg"), lab = ov.querySelector("#rqL"); let cur = pg;
  const show = (p, dir)=>{
    cur = Math.max(1, Math.min(604, p)); const first = (d.pages[cur]||[])[0] || [1,1,cur,1];
    box.innerHTML = `<div class="mushaf"><div class="mushaf-in"><div class="mq-top small muted"><span>سورة ${QALL.surahs[first[0]].name}</span><span>الجزء ${AR(first[3])}</span></div>
      <div class="qtext riwq" style="--qsize:${S.prefs.size}rem;--rf:'riw-${d.r}'">${riwPageHTML(d, cur)}</div><div class="pgno num">${AR(cur)}</div></div></div>`;
    if (dir){ box.classList.remove("in-l","in-r"); void box.offsetWidth; box.classList.add(dir>0?"in-l":"in-r"); }
    box.scrollTop = 0; lab.textContent = `${riwName(d.r)} · صفحة ${AR(cur)}`;
    S.mqr = S.mqr || {}; S.mqr[d.r] = cur; save();
  };
  show(pg);
  ov.querySelector("#rqX").onclick = ()=>{ ov.remove(); document.body.classList.remove("sheet-open"); if (tab==="mushaf") renderMushaf(); };
  ov.querySelector("#rqNext").onclick = ()=>show(cur+1, 1);
  ov.querySelector("#rqPrev").onclick = ()=>show(cur-1, -1);
  let x0 = null, y0 = 0;
  box.addEventListener("touchstart", e=>{ x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, {passive:true});
  box.addEventListener("touchend", e=>{ if (x0===null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)*1.5) show(cur + (dx>0 ? 1 : -1), dx>0 ? 1 : -1); }, {passive:true});
}
const _rmRiw = renderMushaf;
renderMushaf = function(){
  if (riw() !== "hafs") return renderRiwMushaf();
  _rmRiw(); const w = $("#view .wrap"); if (w && !w.querySelector(".riwp")){ w.insertAdjacentHTML("afterbegin", riwPanel()); bindRiw(); }
};
