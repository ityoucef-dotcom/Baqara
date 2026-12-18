/* listen in the mushaf: verse by verse with the chosen reciter, the page turns by itself */
const MQA = {au:new Audio(), s:0, a:0, on:false, basm:false};
const mqaUrl = (s, a) => audioURL(a, s);
function mqaStopOthers(){ try { if (PL.el && !PL.el.paused) PL.el.pause(); } catch(e){} try { if (typeof FS!=="undefined" && FS.au && !FS.au.paused) FS.au.pause(); } catch(e){} }
function mqaStart(){
  const box = $("#mqPg"); if (!box) return;
  const sel = box.querySelector(".v.sel[data-sa]") || box.querySelector(".v.mqa-on[data-sa]") || box.querySelector(".v[data-sa]");
  if (!sel) return;
  const [s, a] = sel.dataset.sa.split(":").map(Number);
  mqaStopOthers(); MQA.s = s; MQA.a = a; MQA.on = true; mqaLoad(a===1 && s!==1 && s!==9);
}
function mqaLoad(basm){
  MQA.basm = !!basm;
  MQA.au.src = basm ? mqaUrl(1, 1) : mqaUrl(MQA.s, MQA.a); MQA.au.playbackRate = S.prefs.rate || 1;
  const p = MQA.au.play(); if (p && p.catch) p.catch(()=>{ MQA.on = false; mqaUI(); toast("تعذّر التشغيل، تحقّق من الاتصال"); });
  mqaFollow(); mqaUI(); mqaMeta();
  const nx = mqaNext(); if (nx){ const pre = new Audio(); pre.preload = "auto"; pre.src = mqaUrl(nx[0], nx[1]); }
}
function mqaNext(){ const v = QALL.surahs[MQA.s].verses; return MQA.a < v.length ? [MQA.s, MQA.a+1] : (S.prefs.mqaCont && MQA.s < 114 ? [MQA.s+1, 1] : null); }
MQA.au.addEventListener("ended", ()=>{
  if (!MQA.on) return;
  if (MQA.basm){ mqaLoad(false); return; }
  const nx = mqaNext();
  if (!nx){ MQA.on = false; mqaUI(); toast(`تمّت سورة ${QALL.surahs[MQA.s].name}`); return; }
  [MQA.s, MQA.a] = nx; mqaLoad(MQA.a===1 && MQA.s!==9);
});
function mqaToggle(){ buzz();
  if (MQA.on){ MQA.au.pause(); MQA.on = false; mqaUI(); return; }
  const box = $("#mqPg"), sel = box && box.querySelector(".v.sel[data-sa]");
  if (MQA.s && MQA.au.src && MQA.au.currentTime > 0 && !MQA.au.ended && !(sel && sel.dataset.sa !== MQA.s+":"+MQA.a)){
    mqaStopOthers(); MQA.on = true; const p = MQA.au.play(); if (p && p.catch) p.catch(()=>{}); mqaUI(); return; }
  mqaStart();
}
function mqaHalt(){ MQA.au.pause(); MQA.on = false; MQA.s = 0; }
// keep the verse being read on screen: turn the page when it moves on
function mqaFollow(){
  const box = $("#mqPg"); if (!box) return;
  const pg = QALL.surahs[MQA.s].verses[MQA.a-1].p;
  if (S.mq && S.mq.p !== pg){ const nb = $("#mqNext"), pb = $("#mqPrev"); const d = pg - S.mq.p;
    if (d === 1 && nb) nb.click(); else if (d === -1 && pb) pb.click(); else { const ov = box.closest(".mqr"); if (ov){ ov.remove(); mqaHook = true; openMushafAt(pg); } } }
  const b2 = $("#mqPg"); if (!b2) return;
  b2.querySelectorAll(".v.mqa-on").forEach(x=>x.classList.remove("mqa-on"));
  const v = b2.querySelector(`.v[data-sa="${MQA.s}:${MQA.a}"]`);
  if (v){ v.classList.add("mqa-on"); const r = v.getBoundingClientRect(), br = b2.getBoundingClientRect(); if (r.top < br.top+40 || r.bottom > br.bottom-90) v.scrollIntoView({block:"center", behavior:"smooth"}); }
}
let mqaHook = false;
function mqaUI(){
  const bar = $("#mqaBar"); if (!bar) return;
  const r = reciter(), cur = MQA.s ? `سورة ${QALL.surahs[MQA.s].name} · الآية ${AR(MQA.a)}` : "اضغط آية لتبدأ منها، أو ابدأ من أول الصفحة";
  bar.innerHTML = `<button class="mqa-rec" id="mqaRec" aria-label="اختر القارئ">${ic("mic")}<span><b>${r.n}</b><small>${cur}</small></span><i>${ic("next")}</i></button>
    <button class="mqa-c ${S.prefs.mqaCont?"on":""}" id="mqaCont" aria-pressed="${!!S.prefs.mqaCont}" title="أكمل إلى السورة التالية">${ic("repeat")}</button>
    <button class="mqa-p" id="mqaPlay" aria-label="${MQA.on?"إيقاف":"استمع"}">${MQA.on ? ic("pause") : ic("play")}</button>`;
  $("#mqaPlay").onclick = mqaToggle;
  $("#mqaCont").onclick = ()=>{ buzz(); S.prefs.mqaCont = !S.prefs.mqaCont; save(); mqaUI(); toast(S.prefs.mqaCont ? "يكمل التلاوة إلى السورة التالية" : "يتوقف عند نهاية السورة"); };
  $("#mqaRec").onclick = ()=>{ const was = MQA.on; if (was){ MQA.au.pause(); MQA.on = false; }
    openReciters(()=>{ closeSheet(); mqaUI(); if (was && MQA.s){ MQA.on = true; mqaLoad(MQA.basm); } }); };
}
function mqaMeta(){ try { if (!("mediaSession" in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({title:`سورة ${QALL.surahs[MQA.s].name} · ${AR(MQA.a)}`, artist:reciter().n, album:"المصحف", artwork:[{src:"icon-512.png",sizes:"512x512",type:"image/png"}]});
  navigator.mediaSession.setActionHandler("play", ()=>{ if (!MQA.on) mqaToggle(); });
  navigator.mediaSession.setActionHandler("pause", ()=>{ if (MQA.on) mqaToggle(); });
  navigator.mediaSession.setActionHandler("nexttrack", ()=>{ const nx = mqaNext(); if (nx){ [MQA.s, MQA.a] = nx; MQA.on = true; mqaLoad(false); } });
  navigator.mediaSession.setActionHandler("previoustrack", ()=>{ if (MQA.a > 1){ MQA.a--; MQA.on = true; mqaLoad(false); } });
} catch(e){} }

const _omqA = openMushafAt;
openMushafAt = function(pg, sa){
  const keep = mqaHook; mqaHook = false;
  if (!keep) mqaHalt();
  _omqA(pg, sa);
  const ov = [...document.querySelectorAll(".mqr")].pop(); if (!ov) return;
  ov.insertAdjacentHTML("beforeend", `<div class="mqa" id="mqaBar"></div>`);
  ov.classList.add("has-mqa");
  const x = ov.querySelector("#mqX"); if (x) x.addEventListener("click", mqaHalt);
  mqaUI(); if (keep) mqaFollow();
};
