/* ----- أقسام جديدة في الأذكار: التسابيح، الحمد والثناء، التيسير، أدعية شاملة، آداب الدعاء، أدعية الأحبة،
   أذكار الصغار، الحج والعمرة، أسماء الله الحسنى، أوقات النهي. النصوص في ATHKAR_X (src/athkardata.js) مقتطعة
   حرفياً من كتب الحديث المضمّنة بواسطة tools/build_athkar.py، والأحاديث الضعيفة مرفوضة هناك ----- */
const AX_SRC = {xa:"a", xd:"d", xu:"u", xc:"c", xb:"b", xl:"l", xz:"z", xh:"h"};
const AX_G = {};      // group headings by item index, per section
Object.entries(AX_SRC).forEach(([k, src])=>{
  const L = []; AX_G[k] = {};
  ATHKAR_X[src].items.forEach(x=>{ if (x.g) AX_G[k][L.length] = x.g; else L.push(x); });
  ADHKAR[k] = L;
  // whole verses taken from the verified Quran text when not already in EXTRA
  L.forEach(x=>(x.q||[]).forEach(r=>{ if (EXTRA[r]) return; const [s, a] = r.replace("*","").split(":"); const v = QALL.surahs[s] && QALL.surahs[s].verses[a-1]; if (v) EXTRA[r] = {w:v.w}; }));
});
const AX_LIST = [
  ["xn","أسماء الله الحسنى","star","تسعة وتسعون اسماً مع معانيها"],
  ["xa","التسابيح","beads","أذكار عظيمة الأجر بأعدادها"],
  ["xd","الحمد والثناء","sun","صيغ الحمد التي علّمنا إياها النبي ﷺ"],
  ["xu","التيسير والكرب","key","الاستخارة وتيسير الأمور وتفريج الهم"],
  ["xc","أدعية شاملة","heart","جوامع الدعاء في صفحة واحدة"],
  ["xb","آداب الدعاء وأوقات الإجابة","clock","كيف تدعو، ومتى يُستجاب"],
  ["xl","أدعية الأحبة","hands","المريض والميت والوالدان والأبناء"],
  ["xz","أذكار الصغار","sun","أذكار قصيرة يحفظها الأطفال"],
  ["xh","الحج والعمرة","dome","المناسك خطوة بخطوة مع أدعيتها"],
  ["xo","أوقات النهي","clock","أوقات لا يُصلّى فيها النفل، محسوبة لمدينتك"],
];
const AX_INTRO = {
  xa:"أذكار خفيفة على اللسان عظيمة في الميزان. اختر منها ما تداوم عليه كل يوم ولو قليلاً، فأحب الأعمال إلى الله أدومها وإن قلّ.",
  xd:"الحمد لله رأس الشكر. هذه صيغ الحمد والثناء الثابتة عن النبي ﷺ في الصلاة وخارجها.",
  xu:"إذا تعسّر عليك أمر أو أهمّك شيء فهذه أدعيته، ومعها صلاة الاستخارة إذا احترت بين أمرين.",
  xc:"دعوات جامعة كان النبي ﷺ يكثر منها، تجمع خير الدنيا والآخرة.",
  xb:"اقرأها مرة لتعرف آداب الدعاء وأوقات الإجابة، ثم ارجع إليها متى شئت.",
  xl:"ادعُ لمن تحب: المريض والميت والوالدين والزوج والأبناء. أضف أسماءهم في «أحبائي» ليظهر لكل واحد دعاء باسمه.",
  xz:"أذكار قصيرة سهلة للأطفال، علّمها ولدك موقفاً موقفاً، وابدأ بما يتكرر كل يوم.",
  xh:"صفة العمرة ثم أيام الحج كما في حديث جابر رضي الله عنه في صفة حجة النبي ﷺ، مع الأدعية الثابتة في كل موضع.",
};
const axBack = `<button class="chip ax-back" data-axback>${ic("prev")}كل الأقسام</button>`;
const _adkSegAX = adkSeg;
adkSeg = function(){
  const on = adkTab==="x" || AX_LIST.some(x=>x[0]===adkTab) || /^u\d+$/.test(adkTab);
  return _adkSegAX().replace(/<\/div>$/, `<button class="${on?"on":""}" data-adkseg="x">${ic("grid")}المزيد</button></div>`);
};
function axWrap(title, icon, body){
  $("#view").innerHTML = `<div class="wrap" style="gap:16px">
    <section class="panel ax-panel"><div class="spread"><div class="ph"><span class="badge gold">${ic(icon)}</span><h2>${title}</h2></div>${adkSeg()}</div>${body}</section></div>`;
  bindAdkSeg();
  $("#view").querySelectorAll("[data-axback]").forEach(b=>b.onclick = ()=>{ adkTab = "x"; renderAdhkar(); window.scrollTo({top:0}); });
  $("#view").querySelectorAll("[data-axgo]").forEach(b=>b.onclick = ()=>{ buzz(); adkTab = b.dataset.axgo; renderAdhkar(); window.scrollTo({top:0}); });
}
function axHub(){
  const st = k => { if (!ADHKAR[k]) return ""; const s = adkState(k), L = ADHKAR[k], d = L.filter((x,i)=>(s[i]||0)>=x.c).length; return d ? `<small class="ax-d num">${d}/${L.length}</small>` : ""; };
  axWrap("المزيد من الأذكار", "grid", `<p class="small muted">أقسام إضافية من القرآن والأحاديث الصحيحة، كل نص منقول من كتابه مع رقمه ودرجته.</p>
    <div class="ax-hub">${AX_LIST.map(([k,n,i,sub])=>`<button class="ax-tile" data-axgo="${k}"><span class="ax-i">${ic(i)}</span><span class="ax-tx"><b>${n}</b><small>${sub}</small></span>${st(k)}</button>`).join("")}</div>`);
}
/* أسماء الله الحسنى */
let axNameQ = "";
function axNames(){
  const strip = s => s.replace(/[\u064B-\u0652\u0670]/g,"").replace(/[أإآ]/g,"ا");
  const q = strip(axNameQ.trim());
  const L = ATHKAR_X.names.map((x,i)=>[i,...x]).filter(([i,n,m])=>!q || strip(n).includes(q) || strip(m).includes(q));
  const seen = (S.axNames = S.axNames || {});
  axWrap("أسماء الله الحسنى", "star", `${axBack}
    <p class="ax-hd">${ATHKAR_X.txt.names_hadith}، ومسلم (2677). وإحصاؤها: حفظها وفهم معانيها والعمل بها ودعاء الله بها، قال تعالى: ﴿وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَى فَادْعُوهُ بِهَا﴾.</p>
    <div class="ax-nbar"><input id="axNq" type="search" placeholder="ابحث عن اسم أو معنى" value="${esc(axNameQ)}"><span class="small muted num">${AR(Object.keys(seen).length)}/${AR(99)} تأمّلتها</span></div>
    <div class="ax-names">${L.map(([i,n,m])=>`<button class="ax-name ${seen[i]?"seen":""}" data-axn="${i}"><span class="num ax-no">${AR(i+1)}</span><b>${n}</b><small>${m}</small></button>`).join("") || `<p class="muted">لا نتيجة</p>`}</div>
    <p class="note">ترتيب الأسماء وسردها من رواية الترمذي (3507)، وقد ضعّف الألباني هذا السرد، وكل الأسماء هنا ثابتة في القرآن أو السنة عند جمهور العلماء، وبعضها (كالخافض والمذل والضار والمانع) يُذكر مقروناً بمقابله: الخافض الرافع، المعز المذل، الضار النافع، المعطي المانع. اضغط على الاسم بعد تأمّل معناه ليُحسب لك.</p>`);
  const inp = $("#axNq"); inp.oninput = ()=>{ axNameQ = inp.value; const p = inp.selectionStart; axNames(); const n = $("#axNq"); n.focus(); n.setSelectionRange(p,p); };
  $("#view").querySelectorAll("[data-axn]").forEach(b=>b.onclick = ()=>{ buzz(); const i = b.dataset.axn; if (seen[i]) delete seen[i]; else seen[i] = 1; save(); b.classList.toggle("seen", !!seen[i]); const c = $(".ax-nbar .small"); if (c) c.textContent = `${AR(Object.keys(seen).length)}/${AR(99)} تأمّلتها`; });
}
/* أوقات النهي محسوبة من مواقيت المدينة */
function axNahyTimes(d){
  const t = dayTimes(d), M = 60000;
  return [
    {n:"بعد صلاة الفجر حتى طلوع الشمس", a:t.fajr, b:t.sunrise, w:"من صلاة الفجر إلى الشروق"},
    {n:"عند طلوع الشمس حتى ترتفع قيد رمح", a:t.sunrise, b:new Date(t.sunrise.getTime()+15*M), w:"نحو ربع ساعة بعد الشروق"},
    {n:"عند قيام الشمس في وسط السماء حتى تزول", a:new Date(t.dhuhr.getTime()-10*M), b:t.dhuhr, w:"دقائق قليلة قبل أذان الظهر"},
    {n:"بعد صلاة العصر حتى غروب الشمس", a:t.asr, b:t.maghrib, w:"من صلاة العصر إلى المغرب"},
  ];
}
function axNahy(){
  const now = new Date(), L = axNahyTimes(now), cur = L.find(x=>now>=x.a && now<x.b);
  axWrap("أوقات النهي", "clock", `${axBack}
    <div class="ax-now ${cur?"bad":"ok"}">${cur?`${ic("clock")}<b>الآن وقت نهي</b><span>${cur.n}، إلى الساعة <span class="num">${hm(cur.b)}</span></span>`:`${ic("check")}<b>الآن ليس وقت نهي</b><span>يجوز لك التنفّل</span>`}</div>
    <div class="ax-nahy">${L.map(x=>`<div class="ax-nh ${x===cur?"cur":""}"><b>${x.n}</b><span class="num">${hm(x.a)} – ${hm(x.b)}</span><small>${x.w}</small></div>`).join("")}</div>
    <div class="ax-hd">${ATHKAR_X.txt.nahy_3}</div>
    <div class="ax-hd">${ATHKAR_X.txt.nahy_2}</div>
    <p class="small muted">النهي عن صلاة النافلة المطلقة. أما الفريضة الفائتة فتُصلّى متى ذُكرت: ${ATHKAR_X.txt.nahy_nasi}. ويرى كثير من العلماء جواز ذوات الأسباب في هذه الأوقات، كتحية المسجد وسنة الوضوء وصلاة الجنازة.</p>
    <p class="note">الأوقات محسوبة من مواقيت مدينتك في البرنامج. «قيد رمح» قدّرها العلماء بنحو ربع ساعة، ووقت الزوال بدقائق قليلة قبل الظهر، فاحتط لهما.</p>`);
}
/* أحبائي: دعاء باسم كل واحد */
const AX_LOVED = {
  sick:{l:"مريض", d:(n,f)=>`اللَّهُمَّ رَبَّ النَّاسِ، أَذْهِبِ الْبَأْسَ، اشْفِ ${n} أَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا.`, s:"من رقية النبي ﷺ للمريض، رواه البخاري (5743)"},
  dead:{l:"متوفّى", d:(n,f)=>`اللَّهُمَّ اغْفِرْ لِـ${n}، وَارْفَعْ دَرَجَتَ${f?"هَا":"هُ"} فِي الْمَهْدِيِّينَ، وَاخْلُفْ${f?"هَا":"هُ"} فِي عَقِبِ${f?"هَا":"هِ"} فِي الْغَابِرِينَ، وَاغْفِرْ لَنَا وَلَ${f?"هَا":"هُ"} يَا رَبَّ الْعَالَمِينَ، وَافْسَحْ لَ${f?"هَا":"هُ"} فِي قَبْرِ${f?"هَا":"هِ"}، وَنَوِّرْ لَ${f?"هَا":"هُ"} فِيهِ.`, s:"دعاء النبي ﷺ لأبي سلمة رضي الله عنه، رواه مسلم (920)"},
  live:{l:"حيّ", d:(n,f)=>`اللَّهُمَّ اغْفِرْ لِـ${n}، وَارْحَمْ${f?"هَا":"هُ"}، وَاهْدِ${f?"هَا":"هِ"}، وَعَافِ${f?"هَا":"هِ"}، وَارْزُقْ${f?"هَا":"هُ"}.`, s:"من دعاء النبي ﷺ، رواه مسلم (2697). وقال ﷺ: «دعوة المرء المسلم لأخيه بظهر الغيب مستجابة»"},
};
function axLovedHTML(){
  const L = S.loved = S.loved || [], d = todayStr(), lg = (S.lovedLog = S.lovedLog || {})[d] || {};
  return `<section class="ax-loved"><h3>${ic("hands")}أحبائي</h3>
    ${L.map((p,i)=>{ const T = AX_LOVED[p.k] || AX_LOVED.live; return `<article class="ax-lv ${lg[i]?"done":""}"><div class="spread"><b>${esc(p.n)} <small class="muted">${T.l}</small></b><button class="chip" data-lvdel="${i}" aria-label="حذف">${ic("x")}</button></div>
      <div class="adk-t">${T.d(esc(p.n), p.f)}</div><div class="spread"><small class="muted">${T.s}</small><button class="chip ${lg[i]?"on":""}" data-lvdo="${i}">${lg[i]?ic("check")+"دعوت اليوم":p.f?"دعوت لها":"دعوت له"}</button></div></article>`; }).join("")}
    <div class="ax-lvadd"><input id="lvN" placeholder="الاسم، مثل: أمي أو محمد" maxlength="40"><select id="lvK">${Object.entries(AX_LOVED).map(([k,v])=>`<option value="${k}">${v.l}</option>`).join("")}</select><select id="lvF"><option value="">ذكر</option><option value="1">أنثى</option></select><button class="btn primary" id="lvAdd">${ic("plus")}أضف</button></div>
  </section>`;
}
function axBindLoved(){
  const add = $("#lvAdd"); if (!add) return;
  add.onclick = ()=>{ const n = $("#lvN").value.replace(/[<>]/g,"").trim(); if (!n) return $("#lvN").focus(); S.loved.push({n, k:$("#lvK").value, f:$("#lvF").value?1:0}); save(); renderAdhkar(); };
  $("#view").querySelectorAll("[data-lvdel]").forEach(b=>b.onclick = ()=>{ if (!confirm("حذف هذا الاسم من أحبائي؟")) return; S.loved.splice(+b.dataset.lvdel, 1); save(); renderAdhkar(); });
  $("#view").querySelectorAll("[data-lvdo]").forEach(b=>b.onclick = ()=>{ buzz(); const d = todayStr(); S.lovedLog[d] = S.lovedLog[d] || {}; const i = b.dataset.lvdo; S.lovedLog[d][i] = S.lovedLog[d][i] ? 0 : 1; save(); renderAdhkar(); });
}
const _renderAdhkarAX = renderAdhkar;
renderAdhkar = function(){
  if (adkTab==="x") return axHub();
  if (adkTab==="xn") return axNames();
  if (adkTab==="xo") return axNahy();
  _renderAdhkarAX.apply(this, arguments);
  if (!AX_SRC[adkTab]) return;
  const v = $("#view"), meta = AX_LIST.find(x=>x[0]===adkTab);
  const h2 = v.querySelector(".panel h2"); if (h2 && meta) h2.textContent = meta[1];
  const intro = v.querySelector(".panel .stepbar + p.small.muted, .panel p.small.muted");
  if (intro) intro.outerHTML = `${axBack}<p class="small muted">${AX_INTRO[adkTab]||""}</p>`;
  Object.entries(AX_G[adkTab]).forEach(([i, g])=>{ const a = v.querySelector(`[data-adk="${i}"]`); if (a) a.insertAdjacentHTML("beforebegin", `<h3 class="ax-g">${g}</h3>`); });
  if (adkTab==="xl"){ const a = v.querySelector(".adks"); if (a) a.insertAdjacentHTML("beforebegin", axLovedHTML()); axBindLoved(); }
  const note = [...v.querySelectorAll("p.note")].pop(); if (note) note.textContent = "نصوص الأحاديث منقولة حرفياً من كتبها المضمّنة في البرنامج مع رقمها ودرجتها، والآيات من نص المصحف نفسه.";
  v.querySelectorAll("[data-axback]").forEach(b=>b.onclick = ()=>{ adkTab = "x"; renderAdhkar(); window.scrollTo({top:0}); });
};
/* بلاطات في الرئيسية */
function axHomeTiles(){
  if (axHomeTiles.done || typeof HB_G==="undefined") return; axHomeTiles.done = true;
  const g = HB_G.find(x=>x[0]==="الأذكار والدعاء"); if (!g) return;
  g[2].push(["adk:xn","أسماء الله الحسنى","star"], ["adk:xl","أدعية الأحبة","hands"], ["adk:xh","الحج والعمرة","dome"], ["adk:x","المزيد من الأذكار","grid"]);
}
const _renderHifzAX = renderHifz;
renderHifz = function(){ try { axHomeTiles(); } catch(e){} return _renderHifzAX.apply(this, arguments); };
