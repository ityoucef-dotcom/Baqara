// Regression suite: node tests/suite.js  (serve the repo root on :8765 first: python3 -m http.server 8765)
// Checks every page on phone and laptop, the Quran data, and the main features. Exits 1 on any failure.
const {chromium, devices} = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/';
const TABS = ['hifz','home','mushaf','today','prayer','adhkar','khatma','surahs','plan','stats','sermons','rules','method','library','muhasaba'];
let fails = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  for (const [name, ctx] of [['phone', {...devices['iPhone 13']}], ['laptop', {viewport:{width:1366, height:850}}]]) {
    console.log(name);
    const c = await b.newContext(ctx), p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE); await p.waitForTimeout(2000);
    if (name === 'phone') {
      const q = await p.evaluate(() => { let n = 0; for (let s = 1; s <= 114; s++) n += QALL.surahs[s].verses.length; return {n, b: QALL.surahs[2].verses.length, f: QALL.surahs[1].verses[0].w.length}; });
      ok(q.n === 6236, `Quran has 6236 verses (${q.n})`); ok(q.b === 286, 'Al-Baqarah has 286 verses');
    }
    for (const t of TABS) {
      await p.goto('about:blank'); await p.goto(BASE + '#' + t); await p.waitForTimeout(1200);
      const r = await p.evaluate(() => ({len: document.querySelector('#view').innerText.length,
        over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        latin: (document.body.innerText.match(/[0-9]/g) || []).length, tab: document.body.dataset.tab || ''}));
      ok(r.len > (t === 'hifz' ? 120 : 200) && r.over <= 1, `${t}: content ${r.len} chars, overflow ${r.over}px`);
    }
    await p.goto('about:blank'); await p.goto(BASE + '#mushaf'); await p.waitForTimeout(1500);
    ok(await p.evaluate(() => { const t = document.querySelector('#view').innerText; return t.includes('الفاتحة') && t.includes('الناس'); }), 'mushaf index lists all surahs');
    await p.goto('about:blank'); await p.goto(BASE + '#today'); await p.waitForTimeout(1500);
    ok(await p.evaluate(() => /[\u064B-\u0652]{1}/.test(document.querySelector('#view').innerText)), 'memorisation page shows verse text');
    await p.goto('about:blank'); await p.goto(BASE + '#adhkar'); await p.waitForTimeout(1500);
    ok(await p.evaluate(() => document.querySelectorAll('[data-adk]').length > 5), 'adhkar cards render');
    ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    await c.close();
  }
  await b.close();
  console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
})();
