/* ----- ألوان البرنامج: لوحات ألوان يختارها المستخدم، وألوان مميزة لكل قسم ----- */
const PALETTES = [["emerald","الزمرّدي","#0d6a50"],["sapphire","الياقوتي الأزرق","#1d4fa8"],["turquoise","الفيروزي","#0e7c86"],["amethyst","البنفسجي","#6b3fa0"],["ruby","العنّابي","#9b2342"],["amber","الكهرماني","#a0610d"]];
function applyPalette(){ const p = (S.prefs && S.prefs.palette) || "emerald"; document.documentElement.dataset.pal = p;
  const m = document.querySelector('meta[name="theme-color"]'); const c = (PALETTES.find(x=>x[0]===p)||PALETTES[0])[2]; if (m) m.setAttribute("content", c); }
applyPalette();
const _osCol = openSettings;
openSettings = function(){ _osCol();
  const set = document.querySelector(".set"); if (!set) return;
  const cur = (S.prefs && S.prefs.palette) || "emerald";
  set.insertAdjacentHTML("afterbegin", `<div class="set-r pal-row"><span>ألوان البرنامج</span><div class="pal-sw">${PALETTES.map(([k,n,c])=>`<button class="pal ${k===cur?"on":""}" data-pal="${k}" style="--c:${c}" aria-label="${n}" title="${n}"></button>`).join("")}</div></div>`);
  set.querySelectorAll("[data-pal]").forEach(b=>b.onclick = ()=>{ S.prefs = S.prefs || {}; S.prefs.palette = b.dataset.pal; save(); applyPalette(); buzz && buzz();
    set.querySelectorAll("[data-pal]").forEach(x=>x.classList.toggle("on", x===b)); toast("اللون: " + (PALETTES.find(x=>x[0]===b.dataset.pal)||[])[1]); });
};
// each adhkar section has its own colour
const _raCol = renderAdhkar;
renderAdhkar = function(){ _raCol(); const v = document.querySelector("#view .wrap"); if (v) v.dataset.adkc = adkTab;
  if (adkTab==="g" || adkTab==="k"){ const sb = document.querySelector(".panel .stepbar"); const p = sb && sb.nextElementSibling;
    const txt = adkTab==="g" ? "«والله إني لأستغفر الله وأتوب إليه في اليوم أكثر من سبعين مرة» (البخاري). أكثِر من الاستغفار في كل وقت، وخاصة في السَّحَر، وبعد الذنب مباشرة."
                             : "أدعية علّمها النبي ﷺ لمن أصابه همّ أو كرب أو مصيبة. ادعُ بها موقناً بالإجابة، فإن الله قريب.";
    if (p && p.tagName==="P") p.textContent = txt; else if (sb) sb.insertAdjacentHTML("afterend", `<p class="small muted">${txt}</p>`); }
};
