/* ----- مراجعة الواجهة (المرحلة 1): قائمة كاملة على الحاسوب، وروابط مباشرة لكل الصفحات ----- */
const NAV_ALL = [["home","الرئيسية","home"],["mushaf","المصحف","quran"],["today","الحفظ","book"],["prayer","الصلاة","mosque"],["adhkar","الأذكار","beads"],
  ["khatma","الختمة","book"],["surahs","السور","list"],["plan","الخطة","cal"],["stats","إحصائياتي","chart"],["sermons","دروس ومواعظ","heart"],
  ["rules","الأحكام","palette"],["method","طريقة الحفظ","compass"],["library","المكتبة","library"],["muhasaba","المحاسبة","check"]];
renderNav = function(){
  const el = $("#tabs"); if (!el) return;
  el.innerHTML = NAV_ALL.map(([k,n,i])=>`<button class="tab" role="tab" data-tab="${k}" aria-selected="${tab===k}">${ic(i)}<span class="tl">${n}</span></button>`).join("");
  el.querySelectorAll(".tab").forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
};
// open the page named in the link (#library, #muhasaba …), also when the hash changes later
function navFromHash(){ const h = (location.hash||"").slice(1); if (h && h!==tab && NAV_ALL.some(x=>x[0]===h)) setTab(h); }
window.addEventListener("hashchange", navFromHash);
setTimeout(navFromHash, 0);
// page titles match the names in the menus
Object.assign(TAB_TITLE, {adhkar:"الأذكار", surahs:"السور", plan:"خطة الحفظ"});
// keep the mosque skyline cropped to the bottom of the home banner
const _aarLay = appAfterRender;
appAfterRender = function(){ _aarLay(); const sk = document.querySelector(".isl-hero .sky"); if (sk) sk.setAttribute("preserveAspectRatio","xMidYMax slice"); };
// stage 4: videos without internet show a clear message instead of a black box
function vidOffline(img){ const b = img.closest(".vthumb"); if (b && !b.querySelector(".voff")) b.insertAdjacentHTML("beforeend", `<span class="voff">يحتاج المقطع إلى اتصال بالإنترنت</span>`); img.style.visibility = "hidden"; }
document.addEventListener("error", e=>{ const t = e.target; if (t && t.matches && t.matches(".vthumb img")) vidOffline(t); }, true);
const _aarVidOff = appAfterRender;
appAfterRender = function(){ _aarVidOff();
  setTimeout(()=>document.querySelectorAll(".vthumb img").forEach(i=>{ if (i.complete && !i.naturalWidth) vidOffline(i); }), 1500);
};
document.addEventListener("click", e=>{ const b = e.target.closest("[data-vplay]"); if (b && !navigator.onLine){ e.stopImmediatePropagation(); e.preventDefault(); toast("لا يوجد اتصال بالإنترنت. المقاطع تحتاج إلى الإنترنت"); } }, true);
