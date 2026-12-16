/* ----- التصميم المدمج (المرحلة ١): شاشة «اليوم» للحفظ، وشريط سفلي بثلاثة أزرار + المزيد ----- */
function fcPlan(){ return PLAN[currentDay()-1] || null; }
function fcCounts(){
  const p = fcPlan(), f = (typeof farToday==="function") ? farToday() : null;
  return {
    p,
    nNew: p && p.type==="new" ? p.verses.length : 0,
    nNear: p ? reviewsFor(p).length : 0,
    nFar: f && !f.done ? f.pick.length : 0,
    farDone: !!(f && f.done),
    weak: Object.keys(W()).length
  };
}
function fcGreet(){ const h = new Date().getHours(); return h < 12 ? "صباح الخير" : h < 18 ? "طاب يومك" : "مساء الخير"; }
function fcGo(where){
  if (!S.start){ S.start = todayStr(); viewDay = 1; save(); }
  else viewDay = currentDay();
  setTab("today");
  if (where) setTimeout(()=>{
    const el = where==="far" ? $("#farBox") : [...document.querySelectorAll("#view h2")].find(h=>/المراجعة المقررة|أوراد المراجعة/.test(h.textContent))?.closest("section");
    if (el) el.scrollIntoView({behavior:"smooth", block:"start"});
  }, 120);
}
function renderHifz(){
  const T = totals(), C = fcCounts(), p = C.p, day = currentDay();
  const pct = Math.round(T.verses / V.length * 100), doneToday = S.start && S.done[day];
  const what = !p ? "" : p.type==="new" ? `${portionLabel(p)} · ${ayaN(p.verses.length)}` : "يوم مراجعة وتثبيت";
  const btn = !S.start ? "ابدأ الحفظ من اليوم" : doneToday ? "راجع ورد اليوم" : "ابدأ حفظ اليوم";
  const tile = (k, n, unit, lab, extra="") => `<button class="fc-t ${extra}" data-fc="${k}"><b>${n ? AR(n) : "—"}</b><span>${n ? unit : lab}</span></button>`;
  const wrap = $("#view"); wrap.innerHTML = `<div class="wrap fc">
    <section class="fc-hero">
      <div class="fc-top"><span>${fcGreet()}</span><span class="fc-streak">${ic("flame")}${T.streak ? `${AR(T.streak)} ${T.streak===1?"يوم":T.streak<11?"أيام":"يوماً"} بلا انقطاع` : "ابدأ سلسلتك اليوم"}</span></div>
      <div class="fc-ring" style="--p:${pct}"><div><b>${AR(pct)}٪</b><span>سورة ${DATA.name}</span></div></div>
      <p class="fc-sub">${S.start ? `اليوم ${AR(day)} من ${AR(PLAN.length)} · ${what}` : `خطة ${AR(PLAN.length)} يوماً · ${paceName(S.sur[SUR].pace)} يومياً`}</p>
    </section>
    ${doneToday ? `<p class="fc-done">${ic("check")}أحسنت، أنهيت ورد اليوم. بارك الله في حفظك.</p>` : ""}
    <button class="fc-go ${doneToday?"soft":""}" id="fcGo">${ic("play")}<span>${btn}</span></button>
    <div class="fc-three">
      ${tile("new", C.nNew, C.nNew>2&&C.nNew<11?"آيات جديدة":"آية جديدة", "لا جديد اليوم")}
      ${tile("near", C.nNear, "مراجعة قريبة", "لا مراجعة قريبة")}
      ${tile("far", C.nFar, "مراجعة بعيدة", C.farDone ? "تمّت البعيدة" : "لا بعيدة بعد", C.farDone?"ok":"")}
    </div>
    ${C.weak ? `<button class="fc-weak" data-fc="near">${ic("target")}<span>${AR(C.weak)} ${C.weak<11&&C.weak>2?"مواضع":"موضعاً"} علّمتها للتثبيت تعود في المراجعة</span>${ic("next")}</button>` : ""}
    ${typeof plansStrip==="function" ? plansStrip() : ""}
    <button class="fc-more" data-gotab2="home">${ic("mosque")}<span>الصلاة والأذكار اليوم</span>${ic("next")}</button>
  </div>`;
  $("#fcGo").onclick = ()=>{ buzz(); fcGo(); };
  wrap.querySelectorAll("[data-fc]").forEach(b=>b.onclick = ()=>{ buzz(); const k = b.dataset.fc; fcGo(k==="new" ? "" : k); });
  wrap.querySelectorAll("[data-gotab2]").forEach(b=>b.onclick = ()=>{ buzz(); setTab(b.dataset.gotab2); });
  if (typeof bindPlans==="function") bindPlans(wrap);
}
const _rmFc = renderMethod;
renderMethod = function(){ if (tab==="hifz") return renderHifz(); _rmFc(); };
TAB_TITLE.hifz = "رفيق الحفظ"; TAB_TITLE.home = "الصلاة والأذكار"; TAB_TITLE.stats = "تقدّمي";
// bottom bar: three main buttons + «المزيد»
NAV_MAIN.splice(0, NAV_MAIN.length, ["hifz","اليوم","home"], ["mushaf","المصحف","quran"], ["stats","تقدّمي","chart"]);
NAV_ALL.splice(0, 0, ["hifz","اليوم","home"]);
{ const h = NAV_ALL.find(x=>x[0]==="home"); if (h) h[1] = "الصلاة والأذكار"; const s = NAV_ALL.find(x=>x[0]==="stats"); if (s) s[1] = "تقدّمي"; }
NAV_MORE.push(["today","ورد اليوم","book"], ["home","الصلاة والأذكار","mosque"]);
// the app opens on «اليوم»
if (!(location.hash||"").slice(1) || location.hash==="#hifz") tab = "hifz";
// «المزيد»: the hifz pages first
setTimeout(()=>{ const _omFc = openMore;
openMore = function(){
  _omFc();
  const b = $("#shBody"); if (!b) return;
  const L = [["today","ورد اليوم","book"],["surahs","سور الحفظ","list"],["plan","خطة الحفظ","cal"],["home","الصلاة والأذكار","mosque"]];
  b.querySelector("h2").insertAdjacentHTML("afterend", `<div class="mg"><h3 class="mg-h">الحفظ</h3><div class="tiles">${L.map(([k,n,i])=>`<button class="tile ${tab===k?"on":""}" data-go3="${k}"><span class="ti">${ic(i)}</span>${n}</button>`).join("")}</div></div>`);
  b.querySelectorAll("[data-go3]").forEach(x=>x.onclick = ()=>{ closeSheet(); setTab(x.dataset.go3); });
  // these two now sit in the group above or in the bottom bar
  b.querySelectorAll('[data-go2="surahs"],[data-go2="plan"],[data-go2="stats"]').forEach(x=>x.remove());
}; }, 0);
const _aarFc = appAfterRender;
appAfterRender = function(){ _aarFc(); document.body.dataset.tab = tab; const ps = $("#pstrip"); if (ps && tab==="hifz") ps.hidden = true; };
// computer: the same three pages + «المزيد» across the top, instead of every page at once
renderNav = function(){
  const el = $("#tabs"); if (!el) return;
  const more = !NAV_MAIN.some(([k])=>k===tab);
  el.innerHTML = NAV_MAIN.map(([k,n,i])=>`<button class="tab" role="tab" data-tab="${k}" aria-selected="${tab===k}">${ic(i)}<span class="tl">${n}</span></button>`).join("")
    + `<button class="tab" role="tab" id="tabMore" aria-selected="${more}">${ic("grid")}<span class="tl">المزيد</span></button>`;
  el.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
  $("#tabMore").onclick = ()=>openMore();
};
