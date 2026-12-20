/* ----- المرحلة ٣: رأس الرئيسية (التاريخ الهجري وآية اليوم)، «ذكر هذه الساعة» و«ماذا أقول الآن؟»، رمضان والعدّ التنازلي
   وقضاء الصيام، التقويم الهجري بالمناسبات وتحويل التاريخ، جدول مواقيت الشهر للطباعة، واختيار شكل الرئيسية ----- */
const AXH_M = ["محرّم","صفر","ربيع الأول","ربيع الآخر","جمادى الأولى","جمادى الآخرة","رجب","شعبان","رمضان","شوّال","ذو القعدة","ذو الحجة"];
const AXH_FMT = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {day:"numeric", month:"numeric", year:"numeric"});
function axHijri(d){ const p = {}; AXH_FMT.formatToParts(d).forEach(x=>{ if (x.type!=="literal") p[x.type] = parseInt(x.value, 10); }); return {d:p.day, m:p.month, y:p.year}; }
const axHStr = d => { const h = axHijri(d); return `${AR(h.d)} ${AXH_M[h.m-1]} ${AR(h.y)}هـ`; };
const AX_DAYMS = 86400000;
const axMid = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
function axFindHijri(m, day, from){ let d = axMid(from || new Date()); for (let i=0;i<400;i++){ const h = axHijri(d); if (h.m===m && h.d===day) return d; d = new Date(d.getTime()+AX_DAYMS); d.setHours(0,0,0,0); } return null; }
AX_LIST.push(["xr","رمضان والصيام","moon","العد التنازلي، قضاء الصيام، فضائل وأدعية"], ["xk","التقويم الهجري","calendar","المناسبات، الأيام البيض، تحويل التاريخ"], ["xt","مواقيت الشهر","clock","جدول الشهر كاملاً للطباعة أو PDF"]);
Object.assign(AX_KIND_NAME, {xr:"رمضان والصيام"});
AX_SRC.xr = "q"; AX_G.xr = {}; ADHKAR.xr = ATHKAR_X.q.items;
ADHKAR.xr.forEach(x=>(x.q||[]).forEach(r=>{ if (EXTRA[r]) return; const [s, a] = r.replace("*","").split(":"); const v = QALL.surahs[s] && QALL.surahs[s].verses[a-1]; if (v) EXTRA[r] = {w:v.w}; }));
AX_INTRO.xr = "فضائل رمضان وسننه وأدعيته من الأحاديث الصحيحة، مع قضاء ما فاتك من الصيام.";

/* رمضان: العد التنازلي وقضاء الأيام */
function axRamInfo(now){
  const h = axHijri(now);
  if (h.m===9){ const end = axFindHijri(10, 1, now); return {in:true, day:h.d, left:end ? Math.round((end-axMid(now))/AX_DAYMS) : null}; }
  const st = axFindHijri(9, 1, now); return {in:false, start:st, days:st ? Math.round((st-axMid(now))/AX_DAYMS) : null};
}
function axQada(){ return S.qada = S.qada || {owe:0, log:[]}; }
function axRamCardHTML(full){
  const now = new Date(), r = axRamInfo(now), q = axQada(), t = dayTimes(now);
  let top;
  if (r.in){
    const fajr = t.fajr, mag = t.maghrib, fasting = now >= fajr && now < mag;
    top = `<b>اليوم ${AR(r.day)} من رمضان</b><span>${fasting ? `الإفطار الساعة <span class="num">${hm(mag)}</span>، بعد <span class="num" data-axcd="${mag.getTime()}">${dur(mag-now)}</span>` : `الإمساك (أذان الفجر) الساعة <span class="num">${hm(now < fajr ? fajr : dayTimes(new Date(now.getTime()+AX_DAYMS)).fajr)}</span>`}</span>`;
  } else if (r.days!=null) top = `<b>${r.days===0 ? "رمضان يبدأ اليوم" : `${AR(r.days)} يوماً حتى رمضان`}</b><span>يوافق ${r.start.toLocaleDateString("ar-SA-u-ca-gregory-nu-arab", {weekday:"long", day:"numeric", month:"long", year:"numeric"})}. اللهم بلّغنا رمضان</span>`;
  else return "";
  const rem = Math.max(0, q.owe - q.log.length);
  return `<section class="ax-ram ${r.in?"in":""}" id="axRam"><div class="ax-ramt">${ic("moon")}<div>${top}</div></div>
    ${full || q.owe ? `<div class="ax-qd"><span>قضاء رمضان: ${q.owe ? (rem ? `<b class="num">${AR(rem)}</b> ${rem===1?"يوم باقٍ":"أيام باقية"} من <span class="num">${AR(q.owe)}</span>` : `<b>أتممت القضاء، تقبّل الله منك</b>`) : "لا شيء عليك"}</span>
      <span class="ax-qdb"><button class="chip" data-qd="-">−</button><button class="chip" data-qd="+">+</button>${rem?`<button class="chip on" data-qd="done">${ic("check")}صمت يوماً</button>`:""}</span></div>`:""}
    ${full?"":`<button class="chip ax-ramgo" data-axopen="xr">فضائل رمضان وأدعيته</button>`}</section>`;
}
function axBindRam(root){
  root.querySelectorAll("[data-qd]").forEach(b=>b.onclick = e=>{ e.stopPropagation(); buzz(); const q = axQada(), a = b.dataset.qd;
    if (a==="+") q.owe++; else if (a==="-"){ q.owe = Math.max(0, q.owe-1); q.log = q.log.slice(0, q.owe); }
    else if (q.log.length < q.owe){ q.log.push(todayStr()); toast("تقبّل الله صيامك"); }
    save(); const el = root.querySelector("#axRam"); if (el){ el.outerHTML = axRamCardHTML(tab==="adhkar"); axBindRam(root); } });
  root.querySelectorAll("[data-axopen]").forEach(b=>b.onclick = ()=>{ buzz(); adkTab = b.dataset.axopen; setTab("adhkar"); });
}

/* التقويم الهجري */
const AX_OCC = [[1,1,"رأس السنة الهجرية"],[1,9,"تاسوعاء"],[1,10,"عاشوراء"],[9,1,"أول رمضان"],[9,21,"العشر الأواخر"],[10,1,"عيد الفطر"],[12,1,"عشر ذي الحجة"],[12,8,"يوم التروية"],[12,9,"يوم عرفة"],[12,10,"عيد الأضحى"],[12,11,"أيام التشريق"],[12,12,"أيام التشريق"],[12,13,"أيام التشريق"]];
const axOcc = h => AX_OCC.filter(([m,d])=>m===h.m && d===h.d).map(x=>x[2]);
let axCalM = 0;
function axCal(){
  const base = new Date(), first = new Date(base.getFullYear(), base.getMonth()+axCalM, 1), n = new Date(first.getFullYear(), first.getMonth()+1, 0).getDate();
  const today = todayStr(), cells = [], ev = [];
  for (let i=0;i<first.getDay();i++) cells.push(`<i></i>`);
  for (let d=1; d<=n; d++){
    const dt = new Date(first.getFullYear(), first.getMonth(), d), h = axHijri(dt), oc = axOcc(h), white = h.d>=13 && h.d<=15 && !(h.m===12 && h.d===13) && h.m!==9;
    const key = dt.getFullYear()+"-"+String(dt.getMonth()+1).padStart(2,"0")+"-"+String(d).padStart(2,"0");
    if (oc.length) ev.push([dt, h, oc.join("، ")]);
    cells.push(`<div class="ax-cd ${key===today?"tod":""} ${oc.length?"occ":""} ${white?"wh":""} ${h.m===9?"ram":""}"><b class="num">${AR(d)}</b><small class="num">${AR(h.d)}${h.d===1?" "+AXH_M[h.m-1]:""}</small></div>`);
  }
  const h1 = axHijri(first), h2 = axHijri(new Date(first.getFullYear(), first.getMonth(), n));
  axWrap("التقويم الهجري", "calendar", `${axBack}
    <div class="ax-calh"><button class="chip" data-calm="-1" aria-label="الشهر السابق">${ic("prev")}</button><div><b>${first.toLocaleDateString("ar-SA-u-ca-gregory-nu-arab", {month:"long", year:"numeric"})}</b><small>${AXH_M[h1.m-1]}${h1.m!==h2.m?" – "+AXH_M[h2.m-1]:""} ${AR(h2.y)}هـ</small></div><button class="chip" data-calm="1" aria-label="الشهر التالي">${ic("next")}</button></div>
    <div class="ax-cal">${["أحد","إثنين","ثلاثاء","أربعاء","خميس","جمعة","سبت"].map(x=>`<span>${x}</span>`).join("")}${cells.join("")}</div>
    <p class="small muted ax-key"><span class="k occ"></span>مناسبة <span class="k wh"></span>الأيام البيض (١٣–١٥) <span class="k ram"></span>رمضان</p>
    ${ev.length?`<div class="ax-nahy">${ev.map(([dt,h,t])=>`<div class="ax-nh"><b>${t}</b><span>${dt.toLocaleDateString("ar-SA-u-ca-gregory-nu-arab",{weekday:"long", day:"numeric", month:"long"})}</span><small>${AR(h.d)} ${AXH_M[h.m-1]} ${AR(h.y)}هـ</small></div>`).join("")}</div>`:""}
    <section class="ax-loved"><h3>${ic("calendar")}تحويل التاريخ</h3>
      <div class="ax-lvadd"><input type="date" id="cvG" value="${today}"><span class="ax-cv" id="cvGo"></span></div>
      <div class="ax-lvadd"><input id="cvHd" type="number" min="1" max="30" placeholder="اليوم" style="flex:0 0 80px"><select id="cvHm">${AXH_M.map((m,i)=>`<option value="${i+1}">${m}</option>`).join("")}</select><input id="cvHy" type="number" min="1300" max="1600" style="flex:0 0 100px" value="${axHijri(new Date()).y}"><button class="chip" id="cvH">إلى الميلادي</button></div>
      <p class="small ax-cv" id="cvHo"></p></section>
    <p class="note">التاريخ الهجري بحسب تقويم أم القرى، وقد يختلف يوماً عن رؤية الهلال في بلدك، والعبرة بإعلان بلدك في الصيام والأعياد.</p>`);
  $("#view").querySelectorAll("[data-calm]").forEach(b=>b.onclick = ()=>{ axCalM += +b.dataset.calm; axCal(); });
  const g = $("#cvG"), go = ()=>{ const [y,m,d] = g.value.split("-").map(Number); if (y) $("#cvGo").textContent = "= " + axHStr(new Date(y, m-1, d)); }; g.onchange = go; go();
  $("#cvH").onclick = ()=>{ const d = +$("#cvHd").value, m = +$("#cvHm").value, y = +$("#cvHy").value; const o = $("#cvHo"); if (!d || !y) return o.textContent = "اكتب اليوم والسنة";
    const guess = new Date(622, 6, 16 + Math.round((y-1)*354.367 + (m-1)*29.53 + d - 1)); const r = axFindHijriNear(y, m, d, guess);
    o.textContent = r ? `${AR(d)} ${AXH_M[m-1]} ${AR(y)}هـ = ${r.toLocaleDateString("ar-SA-u-ca-gregory-nu-arab",{weekday:"long", day:"numeric", month:"long", year:"numeric"})}` : "لا يوجد هذا اليوم في ذلك الشهر"; };
}
function axFindHijriNear(y, m, d, guess){ for (let k=-40;k<=40;k++){ const t = new Date(guess.getTime()+k*AX_DAYMS), h = axHijri(t); if (h.y===y && h.m===m && h.d===d) return t; } return null; }

/* جدول مواقيت الشهر */
let axTbM = 0;
function axTable(){
  const b0 = new Date(), first = new Date(b0.getFullYear(), b0.getMonth()+axTbM, 1), n = new Date(first.getFullYear(), first.getMonth()+1, 0).getDate(), today = axMid(b0).getTime();
  const K = ["fajr","sunrise","dhuhr","asr","maghrib","isha"], rows = [];
  for (let d=1; d<=n; d++){ const dt = new Date(first.getFullYear(), first.getMonth(), d), t = dayTimes(dt), h = axHijri(dt);
    rows.push(`<tr class="${dt.getTime()===today?"tod":""} ${dt.getDay()===5?"fri":""}"><td><b class="num">${AR(d)}</b> <small>${dt.toLocaleDateString("ar-SA-u-ca-gregory-nu-arab",{weekday:"short"})}</small></td><td class="num">${AR(h.d)}</td>${K.map(k=>`<td class="num">${hm(t[k])}</td>`).join("")}</tr>`); }
  const title = `مواقيت الصلاة · ${first.toLocaleDateString("ar-SA-u-ca-gregory-nu-arab",{month:"long", year:"numeric"})} · ${esc(cityNow().name)}`;
  const table = `<table class="ax-tb"><thead><tr><th>اليوم</th><th>هجري</th>${K.map(k=>`<th>${PNAMES[k]}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>`;
  axWrap("مواقيت الشهر", "clock", `${axBack}
    <div class="ax-calh"><button class="chip" data-tbm="-1" aria-label="الشهر السابق">${ic("prev")}</button><div><b>${title}</b></div><button class="chip" data-tbm="1" aria-label="الشهر التالي">${ic("next")}</button></div>
    <div class="ax-tbw">${table}</div>
    <button class="btn primary" id="tbPr">${ic("book")}اطبع أو احفظ PDF</button>
    <p class="note">محسوبة بإعدادات مدينتك وطريقة الحساب في صفحة الصلاة.</p>`);
  $("#view").querySelectorAll("[data-tbm]").forEach(b=>b.onclick = ()=>{ axTbM += +b.dataset.tbm; axTable(); });
  $("#tbPr").onclick = ()=>{ let pr = $("#axPrint"); if (!pr){ pr = document.createElement("div"); pr.id = "axPrint"; document.body.appendChild(pr); }
    pr.innerHTML = `<header><h1>${title}</h1><p>رفيق الحفظ</p></header>${table}`;
    document.body.classList.add("ax-printing"); const done = ()=>{ document.body.classList.remove("ax-printing"); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done); setTimeout(()=>window.print(), 300); setTimeout(done, 60000); };
}

/* ذكر هذه الساعة وماذا أقول الآن */
function axMoment(now){
  const t = dayTimes(now), M = 60000, h = now.getHours(), fri = now.getDay()===5;
  for (const k of ["fajr","dhuhr","asr","maghrib","isha"]){ const d = now - t[k]; if (d >= 5*M && d < 30*M) return {t:`بعد صلاة ${PNAMES[k]}`, b:"أذكار ما بعد الصلاة: الاستغفار ثلاثاً، وآية الكرسي، والتسبيح", k:"p"}; }
  if (now >= t.fajr && now < t.dhuhr) return {t:"وقت أذكار الصباح", b:"حصّن يومك بأذكار الصباح، وقتها من الفجر إلى ارتفاع النهار", k:"m"};
  if (fri && now >= t.asr && now < t.maghrib) return {t:"آخر ساعة من يوم الجمعة", b:"ساعة تُرجى فيها الإجابة، فأكثر من الدعاء", k:"f"};
  if (now >= t.asr && now < t.maghrib) return {t:"وقت أذكار المساء", b:"من العصر إلى الليل", k:"e"};
  if (h >= 22 || h < 3) return {t:"قبل النوم", b:"اقرأ أذكار النوم، والمعوذتين، وآية الكرسي", k:"y"};
  if (now < t.fajr) return {t:"من تعارّ من الليل", b:ATHKAR_X.txt.taarr, k:"xu"};
  if (fri) return {t:"يوم الجمعة", b:"أكثر من الصلاة على النبي ﷺ، واقرأ سورة الكهف", k:"f"};
  return {t:"ذكر خفيف عظيم الأجر", b:"«كلمتان خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن: سبحان الله العظيم، سبحان الله وبحمده». رواه البخاري", k:"xa"};
}
function axNowHTML(){
  const m = axMoment(new Date());
  return `<section class="ax-nowc" id="axNow"><div class="ax-nowt"><small>${ic("clock")}ذكر هذه الساعة</small><b>${m.t}</b><p>${m.b}</p></div>
    <div class="ax-nowb"><button class="btn primary" data-axopen="${m.k}">افتحه</button><button class="btn" id="axSay">${ic("quote")}ماذا أقول الآن؟</button></div></section>`;
}
function axSaySheet(){
  const L = [...(ADHKAR.y||[]).map((x,i)=>["y",i,x.n]), ...(ADHKAR.xz||[]).map((x,i)=>["xz",i,x.n]), ...(ADHKAR.xl||[]).slice(0,12).map((x,i)=>["xl",i,x.n])];
  const seen = new Set(), U = L.filter(([,,n])=>n && !seen.has(n) && seen.add(n));
  const m = axMoment(new Date());
  openSheet(`<div class="ax-say"><h2>${ic("quote")}ماذا أقول الآن؟</h2><p class="small muted">الآن: <b>${m.t}</b>. أو اختر الموقف:</p>
    <input id="saQ" type="search" placeholder="ابحث: مطر، غضب، سفر، طعام…">
    <div class="ax-sayl">${U.map(([k,i,n])=>`<button class="chip" data-say="${k}:${i}">${n}</button>`).join("")}</div><div id="saOut"></div></div>`);
  const q = $("#saQ"); q.oninput = ()=>{ const v = q.value.trim(); document.querySelectorAll("[data-say]").forEach(b=>b.hidden = v && !b.textContent.includes(v)); };
  document.querySelectorAll("[data-say]").forEach(b=>b.onclick = ()=>{ buzz(); const [k,i] = b.dataset.say.split(":"), x = ADHKAR[k][+i];
    $("#saOut").innerHTML = `<article class="adk"><h3>${x.n}</h3>${x.q?`<div class="adk-q">${quranHTML(x.q)}</div>`:`<div class="adk-t">${x.t}</div>`}<p class="small muted">${x.s||""}${x.c>1?` · ${AR(x.c)} مرات`:""}</p></article>`;
    $("#saOut").scrollIntoView({behavior:"smooth", block:"nearest"}); });
}

/* رأس الرئيسية: التاريخ الهجري وآية اليوم */
const AX_VERSES = ["2:152","2:186","3:139","13:28","94:5","94:6","65:3","39:53","2:286","20:114","29:69","3:159","8:46","12:87","16:97","33:41","40:60","57:4","64:11","73:20","2:45","2:153","18:46","3:133","11:115","14:7","21:83","21:87","42:19","50:16","2:155","2:156","2:157","2:201","2:214","3:8","3:173","3:200","4:110","6:162","7:23","7:56","9:40","9:51","10:62","11:88","12:86","13:11","14:41","15:99","17:80","18:10","20:25","20:26","20:46","21:89","25:74","27:62","28:24","29:2","30:21","33:56","35:15","39:10","40:44","42:30","47:7","51:56","55:13","59:22","65:2","67:2","93:5","94:7","94:8","103:2","103:3","2:222"];
AX_VERSES.forEach(r=>{ if (EXTRA[r]) return; const [s, a] = r.split(":"); const v = QALL.surahs[s] && QALL.surahs[s].verses[a-1]; if (v) EXTRA[r] = {w:v.w}; });
/* الآية تتبدل كل ١٠ دقائق (بتوقيت الجهاز) */
const AX_VSLOT = 10*60000;
function axVerseSlot(d){ return Math.floor((d.getTime() - d.getTimezoneOffset()*60000) / AX_VSLOT); }
function axBindVerse(root){ const hv = root.querySelector("[data-axverse]"); if (hv) hv.onclick = ()=>{ const [s, a] = hv.dataset.axverse.split(":"); openMushafAt(QALL.surahs[s].verses[a-1].p, s+":"+a); }; }
let axVSlotShown = axVerseSlot(new Date());
setInterval(()=>{ const n = axVerseSlot(new Date()); if (n === axVSlotShown) return; axVSlotShown = n;
  const h = $("#axHead"); if (!h) return; h.outerHTML = axHeadHTML(); const nh = $("#axHead"); if (nh){ nh.classList.add("ax-vfade"); axBindVerse(nh); } }, 15000);
function axHeadHTML(){
  const now = new Date(), r = AX_VERSES[axVerseSlot(now) % AX_VERSES.length], [s, a] = r.split(":");
  return `<section class="ax-head" id="axHead"><div class="ax-hdt"><b>${axHStr(now)}</b><small>${now.toLocaleDateString("ar-SA-u-ca-gregory-nu-arab",{weekday:"long", day:"numeric", month:"long", year:"numeric"})}</small></div>
    <div class="ax-hv" role="button" tabindex="0" data-axverse="${r}"><div class="adk-q">${quranHTML([r])}</div><small>سورة ${SURAH_NAMES[s]}، الآية ${AR(a)}</small></div></section>`;
}
const AX_LAY = [["orig","الأصلي"],["simple","المبسّط"],["cards","البطاقات"]];
function axHomeExtras(){
  const w = $("#view .wrap.fc"); if (!w || tab!=="hifz") return;
  const lay = (S.prefs && S.prefs.homeLay) || "orig";
  w.classList.remove("lay-orig","lay-simple","lay-cards"); w.classList.add("lay-"+lay);
  if (!$("#axHead")) w.insertAdjacentHTML("afterbegin", axHeadHTML());
  const pr = $("#hbPr");
  if (!$("#axNow")) (pr ? pr.insertAdjacentHTML("afterend", axNowHTML()) : w.insertAdjacentHTML("beforeend", axNowHTML()));
  if (!$("#axRam")){ const r = axRamInfo(new Date()); if (r.in || (r.days!=null && r.days<=60) || axQada().owe > axQada().log.length) $("#axNow").insertAdjacentHTML("afterend", axRamCardHTML(false)); }
  if (!$("#axLay")) w.insertAdjacentHTML("beforeend", `<div class="ax-lay" id="axLay"><small>شكل الرئيسية</small><div class="seg">${AX_LAY.map(([k,n])=>`<button class="${k===lay?"on":""}" data-lay="${k}">${n}</button>`).join("")}</div></div>`);
  axBindRam(w);
  const say = $("#axSay"); if (say) say.onclick = ()=>{ buzz(); axSaySheet(); };
  w.querySelectorAll("[data-lay]").forEach(b=>b.onclick = ()=>{ buzz(); S.prefs.homeLay = b.dataset.lay; save(); render(); });
  axBindVerse(w); axVSlotShown = axVerseSlot(new Date());
}
setTimeout(()=>{
  const inner = renderHifz;
  renderHifz = function(){ const r = inner.apply(this, arguments); try { axHomeExtras(); } catch(e){ console.error(e); } return r; };
  if (tab==="hifz") renderHifz();
}, 0);
setInterval(()=>{ document.querySelectorAll("[data-axcd]").forEach(e=>{ const left = +e.dataset.axcd - Date.now(); e.textContent = left > 0 ? dur(left) : "حان الإفطار"; }); }, 1000);

/* التوجيه */
const _renderAdhkarAX3 = renderAdhkar;
renderAdhkar = function(){
  if (adkTab==="xk") return axCal();
  if (adkTab==="xt") return axTable();
  _renderAdhkarAX3.apply(this, arguments);
  if (adkTab==="xr"){ const a = $("#view .adks"); if (a){ a.insertAdjacentHTML("beforebegin", axRamCardHTML(true)); axBindRam($("#view")); } }
};
