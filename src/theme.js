/* ----- الثيم: حركة ناعمة بين الشاشات، وأزرار وصول سريع و«ورد اليوم» على الرئيسية، ولون شريط الجهاز في الوضع الليلي ----- */
(function(){
  const view = document.getElementById("view"); if (!view) return;
  const QUICK = [["mushaf","المصحف","quran"],["adhkar","الأذكار","beads"],["prayer","الصلاة","mosque"],["stats","تقدّمي","chart"]];
  let lastTab = null;
  function decorate(){
    const fc = view.querySelector(".fc");
    if (fc && !fc.querySelector(".th-quick")){
      const after = fc.querySelector(".ex-row") || fc.querySelector(".fc-go");
      if (after){
        after.insertAdjacentHTML("afterend", `<nav class="th-quick" aria-label="وصول سريع">${QUICK.map(([k,n,i])=>`<button class="th-q" data-thq="${k}"><i>${ic(i)}</i><span>${n}</span></button>`).join("")}</nav>`);
        fc.querySelectorAll("[data-thq]").forEach(b=>b.onclick = ()=>{ if (typeof buzz==="function") buzz(); setTab(b.dataset.thq); });
      }
    }
    const sub = fc && fc.querySelector(".fc-hero .fc-sub");
    if (sub && S.start && !fc.querySelector(".th-wird")) sub.insertAdjacentHTML("beforebegin", `<span class="th-wird">ورد اليوم</span>`);
  }
  function animate(){
    const t = document.body.dataset.tab || (typeof tab!=="undefined" ? tab : "");
    if (t === lastTab) return; lastTab = t;
    view.classList.remove("th-in"); void view.offsetWidth; view.classList.add("th-in");
  }
  new MutationObserver(()=>{ decorate(); animate(); }).observe(view, {childList:true});
  view.addEventListener("animationend", e=>{ if (e.target.parentElement && e.target.parentElement.parentElement===view && !e.target.nextElementSibling) view.classList.remove("th-in"); });
  // لون شريط الجهاز يتبع الوضع (كحلي ليلاً، زمردي نهاراً) ما لم يُختر لون آخر
  function bar(){
    const m = document.querySelector('meta[name="theme-color"]'); if (!m) return;
    const r = document.documentElement, pal = r.dataset.pal || "emerald";
    const dark = r.dataset.theme==="dark" || (r.dataset.theme!=="light" && matchMedia("(prefers-color-scheme: dark)").matches);
    if (pal==="emerald") m.setAttribute("content", dark ? "#0a1324" : "#0a3d30");
  }
  new MutationObserver(bar).observe(document.documentElement, {attributes:true, attributeFilter:["data-theme","data-pal"]});
  setTimeout(()=>{ decorate(); bar(); }, 0);
})();
