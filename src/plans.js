/* ----- خطط الحفظ: أكثر من خطة مفتوحة، والتنقّل بينها، وإغلاق خطة وإعادة فتحها ----- */
function planStarted(n){ const x = S.sur[n]; return !!(x && (x.start || Object.keys(x.done||{}).length)); }
function plansOf(closed){ return Object.keys(S.sur||{}).map(Number).filter(n=>QALL.surahs[n] && (n===SUR || planStarted(n)) && !!(S.sur[n].closed) === closed); }
function planPct(n){ const p = surProgress(n); return p ? Math.round(p.pct*100) : 0; }
function switchPlan(n){
  if (n === SUR) return;
  syncSur(); S.sur[n].closed = false; useSurah(n); quiz = null;
  viewDay = currentDay(); resetModes(); if (PLAN[viewDay-1]) buildTestOrder(PLAN[viewDay-1]);
  save(); render(); toast(`انتقلت إلى خطة سورة ${DATA.name}`);
}
function closePlan(n){
  openSheet(`<h2 id="shTitle">إغلاق خطة سورة ${QALL.surahs[n].name}</h2>
    <p class="small muted">تُخفى الخطة من خططك المفتوحة ويبقى تقدّمك فيها محفوظاً، ويمكنك إعادة فتحها متى شئت.</p>
    <div class="row"><button class="btn primary" id="plCloseOk">${ic("check")}أغلق الخطة</button><button class="btn ghost" data-close>إلغاء</button></div>`);
  $("#plCloseOk").onclick = ()=>{
    syncSur(); S.sur[n].closed = true; closeSheet();
    if (n === SUR){ const next = plansOf(false).find(m=>m!==n);
      if (next){ S.sur[next].closed = false; useSurah(next); viewDay = currentDay(); resetModes(); if (PLAN[viewDay-1]) buildTestOrder(PLAN[viewDay-1]); save(); render(); toast(`أُغلقت الخطة، وانتقلت إلى سورة ${DATA.name}`); }
      else { save(); setTab("surahs"); toast("أُغلقت الخطة. اختر سورة لخطة جديدة"); } }
    else { save(); render(); toast("أُغلقت الخطة"); }
  };
}
function deletePlan(n){
  openSheet(`<h2 id="shTitle">حذف خطة سورة ${QALL.surahs[n].name}</h2>
    <p class="small muted">يُحذف تقدّمك في هذه السورة نهائياً ولا يمكن استرجاعه.</p>
    <div class="row"><button class="btn" id="plDelOk" style="color:var(--bad,#C0392B)">${ic("x")}احذف نهائياً</button><button class="btn ghost" data-close>إلغاء</button></div>`);
  $("#plDelOk").onclick = ()=>{ if (n === SUR) return; delete S.sur[n]; save(); closeSheet(); render(); toast("حُذفت الخطة"); };
}
function plansStrip(){
  const open = plansOf(false);
  return `<section class="panel plstrip"><div class="spread"><b>خططي</b><button class="linkbtn" data-gotab="plan">إدارة الخطط</button></div>
    <div class="chips-x">${open.map(n=>`<button class="chip ${n===SUR?"on":""}" data-plgo="${n}">${QALL.surahs[n].name} <span class="num">${AR(planPct(n))}٪</span></button>`).join("")}
    <button class="chip" data-gotab="surahs">${ic("plus")}خطة جديدة</button></div></section>`;
}
function plansPanel(){
  const open = plansOf(false), closed = plansOf(true);
  const row = (n, isClosed)=>`<div class="rev"><div><b>سورة ${QALL.surahs[n].name}</b>${n===SUR?` <span class="chip on">الحالية</span>`:""}<div class="small muted">${planStarted(n)?`أُنجز ${AR(planPct(n))}٪ · ${paceName(S.sur[n].pace)} يومياً`:"لم تبدأ بعد"}</div></div>
    <div class="row">${isClosed?`<button class="btn" data-plgo="${n}">أعد فتحها</button><button class="btn ghost" data-pldel="${n}">حذف</button>`
      : `${n!==SUR?`<button class="btn" data-plgo="${n}">افتحها</button>`:""}<button class="btn ghost" data-plclose="${n}">أغلق الخطة</button>`}</div></div>`;
  return `<section class="panel plpanel"><div class="ph"><span class="badge">${ic("book")}</span><h2>خططي المفتوحة</h2></div>
    <p class="small muted">يمكنك أن تحفظ أكثر من سورة في الوقت نفسه، لكل سورة خطتها وتقدّمها. اختر الخطة التي تعمل عليها اليوم.</p>
    <div style="display:grid;gap:8px">${open.map(n=>row(n,false)).join("")}</div>
    <div class="row" style="margin-top:10px"><button class="btn primary" data-gotab="surahs">${ic("plus")}افتح خطة جديدة</button></div>
    ${closed.length?`<details class="mhd" style="margin-top:10px"><summary>الخطط المغلقة (${AR(closed.length)})</summary><div style="display:grid;gap:8px">${closed.map(n=>row(n,true)).join("")}</div></details>`:""}
  </section>`;
}
function bindPlans(root){
  root.querySelectorAll("[data-plgo]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); switchPlan(+b.dataset.plgo); });
  root.querySelectorAll("[data-plclose]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); closePlan(+b.dataset.plclose); });
  root.querySelectorAll("[data-pldel]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); deletePlan(+b.dataset.pldel); });
  root.querySelectorAll(".plstrip [data-gotab], .plpanel [data-gotab]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); setTab(b.dataset.gotab); });
}
const _rtPlans = renderToday;
renderToday = function(){ _rtPlans.apply(this, arguments); const w = $("#view .wrap"); if (w && !w.querySelector(".plstrip")){ w.insertAdjacentHTML("afterbegin", plansStrip()); bindPlans(w.querySelector(".plstrip")); } };
const _rpPlans = renderPlan;
renderPlan = function(){ _rpPlans.apply(this, arguments); const w = $("#view .wrap"); if (w && !w.querySelector(".plpanel")){ w.insertAdjacentHTML("afterbegin", plansPanel()); bindPlans(w.querySelector(".plpanel")); } };
// opening a closed surah again from «السور» reopens its plan
const _osPlans = openSurah;
openSurah = function(n, pace){ if (S.sur[n]) S.sur[n].closed = false; return _osPlans(n, pace); };
