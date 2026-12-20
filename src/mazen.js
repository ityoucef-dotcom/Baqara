/* ----- الأذكار بصوت مازن: تسجيلات واضحة جاهزة (vidIQ) بدل صوت الجهاز، وصوت الجهاز للباقي ----- */
// each recorded du'a is audio/mazen/<hash>.mp3, hash = FNV-1a (32-bit) of the text without tags, trimmed
const MAZEN_FILES = new Set([]);
function mzHash(t){ let h = 0x811c9dc5; const s = String(t||"").replace(/<[^>]+>/g,"").trim(); for (let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ("0000000"+h.toString(16)).slice(-8); }
const mzOn = () => ADA().mz !== false;
const mzURL = t => { const k = mzHash(t); return MAZEN_FILES.has(k) ? `audio/mazen/${k}.mp3` : ""; };
function mzPlay(url, tok){
  const a = ADA(), el = AP.audio, r = a.rate>=1 ? 1.1 : a.rate<=0.7 ? 0.85 : 1;
  return new Promise(res=>{ if (tok !== AP.tok) return res();
    const done = ()=>{ el.playbackRate = 1; res(); };
    el.onended = el.onerror = done; el.src = url; try { el.preservesPitch = true; } catch(e){} el.playbackRate = r;
    el.play().catch(done); });
}
const _adaSayMz = adaSay;
adaSay = async function(text, tok){ const u = mzOn() && mzURL(text); if (u) return mzPlay(u, tok); return _adaSayMz(text, tok); };
// settings: a switch for Mazen's voice at the top of «صوت الأدعية»
const _openAdaSheetMz = openAdaSheet;
openAdaSheet = async function(){
  await _openAdaSheetMz();
  const sh = $("#shBody"); if (!sh) return;
  const h = [...sh.querySelectorAll("h3.hsec")].find(x=>x.textContent.includes("صوت الأدعية")); if (!h) return;
  h.insertAdjacentHTML("afterend", `<div class="mz-row"><button class="chip ${mzOn()?"on":""}" id="mzT">${ic(mzOn()?"check":"mic")}صوت مازن الواضح (مسجّل)</button>
    <button class="btn ghost" id="mzTry">${ic("play")}استمع</button></div>
    <p class="small muted">${AR(MAZEN_FILES.size)} دعاءً مسجّلاً بصوت مازن، وما لم يُسجَّل بعد يُقرأ بصوت الجهاز المختار أدناه.</p>`);
  $("#mzT").onclick = ()=>{ ADA().mz = !mzOn(); save(); openAdaSheet(); };
  $("#mzTry").onclick = ()=>{ const x = (ADHKAR.m||[]).find(x=>!x.q && mzURL(x.t)); if (x) mzPlay(mzURL(x.t), ++AP.tok); else toast("لا توجد تسجيلات بعد"); };
};
