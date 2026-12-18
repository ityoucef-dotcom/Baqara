/* ----- الاستماع إلى الأذكار: الآيات بصوت القارئ المختار، والأدعية بأصوات الجهاز العربية ----- */
function ADA(){ S.adka = S.adka || {}; const a = S.adka; if (!a.rec) a.rec = reciter().id; if (!a.rep) a.rep = "3"; if (!a.rate) a.rate = 0.85; return a; }
const ADA_NATIVE = () => window.NATIVE_APP && window.Capacitor && window.Capacitor.getPlatform && window.Capacitor.getPlatform()==="android" && window.Capacitor.Plugins && window.Capacitor.Plugins.RafiqAlarms;
const AP = { on:false, paused:false, list:null, kind:"", i:0, k:0, n:1, audio:new Audio(), tok:0 };
/* --- speech --- */
let adaVoicesCache = null;
async function adaVoices(){
  if (ADA_NATIVE()){ try { const r = await ADA_NATIVE().ttsVoices(); return (r.voices||[]).map(v=>({id:v.name, n:v.label||v.name, lang:v.lang})); } catch(e){ return []; } }
  const ss = window.speechSynthesis; if (!ss) return [];
  let v = ss.getVoices(); if (!v.length) await new Promise(r=>{ ss.onvoiceschanged = r; setTimeout(r, 1200); }); v = ss.getVoices();
  return v.filter(x=>/^ar/i.test(x.lang)).map(x=>({id:x.voiceURI||x.name, n:x.name, lang:x.lang, _v:x}));
}
// split long text so browsers do not cut it off
const adaChunks = t => { const out = []; String(t).replace(/<[^>]+>/g,"").split(/(?<=[.،؛:!؟])\s+/).forEach(s=>{ if (!s.trim()) return; const L = out[out.length-1]; if (L && (L + " " + s).length < 180) out[out.length-1] = L + " " + s; else out.push(s); }); return out; };
async function adaSay(text, tok){
  const a = ADA();
  if (ADA_NATIVE()){ for (const c of adaChunks(text)){ if (tok !== AP.tok) return; await ADA_NATIVE().ttsSpeak({text:c, voice:a.voice||"", rate:a.rate}); } return; }
  const ss = window.speechSynthesis; if (!ss) throw new Error("no tts");
  const V = await adaVoices(), voice = (V.find(v=>v.id===a.voice) || V[0] || {})._v;
  for (const c of adaChunks(text)){
    if (tok !== AP.tok) return;
    await new Promise(res=>{ const u = new SpeechSynthesisUtterance(c); u.lang = voice ? voice.lang : "ar-SA"; if (voice) u.voice = voice; u.rate = a.rate; u.onend = u.onerror = ()=>res(); ss.speak(u); });
  }
}
function adaPlayURL(url, tok){
  return new Promise(res=>{ if (tok !== AP.tok) return res(); const el = AP.audio; el.onended = el.onerror = ()=>res(); el.src = url; el.play().catch(()=>res()); });
}
const adaURL = (s, a) => { const r = RECITERS.find(x=>x.id===ADA().rec) || RECITERS[0], k = String(s).padStart(3,"0") + String(a).padStart(3,"0");
  return +s===2 && r===RECITERS[0] ? `audio/${k}.mp3` : (r.base || AUDIO_BASE) + r.id + "/" + k + ".mp3"; };
async function adaItem(x, tok){
  if (x.q){
    if (/بسم الله/.test(x.pre||"")) await adaPlayURL(adaURL(1,1), tok);
    else if (x.pre) await adaSay(x.pre, tok);
    for (const r of x.q){ if (tok !== AP.tok) return; const [s, a] = r.replace("*","").split(":"); await adaPlayURL(adaURL(s, a), tok); }
  } else await adaSay(x.t, tok);
}
const adaReps = x => { const m = ADA().rep; return m==="1" ? 1 : m==="all" ? x.c : Math.min(x.c, 3); };
/* --- queue --- */
async function adaRun(){
  const tok = ++AP.tok;
  while (AP.on && tok === AP.tok && AP.i < AP.list.length){
    const x = AP.list[AP.i]; AP.n = adaReps(x); adaMark();
    for (; AP.k < AP.n; AP.k++){
      if (!AP.on || tok !== AP.tok) return; adaBar();
      try { await adaItem(x, tok); } catch(e){ toast("لا يوجد صوت عربي في الجهاز، أضفه من الإعدادات"); return adaStop(); }
      if (tok !== AP.tok) return;
      await new Promise(r=>setTimeout(r, 450));
    }
    AP.i++; AP.k = 0;
  }
  if (tok === AP.tok && AP.on){ adaStop(); toast("انتهت الأذكار، تقبّل الله منك"); }
}
function adaHalt(){ AP.tok++; try { AP.audio.pause(); } catch(e){} try { window.speechSynthesis && speechSynthesis.cancel(); } catch(e){} try { ADA_NATIVE() && ADA_NATIVE().ttsStop(); } catch(e){} }
function adaStart(kind, from=0){ adaHalt(); AP.kind = kind; AP.list = ADHKAR[kind]; AP.i = from; AP.k = 0; AP.on = true; AP.paused = false; adaBar(); adaRun(); }
function adaStop(){ adaHalt(); AP.on = false; AP.paused = false; document.querySelectorAll(".adk.adk-now").forEach(e=>e.classList.remove("adk-now")); const b = $("#adaBar"); if (b) b.remove(); document.body.classList.remove("ada-on"); adaBtns(); }
function adaToggle(){ if (!AP.on) return; if (AP.paused){ AP.paused = false; adaRun(); } else { AP.paused = true; adaHalt(); } adaBar(); }
function adaSkip(d){ if (!AP.on) return; adaHalt(); AP.i = Math.max(0, Math.min(AP.list.length-1, AP.i + d)); AP.k = 0; AP.paused = false; adaRun(); }
function adaMark(){
  document.querySelectorAll(".adk.adk-now").forEach(e=>e.classList.remove("adk-now"));
  if (tab!=="adhkar" || adkTab!==AP.kind) return;
  const el = document.querySelector(`[data-adk="${AP.i}"]`); if (el){ el.classList.add("adk-now"); el.scrollIntoView({behavior:"smooth", block:"center"}); }
  adaBtns();
}
function adaBtns(){ document.querySelectorAll("[data-adkp]").forEach(b=>{ const on = AP.on && !AP.paused && AP.kind===adkTab && +b.dataset.adkp===AP.i; b.innerHTML = ic(on?"pause":"play"); b.classList.toggle("on", on); }); const all = $("#adaAll"); if (all) all.innerHTML = AP.on && AP.kind===adkTab ? `${ic("pause")}إيقاف الاستماع` : `${ic("play")}استمع إلى الأذكار`; }
function adaBar(){
  let b = $("#adaBar");
  if (!b){ b = document.createElement("div"); b.id = "adaBar"; b.className = "adabar"; document.body.appendChild(b); document.body.classList.add("ada-on"); }
  const x = AP.list[AP.i] || {}, title = x.n || (x.t||"").slice(0, 40);
  b.innerHTML = `<div class="adabar-in">
    <button class="pbtn" data-ada="prev" aria-label="السابق">${ic("next")}</button>
    <button class="pbtn play" data-ada="play" aria-label="تشغيل أو إيقاف مؤقت">${ic(AP.paused?"play":"pause")}</button>
    <button class="pbtn" data-ada="next" aria-label="التالي">${ic("prev")}</button>
    <div class="now"><b>${esc(title)}</b><small class="muted">${AR(AP.i+1)} من ${AR(AP.list.length)}${AP.n>1?` · المرة ${AR(Math.min(AP.k+1,AP.n))} من ${AR(AP.n)}`:""}</small></div>
    <button class="pbtn" data-ada="set" aria-label="الأصوات">${ic("gear")}</button>
    <button class="pbtn" data-ada="stop" aria-label="إغلاق">${ic("x")}</button></div>`;
  adaBtns();
}
document.addEventListener("click", e=>{
  const a = e.target.closest("[data-ada]");
  if (a){ const d = a.dataset.ada; if (d==="play") adaToggle(); else if (d==="stop") adaStop(); else if (d==="next") adaSkip(1); else if (d==="prev") adaSkip(-1); else if (d==="set") openAdaSheet(); return; }
  const p = e.target.closest("[data-adkp]");
  if (p){ e.stopPropagation(); e.preventDefault(); const i = +p.dataset.adkp; if (AP.on && AP.kind===adkTab && AP.i===i && !AP.paused) adaToggle(); else adaStart(adkTab, i); return; }
  if (e.target.closest("#adaAll")){ e.stopPropagation(); if (AP.on && AP.kind===adkTab) adaStop(); else adaStart(adkTab, 0); return; }
  if (e.target.closest("#adaSet")){ e.stopPropagation(); openAdaSheet(); }
}, true);
/* --- settings sheet --- */
async function openAdaSheet(){
  const a = ADA(), V = await adaVoices();
  openSheet(`<h2 id="shTitle">أصوات الأذكار</h2>
    <p class="small muted">الآيات (آية الكرسي والمعوّذات وغيرها) تُتلى بصوت القارئ الذي تختاره، والأدعية النبوية تُقرأ بصوت من أصوات الجهاز العربية.</p>
    <h3 class="hsec">قارئ الآيات</h3>
    <div class="ada-list">${RECITERS.map(r=>`<button class="chip ${r.id===a.rec?"on":""}" data-adarec="${r.id}">${ic(r.id===a.rec?"check":"mic")}${r.n}</button>`).join("")}</div>
    <h3 class="hsec">صوت الأدعية</h3>
    ${V.length ? `<div class="ada-list">${V.map((v,i)=>`<button class="chip ${(a.voice?v.id===a.voice:i===0)?"on":""}" data-adavoice="${esc(v.id)}">${ic("mic")}${esc(v.n)}</button>`).join("")}</div>
      <button class="btn" id="adaTry">${ic("play")}جرّب الصوت</button>`
      : `<p class="small">لا يوجد صوت عربي مثبّت في الجهاز. ${ADA_NATIVE()?"ثبّته من: الإعدادات ← النظام ← اللغة ← تحويل النص إلى كلام ← محرّك Google ← تثبيت البيانات الصوتية ← العربية.":"على الآيفون: الإعدادات ← تسهيلات الاستخدام ← المحتوى المنطوق ← الأصوات ← العربية، ونزّل صوت «ماجد»."}</p>`}
    <p class="small muted">${ADA_NATIVE()?"لأصوات أكثر: ثبّت بيانات العربية في محرّك Google للنطق، ففيه عدة أصوات رجالية ونسائية.":"لأصوات أكثر على الآيفون: الإعدادات ← تسهيلات الاستخدام ← المحتوى المنطوق ← الأصوات ← العربية."}</p>
    <h3 class="hsec">التكرار</h3>
    <div class="seg">${[["1","مرة واحدة"],["3","حتى ٣ مرات"],["all","حسب العدد كاملاً"]].map(([k,l])=>`<button class="${a.rep===k?"on":""}" data-adarep="${k}">${l}</button>`).join("")}</div>
    <h3 class="hsec">سرعة القراءة</h3>
    <div class="seg">${[[0.7,"بطيئة"],[0.85,"متوسطة"],[1,"عادية"]].map(([k,l])=>`<button class="${a.rate===k?"on":""}" data-adarate="${k}">${l}</button>`).join("")}</div>
    <div class="row"><button class="btn ghost" data-close>إغلاق</button></div>`);
  const sh = $("#shBody");
  sh.querySelectorAll("[data-adarec]").forEach(b=>b.onclick = ()=>{ a.rec = b.dataset.adarec; save(); openAdaSheet(); adaPlayURL(adaURL(1,1), ++AP.tok); });
  sh.querySelectorAll("[data-adavoice]").forEach(b=>b.onclick = ()=>{ a.voice = b.dataset.adavoice; save(); openAdaSheet(); adaSay("سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", ++AP.tok); });
  sh.querySelectorAll("[data-adarep]").forEach(b=>b.onclick = ()=>{ a.rep = b.dataset.adarep; save(); openAdaSheet(); });
  sh.querySelectorAll("[data-adarate]").forEach(b=>b.onclick = ()=>{ a.rate = +b.dataset.adarate; save(); openAdaSheet(); });
  const t = $("#adaTry"); if (t) t.onclick = ()=>adaSay("أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ", ++AP.tok);
}
/* --- hooks into the adhkar page --- */
const _adkCardA = adkCard;
adkCard = function(kind, x, i, st){
  return _adkCardA(kind, x, i, st).replace(`data-adk="${i}">`, `data-adk="${i}"><button class="adk-play" data-adkp="${i}" aria-label="استمع">${ic("play")}</button>`);
};
const _raAda = renderAdhkar;
renderAdhkar = function(){ _raAda();
  if (tab!=="adhkar" || adkTab==="t") return;
  const adks = document.querySelector(".adks"); if (!adks) return;
  adks.insertAdjacentHTML("beforebegin", `<div class="row ada-row"><button class="btn primary" id="adaAll">${ic("play")}استمع إلى الأذكار</button><button class="btn" id="adaSet">${ic("mic")}القارئ والصوت</button></div>`);
  if (AP.on && AP.kind===adkTab) adaMark(); else adaBtns();
};
