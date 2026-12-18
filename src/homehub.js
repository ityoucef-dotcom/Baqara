/* «اليوم» as the home: prayer times right under the start button, then every section sorted into groups */
const HB_P = ["fajr","sunrise","dhuhr","asr","maghrib","isha"];
function hbPrayerHTML(){
  const now = new Date(), t = dayTimes(now), n = nextPrayer(now), cur = currentPrayer(now, t), c = cityNow();
  const nt = n.at.getDate()===now.getDate() ? t : dayTimes(n.at);
  const iq = typeof iqAt==="function" && IQ_P.includes(n.k) && !iqFri(n.k, n.at) ? iqAt(n.k, nt) : null;
  const nname = (n.k==="dhuhr" && n.at.getDay()===5 ? "الجمعة" : PNAMES[n.k]) + (n.tomorrow ? " غداً" : "");
  return `<section class="hb-pr" id="hbPr" role="button" tabindex="0" aria-label="مواقيت الصلاة">
    <div class="hb-prh"><span>${ic("mosque")}مواقيت الصلاة</span><small>${ic("pin")}${esc(c.name)}</small></div>
    <div class="hb-next"><div><small>الصلاة القادمة</small><b>${nname} <span class="num">${hm(n.at)}</span></b>${iq?`<small>الإقامة <span class="num">${hm(iq)}</span></small>`:""}</div>
      <div class="hb-cd"><small>بعد</small><b class="num" id="hbCd">${dur(n.at-now)}</b></div></div>
    <div class="hb-times">${HB_P.map(k=>`<div class="hb-t ${k===cur?"cur":""} ${k===n.k&&n.at.getDate()===now.getDate()?"nx":""} ${k==="sunrise"?"sr":""}"><span>${PNAMES[k]}</span><b class="num">${hm(t[k])}</b></div>`).join("")}</div>
  </section>`;
}
const HB_G = [
  ["الأذكار والدعاء", "beads", [["adk:m","أذكار الصباح","sun"],["adk:e","أذكار المساء","sunset"],["adk:p","بعد الصلاة","mosque"],["adk:y","اليوم والليلة","moon"],["adk:r","الرقية","shield"],["adk:j","الدعاء","heart"],["adk:t","السبحة","beads"],["adk:f","الجمعة","star"]]],
  ["القرآن الكريم", "quran", [["mushaf","المصحف","quran"],["khatma","ختمة القرآن","book"],["surahs","سور الحفظ","list"],["plan","خطة الحفظ","calendar"],["rules","أحكام التجويد","palette"],["method","طريقة الحفظ","compass"]]],
  ["الدروس والعلم", "library", [["sermons","دروس ومواعظ","play"],["videos","مواعظ مرئية","play"],["rqdurus","دروس الرقية","book"],["library","المكتبة","library"],["lib-hadith","كتب الحديث","scroll"]]],
  ["العبادات اليومية", "check", [["prayer","الصلاة والأذان","mosque"],["qibla","القبلة","compass"],["muhasaba","المحاسبة اليومية","check"],["fast","صيام التطوع","moon"],["stats","تقدّمي","chart"]]],
];
function hbGroupsHTML(){
  const h = new Date().getHours(), hot = h>=4 && h<15 ? "adk:m" : "adk:e";
  return `<section class="hb-g">${HB_G.map(([t,i,L])=>`<div class="hb-gr"><h3>${ic(i)}${t}</h3><div class="hb-tiles">${L.map(([k,n,ii])=>`<button class="hb-tile ${k===hot?"hot":""}" data-hb="${k}"><span>${ic(ii)}</span>${n}</button>`).join("")}</div></div>`).join("")}</section>`;
}
function hbGo(k){ buzz();
  if (k.startsWith("adk:")){ adkTab = k.slice(4); setTab("adhkar"); return; }
  if (k==="rqdurus"){ adkTab = "r"; setTab("adhkar"); setTimeout(()=>{ if (typeof openRuqyaDurus==="function") openRuqyaDurus(); }, 60); return; }
  if (k==="videos"){ if (typeof sermonFocus!=="undefined") sermonFocus = "videos"; setTab("sermons"); return; }
  if (k.startsWith("lib")){ if (typeof LB!=="undefined"){ LB.view = "home"; LB.seg = k==="lib-hadith" ? "hadith" : "books"; } setTab("library"); return; }
  if (k==="qibla" || k==="fast"){ setTab("prayer"); setTimeout(()=>{ const x = k==="fast" ? $("#fastPanel") : [...document.querySelectorAll("#view h2")].find(h=>/القبلة/.test(h.textContent))?.closest("section"); if (!x) return; const d = x.querySelector("details.accd"); if (d) d.open = true; x.scrollIntoView({behavior:"smooth", block:"start"}); }, 80); return; }
  if (k==="sermons" && typeof sermonFocus!=="undefined") sermonFocus = "";
  setTab(k);
}
let hbTimer = null;
const _rhHb = renderHifz;
renderHifz = function(){
  _rhHb.apply(this, arguments);
  const w = $("#view .fc"); if (!w) return;
  const anchor = $("#view .ex-row") || $("#view .fc-go");
  if (anchor && !$("#hbPr")) anchor.insertAdjacentHTML("afterend", hbPrayerHTML());
  const more = w.querySelector(".fc-more"); if (more) more.remove();
  if (!w.querySelector(".hb-g")) w.insertAdjacentHTML("beforeend", hbGroupsHTML());
  const pr = $("#hbPr"); if (pr){ pr.onclick = ()=>{ buzz(); setTab("prayer"); }; pr.onkeydown = e=>{ if (e.key==="Enter") pr.click(); }; }
  w.querySelectorAll("[data-hb]").forEach(b=>b.onclick = ()=>hbGo(b.dataset.hb));
  clearInterval(hbTimer);
  hbTimer = setInterval(()=>{ const cd = $("#hbCd"); if (!cd || tab!=="hifz"){ clearInterval(hbTimer); return; }
    const n = nextPrayer(new Date()), left = n.at - new Date(); if (left < 1000){ render(); return; } cd.textContent = dur(left); }, 1000);
};
