/* ----- ترتيب حفظ القرآن: البدء من البقرة نزولاً إلى الناس، أو من الناس صعوداً إلى البقرة ----- */
const HORDER = {
  baqarah: {t:"أبدأ من البقرة", s:"البقرة ثم آل عمران … حتى الناس", list:[...range(2,114), 1]},
  nas:     {t:"أبدأ من الناس", s:"الناس ثم الفلق … حتى البقرة", list:[...range(2,114).reverse(), 1]}
};
const hOrder = () => HORDER[S.prefs.hifzOrder] ? S.prefs.hifzOrder : "baqarah";
function hDone(n){ const p = surProgress(n); return !!(p && p.done); }
// the surah that comes after the current one in the chosen order and is not finished yet
function hNext(){
  const L = HORDER[hOrder()].list, i = L.indexOf(SUR);
  for (let k = 1; k <= L.length; k++){ const n = L[(i + k) % L.length]; if (n !== SUR && !hDone(n)) return n; }
  return null;
}
function hFirst(){ return HORDER[hOrder()].list.find(n=>!hDone(n)) || null; }
function orderHTML(){
  const o = hOrder(), nx = hNext();
  return `<section class="panel hord"><div class="ph"><span class="badge">${ic("compass")}</span><h2>من أين تبدأ حفظ القرآن؟</h2></div>
    <div class="paces">${Object.entries(HORDER).map(([k,v])=>`<button class="pace ${k===o?"on":""}" data-hord="${k}"><b>${v.t}</b><small>${v.s}</small></button>`).join("")}</div>
    ${nx?`<div class="spread" style="margin-top:10px"><span class="small muted">السورة التالية بعد ${DATA.name}: <b>سورة ${QALL.surahs[nx].name}</b></span>
      <button class="btn" data-hnext="${nx}">${ic("play")}افتح خطتها</button></div>`:""}
  </section>`;
}
function bindOrder(redraw){
  document.querySelectorAll("[data-hord]").forEach(b=>b.onclick=()=>{
    const was = hOrder(); S.prefs.hifzOrder = b.dataset.hord; save();
    // nothing memorised yet in the current surah: open the first surah of the chosen order
    const cur = S.sur[SUR], fresh = !cur || (!cur.start && !Object.keys(cur.done||{}).length);
    redraw();
    if (b.dataset.hord !== was || fresh){ const f = hFirst(); if (fresh && f && f !== SUR) openSurah(f); else toast(`الترتيب: ${HORDER[hOrder()].t}`); }
  });
  document.querySelectorAll("[data-hnext]").forEach(b=>b.onclick=()=>goNextSurah(+b.dataset.hnext));
}
function addOrder(redraw){ const w = $("#view .wrap"); if (!w || w.querySelector(".hord")) return; w.insertAdjacentHTML("afterbegin", orderHTML()); bindOrder(redraw); }
const _rsOrd = renderSurahs; renderSurahs = function(){ _rsOrd(); addOrder(renderSurahs); };
const _rpOrd = renderPlan;   renderPlan   = function(){ _rpOrd(); const w = $("#view .wrap"); if (!w || w.querySelector(".hord")) return; w.firstElementChild.insertAdjacentHTML("afterend", orderHTML()); bindOrder(renderPlan); };
// end of a surah: go straight to the next one in the chosen order
const _aarOrd = appAfterRender;
appAfterRender = function(){ _aarOrd();
  const b = document.querySelector(".fin [data-gotab='surahs']"); const nx = b && hNext();
  if (nx){ b.innerHTML = `${ic("play")}السورة التالية: ${QALL.surahs[nx].name}`; b.onclick = e=>{ e.stopImmediatePropagation(); goNextSurah(nx); }; }
};

/* next surah in the order: keep the same daily amount and start at once, no plan sheet */
function goNextSurah(n){
  if (!QALL.surahs[n]) return; buzz();
  const prev = (S.sur[SUR] && S.sur[SUR].pace) || defaultPace(n), pages = surInfo(n).pages;
  const fits = PACES.map(([p])=>p).filter(p=>p <= Math.max(0.5, pages));
  const pace = fits.includes(prev) ? prev : fits.filter(p=>p <= prev).pop() || fits[0];
  const x = S.sur[n], started = x && (x.start || Object.keys(x.done||{}).length);
  syncSur();
  if (!started) S.sur[n] = freshSur(pace);
  else if (x.closed) delete x.closed;
  useSurah(n); quiz = null;
  if (!S.start) S.start = todayStr();
  viewDay = currentDay(); resetModes(); buildTestOrder(PLAN[viewDay-1]);
  save(); closeSheet(); setTab("hifz");
  toast(`سورة ${DATA.name} بنفس خطتك: ${paceName(S.sur[n].pace)} يومياً`);
}
// a surah not started yet opens with your current daily amount already chosen
const _osOrd = openSurah;
openSurah = function(n, pace){
  const x = S.sur[n], started = x && (x.start || Object.keys(x.done||{}).length);
  if (!pace && !started && S.sur[SUR] && S.sur[SUR].pace && n !== SUR){
    const fits = PACES.map(([p])=>p).filter(p=>p <= Math.max(0.5, surInfo(n).pages)), cur = S.sur[SUR].pace;
    pace = fits.includes(cur) ? cur : fits.filter(p=>p <= cur).pop() || fits[0];
  }
  return _osOrd(n, pace);
};
