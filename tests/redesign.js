// Redesign checks: node tests/redesign.js  (serve the repo root on :8765 first)
// «اليوم» home, 3 main buttons + «المزيد», 2-tap start, and saved progress kept from an older version.
const {chromium, devices} = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/';
let fails = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const day = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
(async () => {
  const b = await chromium.launch({args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']});
  for (const [name, ctx] of [['phone', {...devices['iPhone 13'], permissions: ['microphone']}], ['laptop', {viewport:{width:1366, height:850}, permissions: ['microphone']}]]) {
    console.log(name);
    const c = await b.newContext(ctx), p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE); await p.waitForTimeout(1800);
    ok(await p.evaluate(() => !!document.querySelector('.fc')), 'app opens on «اليوم»');
    const nav = await p.evaluate(n => [...document.querySelectorAll(n)].filter(x => x.offsetParent).length, name === 'phone' ? '#bnav .bn' : '#tabs .tab');
    ok(nav === 4, `top-level buttons: 3 + «المزيد» (${nav})`);
    ok(await p.evaluate(() => !!document.querySelector('#fcGo')), 'big start button is there');
    await p.click('#fcGo'); await p.waitForTimeout(800);
    ok(await p.evaluate(() => !!document.querySelector('#fcS') && !!JSON.parse(localStorage.getItem('baqarah30')).start), 'one tap starts the plan and opens the guided session');
    ok(await p.evaluate(() => [...document.querySelectorAll('.fs-steps button')].map(b => b.innerText.trim()).join(',')) === 'استمع,كرّر,اختبر,راجع', 'session steps: listen, repeat, test, review');
    await p.click('[data-fsnext]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => !!document.querySelector('.fs-ring') && !!document.querySelector('#fsReps') && !!document.querySelector('#fsRate')), 'repeat step: ring, repeat count and speed');
    await p.click('[data-fsgo="2"]'); await p.waitForTimeout(300);
    for (const [lv, sel] of [['first', '.fs-t .w.fl'], ['hide', '.fs-t .w.h'], ['fade', '.fs-t .w.h']]) { await p.click(`[data-lvl="${lv}"]`); await p.waitForTimeout(150);
      ok(await p.evaluate(s => document.querySelectorAll(s).length > 0, sel), `test level ${lv} hides words`); }
    await p.click('.fs-t .w.h'); await p.waitForTimeout(150);
    ok(await p.evaluate(() => document.querySelectorAll('.fs-t .w.peek').length === 1), 'tapping a hidden word reveals it');
    ok(await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('baqarah30')).weakW || {}).length === 1), 'a revealed word is marked as a mistake');
    await p.click('[data-lvl="full"]'); await p.waitForTimeout(150); await p.click('.fs-t .w:not(.mx) >> nth=3'); await p.waitForTimeout(150);
    ok(await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('baqarah30')); return Object.keys(s.weakW).length === 2 && Object.keys(s.weakV).length >= 1; }), 'tapping a word marks it, and its verse joins the weak verses');
    await p.click('#fsRecGo'); await p.waitForTimeout(1500); await p.click('#fsRecStop'); await p.waitForTimeout(700);
    ok(await p.evaluate(() => !!document.querySelector('#fsRecMine') && !!document.querySelector('#fsRecCmp')), 'recording works and offers playback + compare');
    await p.click('[data-fsgo="3"]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => document.querySelectorAll('.fs-mwc').length === 2), 'review step lists the marked words');
    await p.click('#fsFinish'); await p.waitForTimeout(800);
    ok(await p.evaluate(() => !document.querySelector('#fcS') && !!document.querySelector('.fs-party') && Object.keys(JSON.parse(localStorage.getItem('baqarah30')).sur[2].done).length === 1), 'finishing marks the day done and celebrates');
    // progress saved by an older version must survive
    await p.evaluate(([d3, d2, d1]) => { const s = JSON.parse(localStorage.getItem('baqarah30'));
      s.start = d3; s.done = {1: d3, 2: d2, 3: d1}; s.sur[2].start = d3; s.sur[2].done = {1: d3, 2: d2, 3: d1}; localStorage.setItem('baqarah30', JSON.stringify(s)); }, [day(3), day(2), day(1)]);
    await p.goto('about:blank'); await p.goto(BASE); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => ({done: Object.keys(JSON.parse(localStorage.getItem('baqarah30')).done).length, txt: document.querySelector('.fc').innerText}));
    ok(r.done === 3, 'old finished days are kept');
    ok(/٣ أيام بلا انقطاع/.test(r.txt), 'streak shows 3 days');
    ok(/اليوم ٤/.test(r.txt), 'today is day 4');
    ok(await p.evaluate(() => { const n = +document.querySelector('[data-fc="near"] b').textContent.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)); return n >= 1; }), 'near review count shows');
    ok(await p.evaluate(() => /تذكير الحفظ بعد الفجر/.test(document.querySelector('#fcRem')?.innerText || '')), 'after-Fajr reminder line on «اليوم»');
    await p.click('#fcRem'); await p.waitForTimeout(300); await p.click('[data-hz="60"]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => JSON.parse(localStorage.getItem('baqarah30')).pr.remHifz === 60), 'reminder time can be changed');
    await p.goto('about:blank'); await p.goto(BASE + '#stats'); await p.waitForTimeout(1500);
    const g = await p.evaluate(() => ({juz: document.querySelectorAll('.pg-j').length, sur: document.querySelectorAll('.pg-r').length, txt: document.querySelector('.pg')?.innerText || ''}));
    ok(g.juz === 30 && g.sur >= 1, `«تقدّمي»: 30 parts and the surahs (${g.juz}, ${g.sur})`);
    ok(/مواضع أخطائي/.test(g.txt) && /آية محفوظة/.test(g.txt), '«تقدّمي»: memorised verses and mistakes');
    await p.goto('about:blank'); await p.goto(BASE); await p.waitForTimeout(1200);
    if (name === 'phone') { await p.click('#bnMore'); await p.waitForTimeout(400);
      ok(await p.evaluate(() => ['today','surahs','plan','home'].every(k => document.querySelector(`[data-go3="${k}"]`))), '«المزيد» lists the hifz pages first'); }
    ok(errs.length === 0, 'no script errors ' + errs.join(' | '));
    await c.close();
  }
  await b.close(); console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
})();
