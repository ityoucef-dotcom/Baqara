/* ----- الورد التالي: بعد إتمام ورد اليوم يمكن بدء الورد الذي بعده فوراً، فيتقدّم جدول الخطة يوماً ----- */
function aheadDay(){
  if (!S.start) return 0;
  const d = currentDay(); if (!S.done[d]) return 0;
  const f = firstUndone(); return f <= PLAN.length ? f : 0;
}
function goAhead(){
  const n = aheadDay(); if (!n) return;
  const shift = n - calDay();                       // كم يوماً نقدّم الجدول حتى يصير هذا الورد ورد اليوم
  if (shift > 0) S.start = addDays(noon(S.start), -shift);
  viewDay = n; save();
  if (typeof openSession === "function") openSession(); else setTab("today");
}
const _rhAhead = renderHifz;
renderHifz = function(){
  _rhAhead.apply(this, arguments);
  const go = $("#view .fc-go"); if (!go || $("#ahNext")) return;
  const n = aheadDay();
  if (n){
    const p = PLAN[n-1], what = p.type==="new" ? `${portionLabel(p)}` : "مراجعة وتثبيت";
    go.insertAdjacentHTML("afterend", `<button class="fc-go ah-next" id="ahNext">${ic("play")}<span>ابدأ الورد التالي<small>اليوم ${AR(n)} · ${esc(what)}</small></span></button>`);
    $("#ahNext").onclick = ()=>{ buzz(); goAhead(); };
  } else if (S.start && firstUndone() > PLAN.length && typeof hNext === "function" && typeof goNextSurah === "function"){
    const nx = hNext(); if (!nx) return;
    go.insertAdjacentHTML("afterend", `<button class="fc-go ah-next" id="ahNext">${ic("play")}<span>ابدأ السورة التالية<small>سورة ${QALL.surahs[nx].name} بالمقدار نفسه</small></span></button>`);
    $("#ahNext").onclick = ()=>{ buzz(); goNextSurah(nx); };
  }
};
