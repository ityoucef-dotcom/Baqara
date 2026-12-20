/* ----- الأذكار (المرحلة ٥): تنظيم صفحة الأذكار في مجموعات، البحث في كل الأذكار، «أذكار المواقف والأحوال»
   مرتبة على فصول الكلم الطيب والوابل الصيب والأذكار للنووي، وصفحة «كتب الأذكار» بفهرس كل كتاب.
   البيانات في ATHKAR_V (src/athkar5data.js، يبنيها tools/build_athkar5.py). يُحقن بعد كل الوحدات. ----- */
const AX5_CH = ATHKAR_V.ch, AX5_TOP = ATHKAR_V.topics, AX5_BOOKS = ATHKAR_V.books;
const AX5_BOOK_OF = {};   // chapter id -> books that have it (for the badge under the title)
AX5_BOOKS.forEach(([bk,, , , rows])=>rows.forEach(([, refs])=>refs.forEach(r=>{ if (r && r[0]!=="@") (AX5_BOOK_OF[r] = AX5_BOOK_OF[r] || new Set()).add(bk); })));
const AX5_BOOK_NAME = {bw:"الوابل الصيب", bk:"الكلم الطيب", bn:"الأذكار للنووي"};
function ax5Verse(x){ (x.q||[]).forEach(r=>{ if (EXTRA[r]) return; const [s, a] = r.replace("*","").split(":"); const v = QALL.surahs[s] && QALL.surahs[s].verses[a-1]; if (v) EXTRA[r] = {w:v.w}; }); }
/* كل فصل قسم مستقل c_<id>، وكل موضوع (vn, vb…) يجمع فصوله مع عناوينها */
Object.entries(AX5_CH).forEach(([id, c])=>{
  const k = "c_" + id; c.items.forEach(ax5Verse);
  ADHKAR[k] = c.items; AX_SRC[k] = "v"; AX_G[k] = {}; AX_KIND_NAME[k] = c.t;
});
AX5_TOP.forEach(([k, n, icon, sub, chs])=>{
  const L = [], G = {};
  chs.forEach(id=>{ G[L.length] = AX5_CH[id].t; L.push(...AX5_CH[id].items); });
  ADHKAR[k] = L; AX_SRC[k] = "v"; AX_G[k] = G; AX_KIND_NAME[k] = n;
  AX_INTRO[k] = `${sub}. مرتبة على أبواب «الكلم الطيب» و«الوابل الصيب» و«الأذكار» للنووي، والتزمنا فيها الصحيح والحسن.`;
});
const AX5_META = {
  m:["أذكار الصباح","sun","بعد الفجر إلى الضحى"], e:["أذكار المساء","sunset","بعد العصر إلى الليل"], p:["أذكار بعد الصلاة","mosque","بعد السلام من الفريضة"],
  y:["اليوم والليلة","moon","من الاستيقاظ إلى النوم"], f:["يوم الجمعة","friday","سننه وأذكاره وأدعيته"], w:["الخروج والعمل","walk","عند الخروج والوصول"],
  s:["السفر","car","الركوب والسفر والرجوع"], r:["الرقية والتحصين","shield","من العين والسحر والمرض"], j:["الدعاء","heart","من القرآن والسنة"],
  g:["الاستغفار","drop","سيد الاستغفار وصيغه"], k:["الهم والكرب","cloud","أدعية تفريج الهم"], t:["السبحة","beads","عدّاد التسبيح"],
};
AX5_TOP.forEach(([k, n, icon, sub])=>AX5_META[k] = [n, icon, sub]);
AX_LIST.forEach(([k, n, icon, sub])=>{ if (!AX5_META[k]) AX5_META[k] = [n, icon, sub]; });
AX5_BOOKS.forEach(([k, n, author])=>AX5_META[k] = [n, "book", author]);
const AX5_GROUPS = [
  ["أذكار كل يوم", "sun", ["m","e","p","y","f"]],
  ["أذكار المواقف والأحوال", "walk", ["w", ...AX5_TOP.map(x=>x[0])]],
  ["الدعاء والاستغفار والرقية", "heart", ["j","xc","g","k","xu","xl","r","xb"]],
  ["التسبيح والثناء", "beads", ["t","xa","xd","xs","xn"]],
  ["المواسم والمناسبات", "calendar", ["xr","xh","xk","xo","xt","xg"]],
  ["من كتب الأذكار", "library", AX5_BOOKS.map(x=>x[0])],
  ["أدواتي", "star", ["xf","xm","xw","xy","xv","xj","xz","xp"]],
];
{ const placed = new Set(AX5_GROUPS.flatMap(g=>g[2])); AX_LIST.forEach(([k])=>{ if (!placed.has(k)) AX5_GROUPS[AX5_GROUPS.length-1][2].push(k); }); }

/* شريط الأقسام في أعلى الصفحة: أربعة أذكار يومية وزر «كل الأقسام» */
const AX5_STRIP = [["m","الصباح","sun"],["e","المساء","sunset"],["p","بعد الصلاة","mosque"],["y","اليوم والليلة","moon"]];
adkSeg = function(){
  const inStrip = AX5_STRIP.some(x=>x[0]===adkTab);
  return `<div class="seg adkseg ax5seg" role="tablist">${AX5_STRIP.map(([k,n,i])=>`<button class="${adkTab===k?"on":""}" data-adkseg="${k}">${ic(i)}${n}</button>`).join("")}<button class="${inStrip?"":"on"}" data-adkseg="x">${ic("grid")}كل الأقسام</button></div>`;
};

/* البحث في كل الأذكار */
const ax5Norm = s => String(s||"").replace(/<[^>]*>/g," ").replace(/[\u064B-\u0652\u0670\u0640\u06E1]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي").replace(/\s+/g," ").trim();
let ax5Q = "", ax5Idx = null;
function ax5Index(){
  if (ax5Idx) return ax5Idx;
  const keys = [...new Set([...AX5_GROUPS.flatMap(g=>g[2]), ...Object.keys(ADHKAR).filter(k=>k.startsWith("c_"))])].filter(k=>ADHKAR[k] && !/^(xf|xv|xm|x)$/.test(k));
  const seen = new Set(); ax5Idx = [];
  keys.filter(k=>!AX5_TOP.some(t=>t[0]===k)).forEach(k=>ADHKAR[k].forEach((x,i)=>{
    const txt = x.t || x.s || "";
    const sig = ax5Norm(txt).slice(0,60) + "|" + (x.n||""); if (seen.has(sig)) return; seen.add(sig);
    ax5Idx.push({k, i, n:x.n||"", t:txt, h:ax5Norm((x.n||"")+" "+txt+" "+(AX_KIND_NAME[k]||AX5_META[k]&&AX5_META[k][0]||""))});
  }));
  return ax5Idx;
}
function ax5Results(){
  const q = ax5Norm(ax5Q); if (q.length < 2) return "";
  const words = q.split(" "), R = ax5Index().filter(r=>words.every(w=>r.h.includes(w))).slice(0, 60);
  const secs = AX5_GROUPS.flatMap(g=>g[2]).filter(k=>AX5_META[k] && words.every(w=>ax5Norm(AX5_META[k][0]+" "+AX5_META[k][2]).includes(w)));
  if (!R.length && !secs.length) return `<p class="muted ax5-none">لا نتيجة لـ «${esc(ax5Q)}». جرّب كلمة أخرى، مثل: نوم، سفر، مطر، همّ.</p>`;
  const plain = s => { const x = String(s||"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim(); return x.length > 150 ? x.slice(0, 150) + "…" : x; };
  return `${secs.length?`<div class="ax5-chips">${secs.map(k=>`<button class="chip" data-axgo="${k}">${ic(AX5_META[k][1])}${AX5_META[k][0]}</button>`).join("")}</div>`:""}
    <div class="ax5-res">${R.map(r=>`<button class="ax5-r" data-ax5k="${r.k}" data-ax5i="${r.i}"><b>${esc(r.n || plain(r.t).slice(0,50))}</b><span>${esc(plain(r.t))}</span><small>${esc(AX_KIND_NAME[r.k] || (AX5_META[r.k]||[])[0] || "")}</small></button>`).join("")}</div>
    <p class="small muted">${AR(R.length)}${R.length===60?"+":""} نتيجة</p>`;
}
function ax5Open(k, i){
  buzz(); adkTab = k; ax5From = null; renderAdhkar();
  setTimeout(()=>{ const el = document.querySelector(`[data-adk="${i}"]`); if (el){ el.scrollIntoView({behavior:"smooth", block:"center"}); el.classList.add("ax5-flash"); setTimeout(()=>el.classList.remove("ax5-flash"), 1800); } }, 60);
}

/* الصفحة الرئيسية للأذكار: البحث، ذكر الوقت، ثم المجموعات */
function ax5Prog(k){
  if (!ADHKAR[k] || !ADHKAR[k].length || k==="xf") return "";
  const s = adkState(k), L = ADHKAR[k], d = L.filter((x,i)=>(s[i]||0)>=x.c).length;
  return d ? `<small class="ax-d num ${d===L.length?"full":""}">${d===L.length?ic("check"):`${AR(d)}/${AR(L.length)}`}</small>` : "";
}
function ax5Now(){
  const h = new Date().getHours();
  const k = h>=3 && h<12 ? "m" : h>=14 && h<20 ? "e" : h>=20 || h<3 ? "vn" : "p";
  const [n, icon] = AX5_META[k], L = ADHKAR[k], s = adkState(k), d = L.filter((x,i)=>(s[i]||0)>=x.c).length;
  const msg = d===L.length ? "أتممتها اليوم، تقبّل الله منك" : d ? `أتممت ${AR(d)} من ${AR(L.length)}، أكمل` : k==="vn" ? "حان وقت أذكار النوم" : "وقتها الآن، ابدأ";
  return `<button class="ax5-now" data-axgo="${k}"><span class="ax-i">${ic(icon)}</span><span class="ax-tx"><small>أذكار هذا الوقت</small><b>${n}</b><small>${msg}</small></span><span class="ax5-ring" style="--p:${d/L.length*100}"></span></button>`;
}
function ax5Tile(k){
  const m = AX5_META[k]; if (!m) return "";
  const isBook = AX5_BOOKS.some(b=>b[0]===k);
  return `<button class="ax-tile ax5-t ${isBook?"ax5-bt":""}" data-axgo="${k}" title="${m[2]}"><span class="ax-i">${ic(m[1])}</span><span class="ax-tx"><b>${m[0]}</b><small>${m[2]}</small></span>${ax5Prog(k)}</button>`;
}
axHub = function(){
  axWrap("الأذكار", "beads", `
    <div class="ax5-sbar">${ic("search")}<input id="ax5Q" type="search" placeholder="ابحث: نوم، مطر، سفر، دَين…" value="${esc(ax5Q)}" autocomplete="off"></div>
    <div id="ax5Out">${ax5Q ? ax5Results() : ""}</div>
    <div id="ax5Home" ${ax5Q?"hidden":""}>
      ${ax5Now()}
      ${AX5_GROUPS.map(([g, icon, ks], gi)=>`<section class="ax5-g"><h3>${ic(icon)}${g}${gi===1?`<small>من الكلم الطيب والوابل الصيب والأذكار للنووي</small>`:""}</h3>
        <div class="ax-hub ax5-hub ${gi===5?"ax5-books":""}">${ks.map(ax5Tile).join("")}</div></section>`).join("")}
    </div>`);
  const inp = $("#ax5Q");
  inp.oninput = ()=>{ ax5Q = inp.value; $("#ax5Out").innerHTML = ax5Results(); $("#ax5Home").hidden = !!ax5Q.trim(); ax5BindOut(); };
  ax5BindOut();
};
function ax5BindOut(){
  const o = $("#ax5Out"); if (!o) return;
  o.querySelectorAll("[data-ax5k]").forEach(b=>b.onclick = ()=>ax5Open(b.dataset.ax5k, +b.dataset.ax5i));
  o.querySelectorAll("[data-axgo]").forEach(b=>b.onclick = ()=>{ buzz(); adkTab = b.dataset.axgo; ax5From = null; renderAdhkar(); window.scrollTo({top:0}); });
}

/* صفحة الكتاب: نبذة، ثم الفهرس بترتيب الكتاب؛ كل فصل يفتح أذكاره */
let ax5From = null;   // الكتاب الذي فُتح منه الفصل، ليرجع إليه زر الرجوع
function ax5Book(bk){
  const [, title, author, about, rows] = AX5_BOOKS.find(b=>b[0]===bk);
  const name = r => r[0]==="@" ? ((AX5_META[r.slice(1)]||[])[0] || AX_KIND_NAME[r.slice(1)] || "") : AX5_CH[r].t;
  const cnt = r => r[0]==="@" ? (ADHKAR[r.slice(1)]||[]).length : AX5_CH[r].items.length;
  const go = r => r[0]==="@" ? r.slice(1) : "c_" + r;
  axWrap(title, "book", `${axBack}
    <div class="ax5-bhead"><p class="ax5-au">${ic("pen")}${author}</p><p>${about}</p></div>
    ${bk==="bw"?`<details class="ax5-faw"><summary>${ic("star")}من فوائد الذكر كما ذكرها ابن القيم في أول الكتاب</summary><ol>${ATHKAR_V.fawaid.map(f=>`<li>${f}</li>`).join("")}</ol><p class="small muted">ذكر رحمه الله أن في الذكر أكثر من مائة فائدة، وهذه طائفة منها بتلخيص يسير.</p></details>`:""}
    <h3 class="ax5-ih">${ic("list")}فهرس الكتاب <small class="num">${AR(rows.length)} ${bk==="bn"?"كتاباً":"فصلاً"}</small></h3>
    <ol class="ax5-idx">${rows.map(([t, refs], i)=>{
      const ok = refs.filter(Boolean);
      if (!ok.length) return `<li class="weak"><span class="num ax5-no">${AR(i+1)}</span><span class="ax5-tt"><b>${t}</b><small>${ATHKAR_V.weak}</small></span></li>`;
      if (ok.length===1) return `<li><button data-ax5go="${go(ok[0])}"><span class="num ax5-no">${AR(i+1)}</span><span class="ax5-tt"><b>${t}</b><small>${ok[0][0]==="@"?"في قسم «"+name(ok[0])+"»":AR(cnt(ok[0]))+" ذكر"}</small></span>${ic("prev")}</button></li>`;
      return `<li class="multi"><span class="num ax5-no">${AR(i+1)}</span><span class="ax5-tt"><b>${t}</b><span class="ax5-sub">${ok.map(r=>`<button class="chip" data-ax5go="${go(r)}">${name(r)} <small class="num">${AR(cnt(r))}</small></button>`).join("")}</span></span></li>`;
    }).join("")}</ol>
    <p class="note">عناوين الفصول كما في الكتاب. النصوص منقولة حرفياً من كتب الحديث المضمّنة في البرنامج مع رقمها ودرجتها، وما كان في الكتاب ضعيف الإسناد لم نذكره.</p>`);
  $("#view").querySelectorAll("[data-ax5go]").forEach(b=>b.onclick = ()=>{ buzz(); ax5From = bk; adkTab = b.dataset.ax5go; renderAdhkar(); window.scrollTo({top:0}); });
}

const _renderAdhkarAX5 = renderAdhkar;
renderAdhkar = function(){
  if (AX5_BOOKS.some(b=>b[0]===adkTab)) return ax5Book(adkTab);
  _renderAdhkarAX5.apply(this, arguments);
  const v = $("#view"), meta = AX5_META[adkTab];
  if (!v || adkTab==="x" || adkTab==="t") return;
  const h2 = v.querySelector(".panel h2");
  if (h2 && (adkTab.startsWith("c_") || AX5_TOP.some(t=>t[0]===adkTab))) h2.textContent = adkTab.startsWith("c_") ? AX5_CH[adkTab.slice(2)].t : meta[0];
  if (adkTab.startsWith("c_")){
    const id = adkTab.slice(2), bks = [...(AX5_BOOK_OF[id]||[])].map(b=>AX5_BOOK_NAME[b]);
    const p = v.querySelector(".panel p.small.muted"); if (p) p.innerHTML = bks.length ? `في ${bks.map(b=>`«${b}»`).join(" و")}` : "";
  }
  // زر الرجوع: إلى الكتاب إن فُتح الفصل منه، وإلا إلى كل الأقسام؛ ويظهر في كل قسم
  const panel = v.querySelector(".panel");
  if (panel && !panel.querySelector("[data-axback]") && !AX5_STRIP.some(x=>x[0]===adkTab)) panel.querySelector(".spread")?.insertAdjacentHTML("afterend", axBack);
  v.querySelectorAll("[data-axback]").forEach(b=>{
    if (ax5From && adkTab.startsWith("c_") || ax5From && AX5_BOOKS.find(x=>x[0]===ax5From)[4].some(r=>r[1].includes("@"+adkTab))){
      b.innerHTML = `${ic("prev")}${AX5_BOOK_NAME[ax5From]}`;
      b.onclick = ()=>{ adkTab = ax5From; renderAdhkar(); window.scrollTo({top:0}); };
    } else b.onclick = ()=>{ ax5From = null; adkTab = "x"; renderAdhkar(); window.scrollTo({top:0}); };
  });
};

/* بلاطة «كل الأذكار» في الرئيسية */
function ax5HomeTiles(){
  if (ax5HomeTiles.done || typeof HB_G==="undefined") return; ax5HomeTiles.done = true;
  const g = HB_G.find(x=>x[0]==="الأذكار والدعاء"); if (!g) return;
  const at = g[2].findIndex(x=>x[0]==="adk:x"); if (at >= 0) g[2][at] = ["adk:x","كل الأذكار","grid"];
}
const _renderHifzAX5 = renderHifz;
renderHifz = function(){ try { ax5HomeTiles(); } catch(e){} return _renderHifzAX5.apply(this, arguments); };
