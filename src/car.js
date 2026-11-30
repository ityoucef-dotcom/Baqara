/* ----- دعاء الركوب في السيارة: يُقرأ صوتياً عند الاتصال ببلوتوث السيارة (أندرويد) أو عبر أتمتة الاختصارات (آيفون) ----- */
const CAR_RUKUB = {n:"دعاء ركوب السيارة أو الدابة",
  t:"بِسْمِ اللَّهِ، الْحَمْدُ لِلَّهِ، سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ. الْحَمْدُ لِلَّهِ، الْحَمْدُ لِلَّهِ، الْحَمْدُ لِلَّهِ. اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ. سُبْحَانَكَ إِنِّي ظَلَمْتُ نَفْسِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.",
  c:1, s:"فعله علي رضي الله عنه حين ركب دابته وقال: رأيت النبي ﷺ فعل كما فعلت. رواه أبو داود (2602) والترمذي (3446) وقال: حسن صحيح، وصححه الألباني"};
if (ADHKAR.s && !ADHKAR.s.some(x=>x.n===CAR_RUKUB.n)) ADHKAR.s.unshift(CAR_RUKUB);
const CAR_SAFAR = () => (ADHKAR.s||[]).find(x=>/خارجاً إلى سفر/.test(x.n));
function CARS(){ S.car = S.car || {on:false, travel:true, addr:"", name:""}; return S.car; }
// text to speak: plain words (the TTS reads the diacritics), one line per sentence
function carSpeechParts(travel){
  const P = [CAR_RUKUB.t]; const sf = CAR_SAFAR();
  if (travel && sf) P.push(sf.t);
  return P;
}
const CAR_NATIVE = () => window.NATIVE_APP && window.Capacitor && window.Capacitor.getPlatform && window.Capacitor.getPlatform()==="android" && window.Capacitor.Plugins && window.Capacitor.Plugins.RafiqAlarms;
let carUtter = null;
function carSpeak(travel){
  const parts = carSpeechParts(travel);
  if (CAR_NATIVE()) { CAR_NATIVE().carSpeak({parts}).catch(()=>toast("تعذّر التشغيل: ثبّت صوت العربية في إعدادات تحويل النص إلى كلام")); return; }
  const ss = window.speechSynthesis; if (!ss){ toast("المتصفح لا يدعم القراءة الصوتية"); return; }
  if (ss.speaking){ ss.cancel(); return; }
  const v = ss.getVoices().find(v=>/^ar/i.test(v.lang));
  parts.forEach(t=>{ const u = new SpeechSynthesisUtterance(t); u.lang = "ar-SA"; if (v) u.voice = v; u.rate = .85; ss.speak(u); carUtter = u; });
  if (!v) setTimeout(()=>{ if (!ss.getVoices().some(v=>/^ar/i.test(v.lang))) toast("لا يوجد صوت عربي في الجهاز، أضفه من إعدادات اللغة"); }, 800);
}
function carGuideIOS(){
  const all = carSpeechParts(CARS().travel).join(" ");
  return `<ol class="car-steps">
    <li>افتح تطبيق <b>الاختصارات</b> (Shortcuts) ثم تبويب <b>الأتمتة</b>، واضغط <b>+</b>.</li>
    <li>اختر <b>بلوتوث</b> (Bluetooth)، ثم اختر جهاز سيارتك، وفعّل <b>عند الاتصال</b>. (أو اختر <b>CarPlay</b> إن كانت سيارتك تدعمه.)</li>
    <li>اختر <b>تشغيل فوراً</b> (Run Immediately) ثم <b>التالي</b>.</li>
    <li>أضف إجراء <b>قراءة النص</b> (Speak Text)، والصق فيه النص بزر النسخ أدناه.</li>
    <li>اضغط على السهم في الإجراء واختر اللغة <b>العربية</b> والصوت <b>ماجد</b>، والسرعة أبطأ قليلاً.</li>
  </ol>
  <div class="row"><button class="btn primary" id="carCopy">${ic("copy")}نسخ نص الدعاء</button><button class="btn" id="carTest">${ic("play")}تجربة الصوت</button></div>
  <textarea class="car-txt" readonly>${esc(all)}</textarea>`;
}
async function openCarSheet(){
  const c = CARS(), nat = CAR_NATIVE();
  let devs = [], perm = "";
  if (nat){ try { const r = await nat.carDevices(); devs = r.devices || []; perm = r.permission; } catch(e){ perm = "error"; } }
  openSheet(`<h2 id="shTitle">دعاء الركوب في السيارة</h2>
    <p class="small muted">إذا ركبت السيارة قرأ البرنامج دعاء الركوب${c.travel?" ثم دعاء السفر":""} بصوت مسموع من سماعات السيارة. الدعاء من حديث علي رضي الله عنه عند أبي داود والترمذي، ودعاء السفر من صحيح مسلم.</p>
    <div class="set">
      <div class="set-r"><span>دعاء السفر أيضاً<small class="muted"> (للسفر خارج المدينة)</small></span><button class="btn ${c.travel?"primary":""}" id="carTravel">${c.travel?"مفعّل":"غير مفعّل"}</button></div>
    ${nat ? `
      <div class="set-r"><span>تشغيل تلقائي عند الاتصال بالسيارة</span><button class="btn ${c.on?"primary":""}" id="carOn">${c.on?"مفعّل":"فعّل"}</button></div>
      ${perm!=="granted" ? `<p class="small">يحتاج البرنامج إذن «الأجهزة القريبة» ليعرف متى يتصل الهاتف ببلوتوث السيارة.</p><button class="btn primary" id="carPerm">${ic("bell")}السماح بالوصول إلى البلوتوث</button>` :
        `<p class="small"><b>اختر سيارتك</b> من أجهزة البلوتوث المقترنة:</p>
         <div class="car-devs">${devs.length ? devs.map(d=>`<button class="chip ${d.address===c.addr?"on":""}" data-cardev="${esc(d.address)}" data-carname="${esc(d.name||d.address)}">${ic("car")}${esc(d.name||d.address)}</button>`).join("") : `<p class="small muted">لا توجد أجهزة مقترنة. اقرن الهاتف بالسيارة أولاً من إعدادات البلوتوث.</p>`}</div>`}
      <div class="row"><button class="btn" id="carTest">${ic("play")}تجربة الصوت الآن</button></div>
      <p class="small muted">القراءة بصوت محرّك النطق في الهاتف. إن لم تسمع صوتاً عربياً فثبّت «العربية» من: الإعدادات ← اللغة ← تحويل النص إلى كلام (محرّك Google). لا يتكرر الدعاء إن انقطع الاتصال ورجع خلال ١٥ دقيقة.</p>`
    : carGuideIOS()}
    </div>
    <div class="row"><button class="btn ghost" data-close>إغلاق</button></div>`);
  const re = ()=>openCarSheet();
  const sync = async ()=>{ save(); if (nat) try { await nat.carConfig({on:!!(c.on && c.addr), addr:c.addr, name:c.name, travel:c.travel, parts:carSpeechParts(c.travel)}); } catch(e){} };
  $("#carTravel").onclick = async ()=>{ c.travel = !c.travel; await sync(); re(); };
  const on = $("#carOn"); if (on) on.onclick = async ()=>{ if (!c.on && !c.addr){ toast("اختر سيارتك من القائمة أولاً"); c.on = true; } else c.on = !c.on; await sync(); re(); };
  const pm = $("#carPerm"); if (pm) pm.onclick = async ()=>{ try { await nat.carPermission(); } catch(e){} re(); };
  document.querySelectorAll("[data-cardev]").forEach(b=>b.onclick = async ()=>{ c.addr = b.dataset.cardev; c.name = b.dataset.carname; c.on = true; await sync(); toast("سيُقرأ الدعاء عند الاتصال بـ " + c.name); re(); });
  const t = $("#carTest"); if (t) t.onclick = ()=>carSpeak(c.travel);
  const cp = $("#carCopy"); if (cp) cp.onclick = ()=>{ const v = $(".car-txt").value; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(()=>toast("نُسخ النص، الصقه في إجراء «قراءة النص»")).catch(()=>{ const ta = $(".car-txt"); ta.select(); document.execCommand("copy"); toast("نُسخ النص"); }); };
}
// card at the top of the travel adhkar
const _raCar = renderAdhkar;
renderAdhkar = function(){ _raCar();
  if (tab!=="adhkar" || (adkTab!=="s" && adkTab!=="w")) return;
  const c = CARS(), adks = document.querySelector(".adks"); if (!adks) return;
  adks.insertAdjacentHTML("beforebegin", `<section class="panel car-card"><div class="ph"><span class="badge">${ic("car")}</span><h2>في السيارة</h2></div>
    <p class="small">${CAR_NATIVE() ? (c.on&&c.addr ? `يُقرأ دعاء الركوب تلقائياً عند الاتصال بـ <b>${esc(c.name)}</b>.` : "اجعل البرنامج يقرأ دعاء الركوب تلقائياً عند ركوب سيارتك.") : "اجعل الآيفون يقرأ دعاء الركوب تلقائياً عند الاتصال ببلوتوث سيارتك."}</p>
    <div class="row"><button class="btn primary" id="carPlay">${ic("play")}اسمع دعاء الركوب</button><button class="btn" id="carSet">${ic("gear")}التشغيل التلقائي</button></div></section>`);
  $("#carPlay").onclick = e=>{ e.stopPropagation(); carSpeak(false); };
  $("#carSet").onclick = e=>{ e.stopPropagation(); openCarSheet(); };
};
// settings row
const _osCar = openSettings;
openSettings = function(){ _osCar();
  const set = document.querySelector(".set"), ab = set && set.querySelector(".about-card"); if (!set) return;
  const row = `<div class="set-r"><span>دعاء الركوب في السيارة</span><button class="btn" id="setCar">${ic("car")}${CARS().on&&CARS().addr?"مفعّل":"إعداد"}</button></div>`;
  ab ? ab.insertAdjacentHTML("beforebegin", row) : set.insertAdjacentHTML("beforeend", row);
  $("#setCar").onclick = ()=>openCarSheet();
};
// keep the native side in sync after the app starts (texts may change with updates)
if (CAR_NATIVE() && CARS().on && CARS().addr) setTimeout(()=>{ const c = CARS(); CAR_NATIVE().carConfig({on:true, addr:c.addr, name:c.name, travel:c.travel, parts:carSpeechParts(c.travel)}).catch(()=>{}); }, 1500);
