/* ----- الأذكار (المرحلة ٢): المفضلة، أذكاري، مشاركة الذكر صورةً، بطاقات التهنئة، كتيّب الأذكار للطباعة،
   العدّ بالصوت في السبحة، وشارة درجة الحديث تحت كل ذكر ----- */
AX_LIST.unshift(
  ["xf","المفضلة","star","الأذكار التي حفظتها بالنجمة"],
  ["xm","أذكاري","pen","أقسامك الخاصة بأذكارك وأعدادك"]);
AX_LIST.push(
  ["xg","بطاقات التهنئة","heart","رمضان والعيد والزواج، صورة جاهزة للإرسال"],
  ["xp","كتيّب الأذكار","book","اطبع الأذكار أو احفظها PDF"]);
const AX_KIND_NAME = {m:"أذكار الصباح", e:"أذكار المساء", p:"بعد الصلاة", y:"اليوم والليلة", f:"الجمعة", w:"الخروج", s:"السفر", r:"الرقية", j:"الدعاء", g:"الاستغفار", k:"الهم والكرب"};
AX_LIST.forEach(([k,n])=>{ if (!AX_KIND_NAME[k]) AX_KIND_NAME[k] = n; });

/* شارة الدرجة + النجمة + المشاركة على كل بطاقة */
function axGrade(x){
  if (x.q) return ["قرآن","q"];
  const s = x.s || "";
  if (/متفق عليه|رواه البخاري|رواه مسلم|البخاري \(|مسلم \(/.test(s) && !/ضعيف/.test(s)) return ["صحيح","ok"];
  if (/صحّحه|صححه/.test(s)) return ["صحيح","ok"];
  if (/حسّنه|حسنه|حسن/.test(s)) return ["حسن","ok"];
  return null;
}
function axFavKey(kind, x){ return kind + "|" + (x.n || (x.t||"").slice(0,40) || (x.q||[]).join(",")); }
function axIsFav(kind, x){ return !!(S.fav || {})[axFavKey(kind, x)]; }
const _adkCardAX2 = adkCard;
adkCard = function(kind, x, i, st){
  let h = _adkCardAX2(kind, x, i, st);
  const g = axGrade(x), real = x._k || kind, fav = axIsFav(real, x._o || x);
  const tools = `<span class="ax-tools">${g?`<span class="ax-gr ${g[1]}">${g[0]}</span>`:""}${x._k?`<span class="ax-from">${AX_KIND_NAME[x._k]||""}</span>`:""}<button class="ax-tb ${fav?"on":""}" data-axfav="${i}" aria-label="${fav?"إزالة من المفضلة":"أضف إلى المفضلة"}">${ic("star")}</button><button class="ax-tb" data-axshr="${i}" aria-label="شارك صورة">${ic("share")}</button></span>`;
  return h.replace('<div class="adk-meta small muted">', '<div class="adk-meta small muted">' + tools);
};
function axItem(i){ return (ADHKAR[adkTab] || [])[i]; }
document.addEventListener("click", e=>{
  const f = e.target.closest("[data-axfav]"), s = e.target.closest("[data-axshr]");
  if (!f && !s) return;
  e.stopPropagation(); e.preventDefault(); buzz();
  const x = axItem(+(f||s).dataset[f?"axfav":"axshr"]); if (!x) return;
  if (s) return axShareImage(x);
  const kind = x._k || adkTab, o = x._o || x, key = axFavKey(kind, o); S.fav = S.fav || {};
  if (S.fav[key]) delete S.fav[key]; else S.fav[key] = {k:kind, n:o.n||"", at:Date.now()};
  save(); toast(S.fav[key] ? "أضيف إلى المفضلة" : "أزيل من المفضلة");
  if (adkTab==="xf") return renderAdhkar();
  f.classList.toggle("on", !!S.fav[key]);
}, true);

/* بناء قائمتي المفضلة وأذكاري قبل العرض */
function axBuildFav(){
  const L = [];
  Object.entries(S.fav || {}).sort((a,b)=>a[1].at-b[1].at).forEach(([key, v])=>{
    const src = ADHKAR[v.k]; if (!src || v.k==="xf") return;
    const o = src.find(x=>axFavKey(v.k, x)===key); if (o) L.push(Object.assign({}, o, {_k:v.k, _o:o}));
  });
  ADHKAR.xf = L;
}
function axBuildMine(){ (S.myk = S.myk || []).forEach((sec, j)=>{ ADHKAR["u"+j] = sec.items.map(x=>({n:x.n||"", t:esc(x.t), c:Math.max(1, x.c|0), s:x.s?esc(x.s):""})); }); }
function axEmpty(title, icon, msg){ axWrap(title, icon, `${axBack}<div class="ax-empty">${ic(icon)}<p>${msg}</p></div>`); }

/* أذكاري: قائمة الأقسام وتحريرها */
function axMine(){
  const L = S.myk = S.myk || [];
  axWrap("أذكاري", "pen", `${axBack}<p class="small muted">أنشئ أقساماً بأذكارك وأدعيتك الخاصة، مع العدد الذي تريده لكل ذكر، ويُحفظ تقدّمك فيها كل يوم.</p>
    <div class="ax-hub">${L.map((s,j)=>`<button class="ax-tile" data-axgo="u${j}"><span class="ax-i">${ic("pen")}</span><span class="ax-tx"><b>${esc(s.n)}</b><small>${AR(s.items.length)} ذكر</small></span></button>`).join("")}</div>
    <div class="ax-lvadd"><input id="mkN" placeholder="اسم القسم الجديد، مثل: أذكاري بعد العمل" maxlength="40"><button class="btn primary" id="mkAdd">${ic("plus")}قسم جديد</button></div>`);
  $("#mkAdd").onclick = ()=>{ const n = $("#mkN").value.replace(/[<>]/g,"").trim(); if (!n) return $("#mkN").focus(); L.push({n, items:[]}); save(); adkTab = "u"+(L.length-1); renderAdhkar(); };
}
function axMineEditor(j){
  const sec = S.myk[j];
  return `<section class="ax-loved ax-edit"><h3>${ic("plus")}أضف ذكراً إلى «${esc(sec.n)}»</h3>
    <input id="mkT1" placeholder="عنوان قصير (اختياري)" maxlength="60">
    <textarea id="mkT" rows="3" placeholder="نص الذكر أو الدعاء" maxlength="1500"></textarea>
    <div class="ax-lvadd"><input id="mkC" type="number" min="1" max="10000" value="1" style="flex:0 0 90px" aria-label="العدد"><input id="mkS" placeholder="المصدر أو الملاحظة (اختياري)" maxlength="120"><button class="btn primary" id="mkI">${ic("plus")}أضف</button></div>
    ${sec.items.length?`<details><summary>تعديل القسم</summary><div class="ax-mkl">${sec.items.map((x,i)=>`<div class="spread"><span>${esc(x.n || x.t.slice(0,40))}</span><span><button class="chip" data-mkup="${i}" aria-label="أعلى">${ic("up")}</button><button class="chip" data-mkdel="${i}" aria-label="حذف">${ic("x")}</button></span></div>`).join("")}</div>
      <div class="ax-lvadd"><button class="chip" id="mkRen">${ic("pen")}إعادة تسمية</button><button class="chip" id="mkDrop">${ic("x")}حذف القسم</button></div></details>`:""}
  </section>`;
}
function axBindMine(j){
  const sec = S.myk[j], rr = ()=>{ save(); renderAdhkar(); }, clr = ()=>{ const st = adkState("u"+j); Object.keys(st).forEach(k=>delete st[k]); };
  $("#view").querySelectorAll("[data-axback]").forEach(b=>b.onclick = ()=>{ adkTab = "xm"; renderAdhkar(); window.scrollTo({top:0}); });
  $("#mkI").onclick = ()=>{ const t = $("#mkT").value.replace(/[<>]/g,"").trim(); if (!t) return $("#mkT").focus();
    sec.items.push({n:$("#mkT1").value.replace(/[<>]/g,"").trim(), t, c:Math.max(1, Math.min(10000, +$("#mkC").value||1)), s:$("#mkS").value.replace(/[<>]/g,"").trim()}); rr(); };
  $("#view").querySelectorAll("[data-mkdel]").forEach(b=>b.onclick = ()=>{ if (confirm("حذف هذا الذكر؟")){ sec.items.splice(+b.dataset.mkdel, 1); clr(); rr(); } });
  $("#view").querySelectorAll("[data-mkup]").forEach(b=>b.onclick = ()=>{ const i = +b.dataset.mkup; if (i>0){ [sec.items[i-1], sec.items[i]] = [sec.items[i], sec.items[i-1]]; clr(); rr(); } });
  const ren = $("#mkRen"); if (ren) ren.onclick = ()=>{ const n = prompt("اسم القسم", sec.n); if (n && n.trim()){ sec.n = n.replace(/[<>]/g,"").trim().slice(0,40); rr(); } };
  const dr = $("#mkDrop"); if (dr) dr.onclick = ()=>{ if (!confirm(`حذف قسم «${sec.n}» كله؟`)) return; S.myk.splice(j, 1); adkTab = "xm"; rr(); };
}

/* مشاركة الذكر صورةً */
function axWrapLines(ctx, text, maxW){
  const words = text.split(/\s+/), lines = []; let cur = "";
  for (const w of words){ const t = cur ? cur + " " + w : w; if (ctx.measureText(t).width > maxW && cur){ lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
async function axCanvas(title, body, foot, theme){
  const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  try { await Promise.all([document.fonts.load('60px "Amiri Quran"'), document.fonts.load('700 48px Tajawal')]); } catch(e){}
  const T = theme || {a:"#0a3d30", b:"#0f6250", ink:"#fbf6e8", gold:"#d9bb78"};
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, T.a); g.addColorStop(1, T.b); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = T.gold; x.lineWidth = 6; x.strokeRect(40, 40, W-80, H-80); x.lineWidth = 2; x.strokeRect(58, 58, W-116, H-116);
  // eight-point stars in the corners
  const star = (cx, cy, r)=>{ x.save(); x.translate(cx, cy); x.fillStyle = T.gold; for (let k=0;k<2;k++){ x.rotate(Math.PI/4*k); x.fillRect(-r/2, -r/2, r, r); } x.restore(); };
  [[90,90],[W-90,90],[90,H-90],[W-90,H-90]].forEach(([a,b])=>star(a, b, 26));
  x.direction = "rtl"; x.textAlign = "center"; x.fillStyle = T.gold; x.font = '700 46px Tajawal, sans-serif';
  if (title) x.fillText(title, W/2, 170);
  let size = 68, lines;
  for (; size >= 34; size -= 4){ x.font = `${size}px "Amiri Quran", "Amiri", serif`; lines = axWrapLines(x, body, W-220); if (lines.length * size * 1.9 < H - 480) break; }
  const lh = size * 1.9, top = (H - lines.length * lh) / 2 + size * .6;
  x.fillStyle = T.ink; lines.forEach((l, k)=>x.fillText(l, W/2, top + k*lh));
  x.font = '400 30px Tajawal, sans-serif'; x.fillStyle = T.gold;
  axWrapLines(x, foot || "", W-240).slice(0, 3).forEach((l, k, a)=>x.fillText(l, W/2, H - 150 - (a.length-1-k)*42));
  x.font = '700 28px Tajawal, sans-serif'; x.globalAlpha = .75; x.fillText("رفيق الحفظ", W/2, H - 84); x.globalAlpha = 1;
  return c;
}
function axPlain(x){
  const d = document.createElement("div"); d.innerHTML = x.q ? quranHTML(x.q) : (x.t || "");
  d.querySelectorAll(".am").forEach(e=>e.remove()); return d.textContent.replace(/\s+/g," ");
}
function axShortSrc(x){
  if (x.q){ const v = x.q.map(r=>r.split(":")[1].replace("*","")), s = x.q[0].split(":")[0]; return `سورة ${SURAH_NAMES[s]}، ${v.length>1 ? `الآيات ${AR(v[0])}–${AR(v[v.length-1])}` : `الآية ${AR(v[0])}`}`; }
  const m = (x.s||"").match(/(رواه|متفق عليه)[^.«»]*/); return m ? m[0].trim() : "";
}
async function axShareCanvas(c, name, text){
  const blob = await new Promise(r=>c.toBlob(r, "image/png"));
  const file = new File([blob], name, {type:"image/png"});
  try { if (navigator.canShare && navigator.canShare({files:[file]})){ await navigator.share({files:[file], text}); return; } } catch(e){ if (e && e.name==="AbortError") return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href), 4000); toast("حُفظت الصورة");
}
async function axShareImage(x){
  const body = axPlain(x).trim(); if (!body) return;
  toast("جارٍ تجهيز الصورة…");
  const c = await axCanvas(x.n || "", body, axShortSrc(x));
  axShareCanvas(c, "dhikr.png", (x.n ? x.n + "\n" : "") + body);
}

/* بطاقات التهنئة */
const AX_CARDS = [
  {k:"ram", t:"رمضان مبارك", b:"أَهَلَّ اللهُ عليكم شهرَ رمضان بالخير والبركة، وأعانكم على صيامه وقيامه، وتقبّل منكم", th:{a:"#0e1a30", b:"#243a5e", ink:"#fbf6e8", gold:"#e8d39f"}},
  {k:"eid", t:"عيد مبارك", b:"تقبّل الله منا ومنكم، وكل عام وأنتم إلى الله أقرب", f:"كان أصحاب النبي ﷺ إذا التقوا يوم العيد يقول بعضهم لبعض: تقبّل الله منا ومنك", th:{a:"#0a3d30", b:"#177a63", ink:"#fbf6e8", gold:"#d9bb78"}},
  {k:"adha", t:"عيد أضحى مبارك", b:"تقبّل الله منا ومنكم صالح الأعمال، وأعاده عليكم بالخير واليُمن والبركات", th:{a:"#3b2a10", b:"#8a6a2a", ink:"#fffdf7", gold:"#f6eed9"}},
  {k:"zaw", t:"بارك الله لكما", b:"بَارَكَ اللَّهُ لَكَ، وَبَارَكَ عَلَيْكَ، وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ", f:"دعاء النبي ﷺ للمتزوج. رواه أبو داود (2130) وصححه الألباني", th:{a:"#4a1f3a", b:"#8a3d6b", ink:"#fffdf7", gold:"#f3d9a0"}},
  {k:"shf", t:"شفاك الله", b:"لَا بَأْسَ، طَهُورٌ إِنْ شَاءَ اللَّهُ. أسأل الله العظيم رب العرش العظيم أن يشفيك", f:"من هدي النبي ﷺ في عيادة المريض", th:{a:"#0a3d30", b:"#0f6250", ink:"#fbf6e8", gold:"#d9bb78"}},
];
let axCardSel = "ram";
function axCards(){
  const cd = AX_CARDS.find(x=>x.k===axCardSel) || AX_CARDS[0];
  axWrap("بطاقات التهنئة", "heart", `${axBack}
    <div class="seg ax-cseg">${AX_CARDS.map(x=>`<button class="${x.k===cd.k?"on":""}" data-axcard="${x.k}">${x.t}</button>`).join("")}</div>
    <div class="ax-lvadd"><input id="cdFrom" placeholder="اسمك ليظهر على البطاقة (اختياري)" maxlength="30" value="${esc(S.cardFrom||"")}"><button class="btn primary" id="cdShare">${ic("share")}أرسل البطاقة</button></div>
    <div class="ax-cprev"><canvas id="cdPrev" width="1080" height="1350"></canvas></div>`);
  const draw = async ()=>{ const from = (S.cardFrom||"").trim(); const c = await axCanvas(cd.t, cd.b, [cd.f, from ? "من: " + from : ""].filter(Boolean).join(" · "), cd.th); const p = $("#cdPrev"); if (p) p.getContext("2d").drawImage(c, 0, 0); return c; };
  draw();
  $("#view").querySelectorAll("[data-axcard]").forEach(b=>b.onclick = ()=>{ axCardSel = b.dataset.axcard; axCards(); });
  $("#cdFrom").onchange = ()=>{ S.cardFrom = $("#cdFrom").value.replace(/[<>]/g,"").trim(); save(); draw(); };
  $("#cdShare").onclick = async ()=>{ S.cardFrom = $("#cdFrom").value.replace(/[<>]/g,"").trim(); save(); axShareCanvas(await draw(), "card.png", cd.t); };
}

/* كتيّب الأذكار للطباعة أو الحفظ PDF */
function axBooklet(){
  const ks = ["m","e","p","y","f","w","s","r","j","g","k","xa","xd","xu","xc","xl","xz","xh","xf"].filter(k=>ADHKAR[k] && ADHKAR[k].length);
  const sel = S.bookSel = S.bookSel || {m:1, e:1};
  axWrap("كتيّب الأذكار", "book", `${axBack}<p class="small muted">اختر الأقسام ثم اضغط «اطبع أو احفظ PDF». في الآيفون: من نافذة الطباعة اضغط مشاركة ثم «حفظ في الملفات» ليصير ملف PDF.</p>
    <div class="ax-bk">${ks.map(k=>`<label class="chip ${sel[k]?"on":""}"><input type="checkbox" data-bk="${k}" ${sel[k]?"checked":""}>${AX_KIND_NAME[k]||k} <small class="num">${AR(ADHKAR[k].length)}</small></label>`).join("")}</div>
    <button class="btn primary" id="bkGo">${ic("book")}اطبع أو احفظ PDF</button>`);
  $("#view").querySelectorAll("[data-bk]").forEach(i=>i.onchange = ()=>{ if (i.checked) sel[i.dataset.bk] = 1; else delete sel[i.dataset.bk]; save(); i.closest("label").classList.toggle("on", i.checked); });
  $("#bkGo").onclick = ()=>{
    const pick = ks.filter(k=>sel[k]); if (!pick.length) return toast("اختر قسماً واحداً على الأقل");
    let pr = $("#axPrint"); if (!pr){ pr = document.createElement("div"); pr.id = "axPrint"; document.body.appendChild(pr); }
    pr.innerHTML = `<header><h1>كتيّب الأذكار</h1><p>من القرآن الكريم والسنة الصحيحة · رفيق الحفظ</p></header>` + pick.map(k=>`<section><h2>${AX_KIND_NAME[k]||k}</h2>${ADHKAR[k].map(x=>`<article>${x.n?`<h3>${x.n}</h3>`:""}${x.q?`${x.pre?`<p class="pre">${x.pre}</p>`:""}<div class="q">${quranHTML(x.q)}</div>`:`<div class="t">${x.t}</div>`}<p class="m">${x.c>1?`<b>${AR(x.c)} مرات</b> · `:""}${axShortSrc(x)}</p></article>`).join("")}</section>`).join("");
    document.body.classList.add("ax-printing");
    const done = ()=>{ document.body.classList.remove("ax-printing"); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done); setTimeout(()=>window.print(), 300); setTimeout(done, 60000);
  };
}

/* العدّ بالصوت في السبحة */
const AX_SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let axVoice = null;
const axNorm = s => s.replace(/[\u064B-\u0652\u0670\u0640]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه");
function axVoiceKey(t){ const w = axNorm(t).split(/\s+/).filter(Boolean); return w[0]==="لا" ? "اله" : w[0]==="الله" && w[1] ? w[1] : w[0] || ""; }
function axVoiceStop(){ if (!axVoice) return; axVoice.on = false; try { axVoice.r.stop(); } catch(e){} axVoice = null; const b = $("#axMic"); if (b){ b.classList.remove("on"); b.lastChild.textContent = "عدّ بالصوت"; } }
function axVoiceStart(){
  const r = new AX_SR(); r.lang = "ar-SA"; r.continuous = true; r.interimResults = false;
  axVoice = {r, on:true};
  r.onresult = e=>{ for (let k=e.resultIndex; k<e.results.length; k++){ if (!e.results[k].isFinal) continue;
      const said = axNorm(e.results[k][0].transcript), key = axVoiceKey(tbCur().x.t); if (!key) continue;
      const n = said.split(/\s+/).filter(w=>w.replace(/^و/,"")===key || w===key).length; for (let j=0;j<n;j++) tbTap(); } };
  r.onerror = ev=>{ if (ev.error==="not-allowed" || ev.error==="service-not-allowed"){ toast("اسمح للبرنامج باستعمال الميكروفون"); axVoiceStop(); } };
  r.onend = ()=>{ if (axVoice && axVoice.on && tab==="adhkar" && adkTab==="t") try { r.start(); } catch(e){} else axVoiceStop(); };
  try { r.start(); } catch(e){ axVoiceStop(); return; }
  const b = $("#axMic"); if (b){ b.classList.add("on"); b.lastChild.textContent = "أوقف العدّ بالصوت"; }
}
const _renderTasbihAX = renderTasbih;
renderTasbih = function(){
  _renderTasbihAX.apply(this, arguments);
  if (!AX_SR) return;
  const p = $("#view .panel"); if (!p || $("#axMic")) return;
  p.insertAdjacentHTML("beforeend", `<div class="ax-mic"><button class="btn ${axVoice?"on":""}" id="axMic">${ic("mic")}<span>${axVoice?"أوقف العدّ بالصوت":"عدّ بالصوت"}</span></button><small class="muted">قل الذكر بصوت مسموع فيعدّه البرنامج وحده. يحتاج الإنترنت في أغلب الأجهزة.</small></div>`);
  $("#axMic").onclick = ()=>{ buzz(); axVoice ? axVoiceStop() : axVoiceStart(); };
};

/* التوجيه */
const _renderAdhkarAX2 = renderAdhkar;
renderAdhkar = function(){
  if (adkTab!=="t") axVoiceStop();
  if (adkTab==="xf"){ axBuildFav(); if (!ADHKAR.xf.length) return axEmpty("المفضلة", "star", "لا شيء في المفضلة بعد. اضغط النجمة تحت أي ذكر ليظهر هنا."); }
  if (adkTab==="xm") return axMine();
  if (adkTab==="xg") return axCards();
  if (adkTab==="xp") return axBooklet();
  if (/^u\d+$/.test(adkTab)){
    axBuildMine(); const j = +adkTab.slice(1); if (!S.myk[j]){ adkTab = "xm"; return axMine(); }
    if (!ADHKAR[adkTab].length){ axWrap(esc(S.myk[j].n), "pen", `${axBack}${axMineEditor(j)}`); return axBindMine(j); }
  }
  _renderAdhkarAX2.apply(this, arguments);
  const v = $("#view");
  if (adkTab==="xf" || /^u\d+$/.test(adkTab)){
    const h2 = v.querySelector(".panel h2"); if (h2) h2.textContent = adkTab==="xf" ? "المفضلة" : S.myk[+adkTab.slice(1)].n;
    const intro = v.querySelector(".panel p.small.muted");
    if (intro) intro.outerHTML = `${axBack}<p class="small muted">${adkTab==="xf" ? "الأذكار التي أضفتها بالنجمة، من كل الأقسام." : "قسمك الخاص. أضف أذكارك من الأسفل."}</p>`;
    const note = [...v.querySelectorAll("p.note")].pop(); if (note) note.textContent = adkTab==="xf" ? "كل ذكر يبقى بمصدره ودرجته كما في قسمه الأصلي." : "هذه نصوص أضفتها بنفسك.";
    v.querySelectorAll("[data-axback]").forEach(b=>b.onclick = ()=>{ adkTab = /^u/.test(adkTab) ? "xm" : "x"; renderAdhkar(); window.scrollTo({top:0}); });
    if (/^u\d+$/.test(adkTab)){ const a = v.querySelector(".adks"); if (a) a.insertAdjacentHTML("afterend", axMineEditor(+adkTab.slice(1))); axBindMine(+adkTab.slice(1)); }
  }
};
