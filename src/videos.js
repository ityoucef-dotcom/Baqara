/* ----- مواعظ مرئية لعلماء معروفين (روابط يوتيوب تحققنا من عناوينها وقنواتها) ----- */
const VIDEOS = [
  {c:"khalawat", id:"_g1W7VAHRDs", t:"من أعجب ما قيل عن ذنوب الخلوات", by:"الشيخ عبد الرزاق البدر"},
  {c:"khalawat", id:"Yv77tws2nco", t:"علاج ذنوب الخلوات والوقاية منها", by:"الشيخ عبد الرزاق البدر"},
  {c:"khalawat", id:"dpQub9HH5DY", t:"ذنوب الخلوات", by:"الشيخ خالد الراشد"},
  {c:"khawf", id:"PKZ3TBndHjk", t:"وجل القلوب من علّام الغيوب", by:"الشيخ صالح المغامسي"},
  {c:"khawf", id:"LH4gXj5yaW8", t:"الخوف من الله وأثره في حياة المسلم", by:"الهيئة العامة للعناية بشؤون الحرمين"},
  {c:"khawf", id:"9ydAV2mrHF8", t:"من حياة القلوب", by:"الشيخ صالح المغامسي"},
  {c:"azama", id:"DuYCYh48QEM", t:"عظمة الله سبحانه (خطبة)", by:"الشيخ صالح آل طالب، إمام المسجد الحرام"},
  {c:"azama", id:"w2YXXJnblvA", t:"التفكّر في آيات الله", by:"الشيخ عبد الرزاق البدر"},
  {c:"tawba", id:"crkvjlB_aCY", t:"لا تقنطوا من رحمة الله", by:"الشيخ صالح المغامسي"},
  {c:"tawba", id:"5Ib6OEIU6JM", t:"بواعث الخلاص من الذنوب", by:"الشيخ عبد الرزاق البدر"},
  {c:"tawba", id:"cWrmtZMH5hY", t:"الأسباب المعينة على الخلاص من الذنوب", by:"الشيخ عبد الرزاق البدر"},
  {c:"athar", id:"9MSCEFMOjPg", t:"آثار الذنوب والمعاصي", by:"الشيخ عبد الرزاق البدر"},
  {c:"akhira", id:"VSSxM3QxZhU", t:"الغفلة والموت", by:"الشيخ محمد بن صالح العثيمين"},
  {c:"akhira", id:"bmjckxwunv4", t:"فكّر يا أخي في نفسك", by:"الشيخ محمد بن صالح العثيمين"},
  {c:"akhira", id:"fgsPy6g04c0", t:"موعظة بليغة", by:"الشيخ محمد بن صالح العثيمين"},
  {c:"akhira", id:"1zjc0KmQ6og", t:"في القبر", by:"الشيخ بدر المشاري"},
  {c:"akhira", id:"B2V43HTq66w", t:"إذا وقعت الواقعة", by:"الشيخ صالح المغامسي"},
  {c:"salah", id:"epX_CcbJuLw", t:"أهمية المحافظة على الصلاة وخطر التهاون فيها", by:"الشيخ عبد العزيز بن باز"},
  {c:"salah", id:"fNHN2fYU400", t:"الطمأنينة في الصلاة والمحافظة على خشوعها", by:"الشيخ عبد العزيز بن باز"},
  {c:"walidayn", id:"fa1d0Ck7XEw", t:"بر الوالدين", by:"الشيخ صالح المغامسي"},
  {c:"walidayn", id:"TKp4IZ0w-fA", t:"فضل بر الأم", by:"الشيخ صالح المغامسي"},
  {c:"nasiha", id:"mMfORBWOpXA", t:"نصيحة من الشيخين", by:"الشيخ ابن عثيمين والشيخ ابن باز"},
  {c:"athar", id:"4ESnumn8IVY", t:"آثار المعاصي", by:"الشيخ محمد بن صالح العثيمين"},
  {c:"athar", id:"VJt7RL-_n5w", t:"خطر الذنوب والمعاصي", by:"الشيخ محمد بن صالح العثيمين"},
  {c:"athar", id:"mSZ2EC13qmw", t:"هل الذنوب سبب المصائب؟", by:"الشيخ محمد بن صالح العثيمين"},
  {c:"athar", id:"OwYAcumMoAA", t:"أثر المعصية على فعل الطاعة", by:"الشيخ محمد بن صالح العثيمين"},
  {c:"tawba", id:"uuHARfvADgM", t:"النصيحة لمن أراد التوبة", by:"الشيخ محمد بن صالح العثيمين"},
  {c:"tawba", id:"kHd01zBu15c", t:"مهما عظم الذنب تب إلى الله", by:"الشيخ محمد بن صالح العثيمين"},
  {c:"tawba", id:"HsjYzFIWtsw", t:"شروط التوبة الخمسة", by:"الشيخ محمد بن صالح العثيمين"},
  {c:"tawba", id:"DOPq_KJEukQ", t:"التوبة وأحكامها", by:"الشيخ محمد بن صالح العثيمين"},
  {c:"tawba", id:"nB556Zet9zQ", t:"إذا أثقلتك الذنوب: خطوات عملية للتوبة", by:"الشيخ عبد الرزاق البدر"},
  {c:"tawba", id:"lGLok89gvgE", t:"كلام محفّز للتوبة", by:"الشيخ عبد الرزاق البدر"},
  {c:"tawba", id:"KSrbCtdUUkI", t:"التوبة (شرح رياض الصالحين)", by:"الشيخ عبد الرزاق البدر"},
  {c:"tawba", id:"sdpFLxLmOqk", t:"إلى من يعود للذنب بعد التوبة", by:"الشيخ عبد الرزاق البدر"},
  {c:"rahma", id:"nlzTAHBElNs", t:"رحمة الله تعالى بالعصاة من عباده", by:"الشيخ خالد الجبير"},
  {c:"rahma", id:"m_0Y6vmzNpY", t:"على المذنب ألا ييأس من رحمة الله أبداً", by:"الشيخ عثمان الخميس"},
  {c:"rahma", id:"sqt4YXXi6fo", t:"إذا حال الله بينك وبين المعصية فهذه نجاة ورحمة", by:"الشيخ صالح المغامسي"},
  {c:"rahma", id:"CF6yTZOK734", t:"لماذا يعاقب الإنسان على المعاصي وقد قدّرها الله عليه؟", by:"الشيخ محمد بن صالح العثيمين"},
  {c:"rahma", id:"8k0qlRaq7nw", t:"الاستدراج من أفعال الله", by:"الشيخ محمد صالح المنجد"},
  {c:"akhira", id:"_Cc-YLMlq80", t:"سكرات الموت", by:"الشيخ خالد الراشد"},
  {c:"akhira", id:"IhOjUQwwkrs", t:"ماذا أعددت؟ موعظة عن الموت", by:"الشيخ صالح الفوزان"},
  {c:"akhira", id:"JKWzlE55wwE", t:"مصير روح المؤمن بعد قبضها", by:"الشيخ عبد العزيز بن باز"},
  {c:"akhira", id:"e3865-R5bnM", t:"الموت (محاضرة)", by:"الشيخ سعيد الكملي"},
  {c:"zaman", id:"nqAK3ihIcP4", t:"أشراط الساعة وعلاماتها", by:"الشيخ صالح الفوزان"},
  {c:"zaman", id:"JtoRHmGCiWs", t:"أشراط الساعة ثلاثة أقسام", by:"الشيخ محمد بن صالح العثيمين"},
  {c:"zaman", id:"tW6wRqdmJvE", t:"من أشراط الساعة: ضياع الأمانة", by:"الشيخ محمد بن صالح العثيمين"},
  {c:"zaman", id:"AHoXPGDoBzs", t:"شرح حديث عظيم في فتن آخر الزمان", by:"الشيخ صالح الفوزان"},
  {c:"zaman", id:"4yAMNNUQ3-w", t:"لماذا خشي النبي ﷺ علينا الغنى لا الفقر", by:"الشيخ صالح الفوزان"},
  {c:"zaman", id:"GJmA3p2zgyE", t:"أشراط الساعة (الدرس الأول)", by:"الشيخ سليمان الرحيلي"},
  {c:"hifz", id:"bsdhyY-pbk8", t:"خذ الكتاب بقوة: أفضل طريقة لحفظ القرآن وتثبيته", by:"الشيخ أيمن سويد"},
  {c:"hifz", id:"jHO0wgvhR8M", t:"الحفظ باستخدام جميع حواس الحفظ", by:"الشيخ أيمن سويد"},
  {c:"hifz", id:"zHRHiyO0w1k", t:"أقوى طريقة للحفظ والمراجعة", by:"الشيخ أيمن سويد"},
  {c:"hifz", id:"OdGTLxRqWKY", t:"كيف وصل إلى مراجعة 5 أجزاء في اليوم", by:"الشيخ أيمن سويد"},
  {c:"hifz", id:"84CESVHFQMY", t:"كيف أتخلص من النسيان بعد الحفظ والمراجعة؟", by:"الشيخ أيمن سويد"},
  {c:"hifz", id:"dAt0BtTrT04", t:"نصيحة من القلب لمن يحفظ القرآن", by:"الشيخ أيمن سويد"},
  {c:"hifz", id:"GblOYF4rVwE", t:"طريقة حفظ القرآن خلال سنة", by:"الشيخ عبد المحسن القاسم، إمام المسجد النبوي"},
  {c:"hifz", id:"I2_MOgWoPxM", t:"طريقة الشيخ في حفظ القرآن", by:"الشيخ عبد المحسن القاسم، إمام المسجد النبوي"},
  {c:"hifz", id:"_E3XQZ9xfwk", t:"طرق لحفظ القرآن الكريم", by:"الشيخ عبد العزيز بن باز"},
  {c:"hifz", id:"UVlS_XClXJE", t:"مراجعة المحفوظ القديم مع حفظ الجديد", by:"الشيخ محمد فؤاد عبد المجيد"},
  {c:"hifz", id:"pWl0GGlLsPQ", t:"كيف أتقن حفظ القرآن؟", by:"الشيخ أحمد النفيس"},
];
const VCATS = [["all","الكل"],["hifz","طريقة الحفظ والمراجعة"],["khalawat","ذنوب الخلوات"],["khawf","الخوف من الله"],["azama","عظمة الله"],["athar","آثار الذنوب"],["tawba","التوبة"],["rahma","رحمة الله بالمذنبين"],["akhira","الموت والآخرة"],["zaman","آخر الزمان"],["salah","الصلاة"],["walidayn","بر الوالدين"],["nasiha","نصائح"]];
let vCat = "all";
function videosHTML(){
  const L = VIDEOS.filter(v=>vCat==="all"||v.c===vCat);
  return `<div class="chips-x vcats">${VCATS.map(([k,n])=>`<button class="chip ${vCat===k?"on":""}" data-vcat="${k}">${n}</button>`).join("")}</div>
    <div class="vgrid">${L.map(v=>`<article class="vcard" data-vid="${v.id}">
      <button class="vthumb" data-vplay="${v.id}" aria-label="تشغيل: ${esc(v.t)}"><img loading="lazy" src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt=""><span class="vplay">${ic("play")}</span></button>
      <div class="vmeta"><b>${esc(v.t)}</b><small>${esc(v.by)}</small>
      <a class="small" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">${ic("ext")}فتح في يوتيوب</a></div></article>`).join("")}</div>
    <p class="note">مقاطع منشورة على يوتيوب لعلماء ودعاة معروفين، تحتاج إلى إنترنت. تحقّقنا من عنوان كل مقطع واسم قناته، وقد يحذف ناشرٌ مقطعاً فيتعذّر تشغيله.</p>
    <p class="note">للمشاهدة بدون إنترنت: اضغط «فتح في يوتيوب» ثم زر <b>تنزيل</b> تحت المقطع في تطبيق يوتيوب، فيبقى محفوظاً في قسم «التنزيلات» هناك. (يوتيوب لا يسمح للبرامج الأخرى بتنزيل مقاطعه.)</p>`;
}
function bindVideos(){
  document.querySelectorAll("[data-vcat]").forEach(b=>b.onclick = ()=>{ vCat = b.dataset.vcat; renderSermons(); });
  document.querySelectorAll("[data-vplay]").forEach(b=>b.onclick = ()=>{
    document.querySelectorAll(".vthumb iframe").forEach(f=>{ const p = f.parentElement; p.innerHTML = `<img src="https://i.ytimg.com/vi/${p.dataset.vplay}/hqdefault.jpg" alt=""><span class="vplay">${ic("play")}</span>`; });
    b.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.vplay}?autoplay=1&rel=0&playsinline=1" title="فيديو" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    try { PL.el && !PL.el.paused && PL.el.pause(); } catch(e){}
  });
}
const _rsVid = renderSermons;
renderSermons = function(){
  const vid = sermonFocus === "videos";
  if (vid) sermonFocus = SERMONS[0].id;
  _rsVid();
  if (vid) sermonFocus = "videos";
  const nav = document.querySelector(".sec-nav"); if (!nav) return;
  nav.insertAdjacentHTML("afterbegin", `<button class="${vid?"on":""}" data-secv="1">${ic("play")}مواعظ مرئية</button>`);
  if (vid){
    nav.querySelectorAll("[data-sec]").forEach(b=>b.classList.remove("on"));
    const lead = nav.nextElementSibling; if (lead) lead.textContent = "مواعظ ومحاضرات مرئية لعلماء ومشايخ معروفين: ذنوب الخلوات وآثار الذنوب، والخوف من الله وعظمته، والتوبة ورحمة الله بالمذنبين، والموت وآخر الزمان.";
    const secs = document.querySelector(".sections"); if (secs) secs.outerHTML = `<div class="vwrap">${videosHTML()}</div>`;
    const note = document.querySelector("#view .wrap > p.note:last-child"); if (note) note.remove();
    bindVideos();
  }
  nav.querySelector("[data-secv]").onclick = ()=>{ sermonFocus = "videos"; renderSermons(); window.scrollTo({top:0}); };
};

// short lessons on the memorization method, at the top of the «طريقة الحفظ» tab
const HIFZ_FB = "https://www.facebook.com/share/1EUuWQyZAe/";
const _aarVid = appAfterRender;
appAfterRender = function(){ _aarVid();
  if (tab!=="method") return; const w = $("#view .wrap"); if (!w || $("#hifzVids")) return;
  const L = VIDEOS.filter(v=>v.c==="hifz");
  w.insertAdjacentHTML("afterbegin", `<section class="panel" id="hifzVids"><div class="ph"><span class="badge">${ic("play")}</span><h2>دروس مرئية في الحفظ والمراجعة</h2></div>
    <p class="small muted">مقاطع قصيرة لمشايخ ومقرئين معروفين عن الطريقة الصحيحة للحفظ وتثبيته ومراجعته.</p>
    <div class="vgrid">${L.map(v=>`<article class="vcard"><button class="vthumb" data-vplay="${v.id}" aria-label="تشغيل: ${esc(v.t)}"><img loading="lazy" src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt=""><span class="vplay">${ic("play")}</span></button>
      <div class="vmeta"><b>${esc(v.t)}</b><small>${esc(v.by)}</small><a class="small" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">${ic("ext")}فتح في يوتيوب</a></div></article>`).join("")}</div>
    <div class="row" style="margin-top:12px"><a class="btn" href="${HIFZ_FB}" target="_blank" rel="noopener">${ic("ext")}مقاطع أخرى على فيسبوك</a></div></section>`);
  bindVideos();
};
