/* ----- المرحلة ٤: تذكيرات (ذكر عشوائي، الضحى، الملك، الأحبة، الصلاة على النبي يوم الجمعة)، عدّاد الصلاة على النبي،
   حفظ الأذكار، مراجعة ٣ آيات بعد أذكار الصباح، الحلقة اليومية، ورد الطريق، وضع التدبر ----- */
// أسماء كل السور (كانت القائمة الأصلية تحوي سور البرنامج الأولى فقط)
for (const n in QALL.surahs) if (!SURAH_NAMES[n] && QALL.surahs[n].name) SURAH_NAMES[n] = QALL.surahs[n].name;
AX_LIST.push(
  ["xy","تذكيرات الذكر","bell","ذكر خلال اليوم، الضحى، الملك، الأحبة"],
  ["xs","الصلاة على النبي ﷺ","heart","هدف يوم الجمعة وعدّاده"],
  ["xw","احفظ الأذكار","pen","إخفاء الكلمات واختبار نفسك"],
  ["xv","ورد الطريق","car","دعاء الركوب ثم أذكار الصباح ثم مراجعة محفوظك"],
  ["xj","وضع التدبّر","book","آية في كل صفحة مع تفسيرها وتلاوتها"]);
Object.assign(AX_KIND_NAME, {xv:"ورد الطريق"});
AX_SRC.xv = "road"; AX_G.xv = {}; AX_INTRO.xv = "للسيارة: يُقرأ كل شيء صوتاً متتابعاً، فلا تحتاج إلى النظر إلى الهاتف.";

/* ---- التذكيرات ---- */
const AX4_REM = [
  ["rnd","ذكر خلال اليوم","مرتين: بين الظهر والعصر، وبعد العشاء بنصف ساعة"],
  ["duha","صلاة الضحى","في منتصف ما بين الشروق والظهر"],
  ["mulk","سورة الملك قبل النوم","بعد العشاء بساعة ونصف"],
  ["loved","الدعاء لأحبائك","بعد العصر بنصف ساعة، إن أضفت أسماءهم"],
  ["sal","الصلاة على النبي ﷺ يوم الجمعة","بعد الظهر بساعة، مع هدفك"]];
function ax4P(){ const p = WP(); p.ax4 = p.ax4 || {rnd:1, duha:1, mulk:1, loved:1, sal:1}; return p.ax4; }
function ax4Times(d){
  const t = dayTimes(d), mid = (a, b) => new Date((a.getTime()+b.getTime())/2), M = 60000, P = ax4P(), out = [];
  if (P.rnd){ out.push(["rnd1", mid(t.dhuhr, t.asr)]); out.push(["rnd2", new Date(t.isha.getTime()+30*M)]); }
  if (P.duha) out.push(["duha", mid(t.sunrise, t.dhuhr)]);
  if (P.mulk) out.push(["mulk", new Date(t.isha.getTime()+90*M)]);
  if (P.loved && (S.loved||[]).length) out.push(["loved", new Date(t.asr.getTime()+30*M)]);
  if (P.sal && d.getDay()===5) out.push(["sal", new Date(t.dhuhr.getTime()+60*M)]);
  return out;
}
const AX4_RND = () => [...(ADHKAR.xa||[]), ...(ADHKAR.xd||[])].filter(x=>x.t && x.t.length < 260);
function ax4Rnd(now, k){ const L = AX4_RND(); if (!L.length) return null; const doy = Math.floor((now - new Date(now.getFullYear(),0,0))/864e5); return L[(doy*2 + (k==="rnd2"?1:0)) % L.length]; }
function ax4Msg(k, now){
  const sal = ax4Sal();
  switch (k){
    case "rnd1": case "rnd2": { const x = ax4Rnd(now, k); return {t:"ذكر الله", d:x ? x.t.replace(/<[^>]+>/g,"") : "سبحان الله وبحمده، سبحان الله العظيم", go:"xa"}; }
    case "duha": return {t:"صلاة الضحى", d:"«يصبح على كل سُلامى من أحدكم صدقة… ويجزئ من ذلك ركعتان يركعهما من الضحى». رواه مسلم (720). و«صلاة الأوّابين حين ترمض الفصال». رواه مسلم (748)"};
    case "mulk": return {t:"سورة الملك قبل النوم", d:"«إن سورة من القرآن ثلاثون آية شفعت لرجل حتى غُفر له، وهي: تبارك الذي بيده الملك». رواه الترمذي (2891) وحسّنه الألباني", mulk:true};
    case "loved": return {t:"ادعُ لأحبائك", d:"«ما من عبد مسلم يدعو لأخيه بظهر الغيب إلا قال الملك: ولك بمثل». رواه مسلم (2732)", go:"xl"};
    case "sal": return {t:"الصلاة على النبي ﷺ", d:`«إن من أفضل أيامكم يوم الجمعة… فأكثروا عليّ من الصلاة فيه». رواه أبو داود (1047) وصححه الألباني. هدفك اليوم ${AR(sal.goal)}، صليت ${AR(sal.today)}`, go:"xs"};
  }
}
const _reAX4 = reminderEvents;
reminderEvents = function(days){
  const ev = _reAX4.apply(this, arguments), now = new Date();
  for (let i=0; i<days; i++){ const d = shiftDay(now, i); d.setHours(12,0,0,0);
    for (const [k, at] of ax4Times(d)) if (at >= now){ const m = ax4Msg(k, at); ev.push({key:"ax4-"+k, group:"adhkar", at, mins:20, title:m.t, desc:m.d, pre:0}); } }
  return ev.sort((a,b)=>a.at-b.at);
};
const _wtAX4 = worshipTick;
worshipTick = function(now){
  _wtAX4.apply(this, arguments);
  for (const [k, at] of ax4Times(now)){
    if (now < at || now - at > 30*60000 || wasFired("ax4_"+k)) continue;
    if (k==="sal" && ax4Sal().today >= ax4Sal().goal) continue;
    markFired("ax4_"+k); const m = ax4Msg(k, now);
    const acts = m.mulk ? [{t:"اقرأ سورة الملك", cls:"primary", ic:"quran", fn:()=>openMushafAt(QALL.surahs[67].verses[0].p, "67:1")}] : m.go ? [{t:"افتح", cls:"primary", ic:"beads", fn:()=>{ adkTab = m.go; setTab("adhkar"); }}] : [];
    showAlert({kind:"adhkar", title:m.t, body:esc(m.d), until:at.getTime()+90*60000, actions:[...acts, {t:k==="duha"?"صلّيتها":"لاحقاً"}]});
    break;
  }
};
function axRemPage(){
  const P = ax4P(), t = ax4Times(new Date());
  const at = k => { const x = t.find(y=>y[0]===k || y[0]===k+"1"); return x ? ` · اليوم ${hm(x[1])}` : ""; };
  axWrap("تذكيرات الذكر", "bell", `${axBack}
    <p class="small muted">تظهر التذكيرات والبرنامج مفتوح، وفي تطبيق الهاتف تصل إشعاراً والبرنامج مغلق. الأوقات تتبع مواقيت مدينتك.</p>
    <div class="ax-rem">${AX4_REM.map(([k,n,d])=>`<button class="ax-rr ${P[k]?"on":""}" data-rem="${k}" aria-pressed="${!!P[k]}"><span class="ax-sw"></span><span><b>${n}</b><small>${d}${P[k]?at(k):""}</small></span></button>`).join("")}</div>
    <button class="btn" id="remTest">${ic("bell")}جرّب تذكيراً الآن</button>`);
  $("#view").querySelectorAll("[data-rem]").forEach(b=>b.onclick = ()=>{ buzz(); P[b.dataset.rem] = P[b.dataset.rem] ? 0 : 1; save(); try { nativeSchedule(true); } catch(e){} axRemPage(); });
  $("#remTest").onclick = ()=>{ const m = ax4Msg("rnd1", new Date()); showAlert({kind:"adhkar", title:m.t, body:esc(m.d), actions:[{t:"جزاك الله خيراً", cls:"primary"}]}); };
}

/* ---- الصلاة على النبي ﷺ ---- */
function ax4Sal(){ S.sal = S.sal || {goal:100, day:{}}; const d = todayStr(); return {goal:S.sal.goal, today:S.sal.day[d]||0, s:S.sal}; }
const AX4_SAL_TXT = "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ";
function axSalPage(){
  const z = ax4Sal(), now = new Date(), fri = now.getDay()===5, pct = Math.min(100, Math.round(z.today/z.goal*100));
  const wk = []; for (let i=6;i>=0;i--){ const x = new Date(); x.setDate(x.getDate()-i); const k = x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0"), n = z.s.day[k]||0;
    wk.push(`<div class="plw"><i style="--h:${Math.min(100,n/z.goal*100)}%" class="${n>=z.goal?"full":""}"></i><span class="num">${AR(n)}</span><small>${x.toLocaleDateString("ar",{weekday:"short"})}</small></div>`); }
  axWrap("الصلاة على النبي ﷺ", "heart", `${axBack}
    <p class="small muted">${fri ? "اليوم الجمعة، فأكثر من الصلاة على النبي ﷺ." : "يُستحب الإكثار منها كل يوم، وآكدها يوم الجمعة وليلتها."} «من صلى عليّ واحدة صلى الله عليه عشراً». رواه مسلم (408)</p>
    <div class="ax-sal"><button class="ax-salb" id="salTap" style="--p:${pct}"><b class="num">${AR(z.today)}</b><small>من ${AR(z.goal)}</small></button>
      <div class="ax-salt">${AX4_SAL_TXT}<small>رواه البخاري (3370). ويكفي: اللهم صلّ وسلّم على نبينا محمد</small></div></div>
    <div class="row ax-salg"><span class="small">هدفي:</span>${[100,300,500,1000].map(g=>`<button class="chip ${z.goal===g?"on":""}" data-salg="${g}">${AR(g)}</button>`).join("")}<button class="chip" id="salUndo">${ic("reset")}تراجع</button></div>
    <div class="plweek" aria-label="آخر ٧ أيام">${wk.join("")}</div>`);
  $("#salTap").onclick = ()=>{ const d = todayStr(); z.s.day[d] = (z.s.day[d]||0) + 1; logAdd("salawat",1); save();
    const n = z.s.day[d]; try { navigator.vibrate && navigator.vibrate(n===z.goal ? [40,50,40] : 10); } catch(e){}
    if (n===z.goal) toast("بلغت هدفك، صلى الله عليه وسلم"); const b = $("#salTap"); b.querySelector("b").textContent = AR(n); b.style.setProperty("--p", Math.min(100, Math.round(n/z.goal*100))); };
  $("#salUndo").onclick = ()=>{ const d = todayStr(); if (z.s.day[d]) z.s.day[d]--; save(); axSalPage(); };
  $("#view").querySelectorAll("[data-salg]").forEach(b=>b.onclick = ()=>{ z.s.goal = +b.dataset.salg; save(); axSalPage(); });
}

/* ---- حفظ الأذكار ---- */
const AX4_MEM_L = [["m","أذكار الصباح"],["e","أذكار المساء"],["y","اليوم والليلة"],["xa","التسابيح"],["xc","أدعية شاملة"]];
let axMemK = "m", axMemI = 0, axMemLv = 1;
const axMemKey = (k, x) => k+"|"+(x.n || (x.t||"").slice(0,30));
function axMemWords(x){ return axPlain(x).trim().split(" ").filter(Boolean); }
function axMemPage(){
  S.memA = S.memA || {};
  const L = (ADHKAR[axMemK]||[]).filter(x=>!x.q || x.q.length<=3), x = L[axMemI] || L[0];
  if (!x){ axMemI = 0; return; }
  const W = axMemWords(x), key = axMemKey(axMemK, x), lvl = S.memA[key]||0, mastered = L.filter(y=>(S.memA[axMemKey(axMemK,y)]||0)>=3).length;
  const hide = (w, i) => axMemLv===0 ? false : axMemLv===1 ? i%3===1 : axMemLv===2 ? true : true;
  const cell = (w, i) => !hide(w,i) ? `<span>${w}</span>` : axMemLv===2 ? `<button class="ax-mw" data-mw="${i}" data-w="${esc(w)}">${w.replace(/^(\S)\S*/, (m,a)=>a+"…")}</button>` : `<button class="ax-mw" data-mw="${i}" data-w="${esc(w)}">${"ـ".repeat(Math.min(6, Math.max(2, w.length-2)))}</button>`;
  axWrap("احفظ الأذكار", "pen", `${axBack}
    <div class="seg ax-memseg">${AX4_MEM_L.map(([k,n])=>`<button class="${k===axMemK?"on":""}" data-mk="${k}">${n}</button>`).join("")}</div>
    <p class="small muted">أتقنت <b class="num">${AR(mastered)}</b> من <span class="num">${AR(L.length)}</span>. اقرأ الذكر، ثم أخفِ كلماته تدريجياً وسمّعه من حفظك، واضغط الكلمة المخفية لتراها.</p>
    <div class="ax-memnav"><button class="chip" data-mi="-1" aria-label="السابق">${ic("prev")}</button><b>${x.n||"ذكر"} <small class="num">${AR(axMemI+1)}/${AR(L.length)}</small></b><button class="chip" data-mi="1" aria-label="التالي">${ic("next")}</button></div>
    <div class="seg ax-memlv">${["النص كاملاً","إخفاء بعض الكلمات","أول حرف","إخفاء الكل"].map((n,i)=>`<button class="${i===axMemLv?"on":""}" data-ml="${i}">${n}</button>`).join("")}</div>
    <article class="ax-memt ${x.q?"q":""}">${W.map(cell).join(" ")}</article>
    <div class="ax-memlvl">${[1,2,3].map(i=>`<i class="${lvl>=i?"on":""}"></i>`).join("")}<small>${lvl>=3?"أتقنته":"مستوى الإتقان"}</small></div>
    <div class="row"><button class="btn primary" id="memOk">${ic("check")}سمّعته بلا خطأ</button><button class="btn" id="memNo">${ic("repeat")}أخطأت، أعيد</button></div>`);
  const v = $("#view");
  v.querySelectorAll("[data-mk]").forEach(b=>b.onclick = ()=>{ axMemK = b.dataset.mk; axMemI = 0; axMemLv = 1; axMemPage(); });
  v.querySelectorAll("[data-mi]").forEach(b=>b.onclick = ()=>{ axMemI = (axMemI + +b.dataset.mi + L.length) % L.length; axMemLv = Math.min(3, (S.memA[axMemKey(axMemK, L[axMemI])]||0)); axMemPage(); });
  v.querySelectorAll("[data-ml]").forEach(b=>b.onclick = ()=>{ axMemLv = +b.dataset.ml; axMemPage(); });
  v.querySelectorAll("[data-mw]").forEach(b=>b.onclick = ()=>{ b.textContent = b.dataset.w; b.classList.add("seen"); });
  $("#memOk").onclick = ()=>{ buzz(); if (axMemLv===0){ axMemLv = 1; return axMemPage(); }
    S.memA[key] = Math.max(lvl, axMemLv); save();
    if (axMemLv < 3){ axMemLv++; toast("أحسنت، نخفي كلمات أكثر"); } else { toast("أتقنته، بارك الله فيك"); if (axMemI < L.length-1){ axMemI++; axMemLv = 1; } }
    axMemPage(); };
  $("#memNo").onclick = ()=>{ buzz(); axMemLv = Math.max(0, axMemLv-1); axMemPage(); };
}

/* ---- مراجعة ٣ آيات بعد أذكار الصباح ---- */
function ax4Mem(){ const out = []; for (const n of Object.keys(S.sur||{})) { try { for (const a of memVerses(+n)) out.push(+n+":"+a); } catch(e){} } return out; }
function ax4Three(){
  const d = todayStr(); S.revA = S.revA || {};
  if (S.revA.d === d && S.revA.v) return S.revA.v;
  const weak = Object.entries(W()).sort((a,b)=>(a[1].ok||0)-(b[1].ok||0)).map(x=>x[0]);
  const mem = ax4Mem().filter(k=>!weak.includes(k)), seed = Math.floor(Date.now()/864e5), pick = [];
  for (const k of weak){ if (pick.length<3) pick.push(k); }
  for (let i=0; pick.length<3 && i<mem.length; i++) pick.push(mem[(seed*7 + i*13) % mem.length]);
  const v = [...new Set(pick)].filter(k=>{ const [s,a] = k.split(":"); return QALL.surahs[s] && QALL.surahs[s].verses[a-1]; });
  S.revA = {d, v, done:false}; save(); return v;
}
function ax4RevHTML(){
  const v = ax4Three(); if (!v.length) return "";
  v.forEach(r=>{ if (!EXTRA[r]){ const [s,a] = r.split(":"); EXTRA[r] = {w:QALL.surahs[s].verses[a-1].w}; } });
  const done = S.revA.done;
  return `<section class="ax-rev ${done?"ok":""}" id="axRev"><h3>${ic("repeat")}راجع ${AR(v.length)} ${v.length===1?"آية":"آيات"} من محفوظك</h3>
    <p class="small muted">بعد أذكار الصباح، ثبّت ما حفظت. ${Object.keys(W()).length ? "نبدأ بالآيات التي علّمتها ضعيفة." : ""}</p>
    ${v.map(r=>{ const [s,a] = r.split(":"); return `<div class="ax-revv"><div class="adk-q">${quranHTML([r])}</div><small>سورة ${SURAH_NAMES[s]}، الآية ${AR(a)}</small></div>`; }).join("")}
    <button class="btn ${done?"":"primary"}" id="revDone">${ic("check")}${done?"راجعتها اليوم":"راجعتها"}</button></section>`;
}

/* ---- الحلقة اليومية ---- */
function ax4Ring(d){
  d = d || todayStr(); const L = (S.log||{})[d]||{}, pl = (S.pl||{})[d]||{}, tb = ((S.tb||{}).day||{})[d]||{};
  const wird = d===todayStr() ? !!(S.start && S.done && S.done[currentDay()]) : !!(S.ring && S.ring[d] && S.ring[d].w);
  const parts = [
    ["w","ورد الحفظ", wird],
    ["a","أذكار الصباح والمساء", !!(L.adkm && L.adke), L.adkm || L.adke ? 0.5 : 0],
    ["p","الصلوات الخمس", PRAYERS.filter(k=>pl[k]).length===5, PRAYERS.filter(k=>pl[k]).length/5],
    ["t","مئة تسبيحة", Object.values(tb).reduce((a,b)=>a+b,0) + (L.salawat||0) >= 100, Math.min(1,(Object.values(tb).reduce((a,b)=>a+b,0) + (L.salawat||0))/100)]];
  return parts.map(([k,n,ok,part])=>({k, n, ok, v: ok ? 1 : (part||0)}));
}
function ax4RingHTML(){
  const P = ax4Ring(), d = todayStr(), full = P.every(x=>x.ok);
  S.ring = S.ring || {}; const prev = S.ring[d]; S.ring[d] = {n:P.filter(x=>x.ok).length, w:P[0].ok};
  if (!prev || prev.n !== S.ring[d].n) save();
  let streak = 0; for (let i = full ? 0 : 1; i < 400; i++){ const x = new Date(); x.setDate(x.getDate()-i); const k = x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0"); if (S.ring[k] && S.ring[k].n===4) streak++; else break; }
  const C = 2*Math.PI*40, seg = C/4, gap = 6;
  const arcs = P.map((x,i)=>`<circle cx="50" cy="50" r="40" class="rb" stroke-dasharray="${seg-gap} ${C-seg+gap}" stroke-dashoffset="${-i*seg}"/><circle cx="50" cy="50" r="40" class="rf rf-${x.k}" ${x.v?"":"opacity=\"0\""} stroke-dasharray="${Math.max(0,(seg-gap)*x.v)} ${C}" stroke-dashoffset="${-i*seg}"/>`).join("");
  return `<section class="ax-ring" id="axRing"><svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(-90 50 50)">${arcs}</g><text x="50" y="49" text-anchor="middle">${AR(P.filter(x=>x.ok).length)}/٤</text><text x="50" y="64" text-anchor="middle" class="s">اليوم</text></svg>
    <div><b>حلقتي اليومية</b>${P.map(x=>`<span class="ax-ri ${x.ok?"ok":""}"><i class="rf-${x.k}"></i>${x.n}${x.ok?ic("check"):""}</span>`).join("")}
    <small>${streak ? `${AR(streak)} ${streak===1?"يوم":streak<11?"أيام":"يوماً"} متتالية أتممت فيها الحلقة` : "أتمم الأربعة لتبدأ سلسلتك"}</small></div></section>`;
}

/* ---- ورد الطريق ---- */
function ax4Road(){
  const rev = ax4Three(), mem = ax4Mem(), extra = mem.slice(-5).filter(k=>!rev.includes(k));
  const L = [{n:"دعاء الركوب", t:CAR_RUKUB.t, c:1, s:CAR_RUKUB.s}];
  const h = new Date().getHours();
  L.push(...(ADHKAR[h < 15 ? "m" : "e"]||[]));
  [...rev, ...extra].forEach(r=>{ const [s,a] = r.split(":"); if (!EXTRA[r]) EXTRA[r] = {w:QALL.surahs[s].verses[a-1].w}; L.push({n:"مراجعة الحفظ", q:[r], c:2, s:"من محفوظك"}); });
  return L;
}

/* ---- وضع التدبّر ---- */
const TDB = {au:new Audio()};
function axTdbAt(){ S.tdb = S.tdb || {s:1, a:1, notes:{}}; return S.tdb; }
function axTdbPage(){
  const T = axTdbAt(), s = T.s, a = T.a, sur = QALL.surahs[s], r = s+":"+a; if (!sur) { T.s = 1; T.a = 1; return axTdbPage(); }
  if (!EXTRA[r]) EXTRA[r] = {w:sur.verses[a-1].w};
  axWrap("وضع التدبّر", "book", `${axBack}
    <div class="ax-tdbh"><select id="tdS" aria-label="السورة">${Object.keys(QALL.surahs).map(n=>`<option value="${n}" ${+n===s?"selected":""}>${AR(n)}. ${SURAH_NAMES[n]}</option>`).join("")}</select>
      <span class="small muted num">الآية ${AR(a)} من ${AR(sur.verses.length)}</span></div>
    <article class="ax-tdb"><div class="adk-q">${quranHTML([r])}</div>
      <button class="btn" id="tdPlay">${ic("play")}استمع</button>
      <div class="tafsir" id="tdTaf"><p class="small muted">جارٍ تحميل التفسير…</p></div>
      <p class="small muted">المختصر في تفسير القرآن الكريم، مركز تفسير للدراسات القرآنية.</p>
      <label class="ax-tdbn"><span>${ic("pen")}ماذا تعلّمت من هذه الآية؟ وكيف تعمل بها اليوم؟</span><textarea id="tdN" rows="3" maxlength="600" placeholder="اكتب خاطرتك، تُحفظ في جهازك فقط">${esc(T.notes[r]||"")}</textarea></label></article>
    <div class="ax-tdbnav"><button class="btn" data-td="-1">${ic("next")}السابقة</button><button class="btn primary" data-td="1">التالية${ic("prev")}</button></div>
    ${Object.keys(T.notes).length ? `<details class="small"><summary>خواطري (${AR(Object.keys(T.notes).length)})</summary>${Object.entries(T.notes).map(([k,v])=>{ const [x,y] = k.split(":"); return `<p><b>${SURAH_NAMES[x]} ${AR(y)}:</b> ${esc(v)}</p>`; }).join("")}</details>` : ""}`);
  tafsirOf(s, a).then(t=>{ const e = $("#tdTaf"); if (e) e.innerHTML = `<p>${esc(t)}</p>`; }).catch(()=>{ const e = $("#tdTaf"); if (e) e.innerHTML = `<p class="small muted">التفسير يحتاج اتصالاً بالإنترنت أول مرة.</p>`; });
  $("#tdS").onchange = e=>{ T.s = +e.target.value; T.a = 1; save(); axTdbPage(); };
  $("#tdN").oninput = e=>{ const v = e.target.value.replace(/[<>]/g,"").trim(); if (v) T.notes[r] = v; else delete T.notes[r]; save(); };
  $("#tdPlay").onclick = ()=>{ const au = TDB.au; if (!au.paused && au.dataset.r===r){ au.pause(); return; } au.dataset.r = r; au.src = audioURL(a, s); au.play().catch(()=>toast("تعذّر التشغيل، تحقق من الاتصال")); };
  $("#view").querySelectorAll("[data-td]").forEach(b=>b.onclick = ()=>{ TDB.au.pause(); let na = a + +b.dataset.td, ns = s;
    if (na < 1){ ns = s > 1 ? s-1 : 114; na = QALL.surahs[ns].verses.length; } else if (na > sur.verses.length){ ns = s < 114 ? s+1 : 1; na = 1; }
    T.s = ns; T.a = na; save(); axTdbPage(); scrollTo(0,0); });
}

/* ---- التوجيه والربط ---- */
const _renderAdhkarAX4 = renderAdhkar;
renderAdhkar = function(){
  if (adkTab==="xy") return axRemPage();
  if (adkTab==="xs") return axSalPage();
  if (adkTab==="xw") return axMemPage();
  if (adkTab==="xj") return axTdbPage();
  if (adkTab==="xv"){ ADHKAR.xv = ax4Road(); const q = ADHKAR.xv.findIndex(x=>x.n==="مراجعة الحفظ");
    AX_G.xv = {0:"دعاء الركوب", 1:new Date().getHours()<15?"أذكار الصباح":"أذكار المساء"}; if (q > 0) AX_G.xv[q] = "مراجعة من محفوظك"; }
  _renderAdhkarAX4.apply(this, arguments);
  const adks = $("#view .adks"); if (!adks) return;
  if (adkTab==="xv"){
    adks.insertAdjacentHTML("beforebegin", `<section class="ax-road"><p>${ic("car")}يُقرأ <b>دعاء الركوب</b>، ثم <b>${new Date().getHours()<15?"أذكار الصباح":"أذكار المساء"}</b>، ثم <b>آيات من محفوظك</b> مرتين، صوتاً متتابعاً وأنت تقود. ضع الهاتف جانباً ولا تنظر إليه.</p>
      <button class="btn primary" id="roadGo">${ic("play")}ابدأ ورد الطريق</button></section>`);
    $("#roadGo").onclick = e=>{ e.stopPropagation(); adaStart("xv", 0); };
  }
  if (adkTab==="m"){
    const L = ADHKAR.m, st = adkState("m");
    if (L.every((x,i)=>(st[i]||0)>=x.c)){ const h = ax4RevHTML(); if (h){ adks.insertAdjacentHTML("beforebegin", h);
      $("#revDone").onclick = e=>{ e.stopPropagation(); buzz(); S.revA.done = true; Object.keys(W()).forEach(k=>{ if (S.revA.v.includes(k)) W()[k].ok = (W()[k].ok||0)+1; }); save(); toast("ثبّتك الله"); renderAdhkar(); }; } }
  }
};
// الحلقة على الرئيسية
setTimeout(()=>{
  const inner = renderHifz;
  renderHifz = function(){ const r = inner.apply(this, arguments); try {
    const w = $("#view .wrap.fc"), at = $("#axNow");
    if (w && !$("#axRing")) (at ? at.insertAdjacentHTML("beforebegin", ax4RingHTML()) : w.insertAdjacentHTML("beforeend", ax4RingHTML()));
    const g = $("#axRing"); if (g) g.onclick = ()=>{ buzz(); const P = ax4Ring(), x = P.find(y=>!y.ok); if (!x) return toast("أتممت حلقة اليوم، تقبّل الله منك");
      if (x.k==="w") openSession(); else if (x.k==="a"){ adkTab = new Date().getHours() < 15 ? "m" : "e"; setTab("adhkar"); } else if (x.k==="p") setTab("home"); else { adkTab = "t"; setTab("adhkar"); } };
  } catch(e){ console.error(e); } return r; };
  if (tab==="hifz") renderHifz();
}, 0);
