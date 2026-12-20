/* ----- زر «تحديث البرنامج»: يجلب آخر نسخة منشورة ----- */
const UPD_SITE = "https://ityoucef-dotcom.github.io/Baqara/";
const UPD_APK = "https://github.com/ityoucef-dotcom/Baqara/releases/download/android/Rafiq.apk";
async function updRemote(){
  const r = await fetch(UPD_SITE + "sw.js?t=" + Date.now(), {cache:"no-store"});
  const m = (await r.text()).match(/shell-([0-9a-f]+)/); return m ? m[1] : "";
}
async function updLocal(){
  if (window.NATIVE_APP){ try { return (await (await fetch("build.json", {cache:"no-store"})).json()).v; } catch(e){ return ""; } }
  try { const k = (await caches.keys()).find(k=>/^shell-/.test(k)); return k ? k.slice(6) : ""; } catch(e){ return ""; }
}
async function checkUpdate(btn){
  if (!navigator.onLine){ toast("لا يوجد اتصال بالإنترنت"); return; }
  const old = btn && btn.innerHTML; if (btn){ btn.disabled = true; btn.textContent = "جارٍ البحث…"; }
  const done = ()=>{ if (btn){ btn.disabled = false; btn.innerHTML = old; } };
  let remote = "", local = "";
  try { [remote, local] = await Promise.all([updRemote(), updLocal()]); } catch(e){}
  if (window.NATIVE_APP){
    done();
    if (!remote){ toast("تعذّر الوصول إلى الخادم، حاول لاحقاً"); return; }
    if (remote === local){ toast("عندك آخر نسخة ✓"); return; }
    const and = window.Capacitor && window.Capacitor.getPlatform && window.Capacitor.getPlatform()==="android";
    openSheet(`<h2 id="shTitle">يوجد تحديث جديد</h2>
      <p>${and ? "اضغط «تنزيل التحديث»، وبعد انتهاء التنزيل افتح الملف Rafiq.apk واختر «تحديث». تبقى بياناتك ومحفوظاتك كما هي." : "حدّث التطبيق من المصدر الذي ثبّته منه."}</p>
      <p class="small muted">إن قال الهاتف إن التحديث غير متاح بعد، فانتظر بضع دقائق حتى تنتهي نسخة أندرويد الجديدة ثم أعد المحاولة.</p>
      <div class="row">${and ? `<a class="btn primary" href="${UPD_APK}" target="_blank" rel="noopener">${ic("download")}تنزيل التحديث</a>` : ""}<button class="btn ghost" data-close>لاحقاً</button></div>`);
    return;
  }
  // web / iPhone / laptop: re-download the app files, then reload
  try {
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    // same version name can still hold an old page (fetched from the browser's HTTP cache), so always refresh the files
    toast(remote && remote === local ? "جارٍ التأكد من آخر نسخة…" : "جارٍ تنزيل آخر نسخة…");
    await fetch("index.html", {cache:"reload"}).catch(()=>{});
    if (reg) await reg.update().catch(()=>{});
    const ks = await caches.keys(); await Promise.all(ks.filter(k=>/^shell-/.test(k)).map(k=>caches.delete(k)));
    await fetch("index.html", {cache:"reload"}).catch(()=>{});
  } catch(e){}
  sessionStorage.setItem("rafiqUpdated", "1");
  setTimeout(()=>location.reload(), 600);
}
if (sessionStorage.getItem("rafiqUpdated")){ sessionStorage.removeItem("rafiqUpdated"); setTimeout(()=>toast("تم تحديث البرنامج إلى آخر نسخة ✓"), 800); }
const _osUpd = openSettings;
openSettings = function(){ _osUpd();
  const set = document.querySelector(".set"); if (!set) return;
  set.insertAdjacentHTML("afterbegin", `<div class="set-r upd-r"><span>تحديث البرنامج<small class="muted"> (يجلب آخر التعديلات)</small></span><button class="btn primary" id="setUpd">${ic("download")}تحديث الآن</button></div>`);
  $("#setUpd").onclick = e=>checkUpdate(e.currentTarget);
};
