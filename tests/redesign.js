// Redesign checks: node tests/redesign.js  (serve the repo root on :8765 first)
// «اليوم» home, 3 main buttons + «المزيد», 2-tap start, and saved progress kept from an older version.
const {chromium, devices} = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/';
let fails = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const day = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
(async () => {
  const b = await chromium.launch();
  for (const [name, ctx] of [['phone', {...devices['iPhone 13']}], ['laptop', {viewport:{width:1366, height:850}}]]) {
    console.log(name);
    const c = await b.newContext(ctx), p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE); await p.waitForTimeout(1800);
    ok(await p.evaluate(() => !!document.querySelector('.fc')), 'app opens on «اليوم»');
    const nav = await p.evaluate(n => [...document.querySelectorAll(n)].filter(x => x.offsetParent).length, name === 'phone' ? '#bnav .bn' : '#tabs .tab');
    ok(nav === 4, `top-level buttons: 3 + «المزيد» (${nav})`);
    ok(await p.evaluate(() => !!document.querySelector('#fcGo')), 'big start button is there');
    await p.click('#fcGo'); await p.waitForTimeout(800);
    ok(await p.evaluate(() => location.hash === '#today' && !!JSON.parse(localStorage.getItem('baqarah30')).start), 'one tap starts the plan and opens today\'s portion');
    // progress saved by an older version must survive
    await p.evaluate(([d3, d2, d1]) => { const s = JSON.parse(localStorage.getItem('baqarah30'));
      s.start = d3; s.done = {1: d3, 2: d2, 3: d1}; s.sur[2].start = d3; s.sur[2].done = {1: d3, 2: d2, 3: d1}; localStorage.setItem('baqarah30', JSON.stringify(s)); }, [day(3), day(2), day(1)]);
    await p.goto('about:blank'); await p.goto(BASE); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => ({done: Object.keys(JSON.parse(localStorage.getItem('baqarah30')).done).length, txt: document.querySelector('.fc').innerText}));
    ok(r.done === 3, 'old finished days are kept');
    ok(/٣ أيام متتالية/.test(r.txt), 'streak shows 3 days');
    ok(/اليوم ٤/.test(r.txt), 'today is day 4');
    ok(await p.evaluate(() => { const n = +document.querySelector('[data-fc="near"] b').textContent.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)); return n >= 1; }), 'near review count shows');
    if (name === 'phone') { await p.click('#bnMore'); await p.waitForTimeout(400);
      ok(await p.evaluate(() => ['today','surahs','plan','home'].every(k => document.querySelector(`[data-go3="${k}"]`))), '«المزيد» lists the hifz pages first'); }
    ok(errs.length === 0, 'no script errors ' + errs.join(' | '));
    await c.close();
  }
  await b.close(); console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
})();
