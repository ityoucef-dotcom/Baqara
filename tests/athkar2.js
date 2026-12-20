// Stage 2 adhkar features (src/athkar2.js): node tests/athkar2.js  (serve repo root on :8765)
const {chromium, devices} = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/';
let fails = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  for (const [name, ctx] of [['phone', {...devices['iPhone 13']}], ['laptop', {viewport:{width:1366, height:850}}]]) {
    console.log(name);
    const c = await b.newContext({...ctx, acceptDownloads: true}), p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
    const st = () => p.evaluate(() => JSON.parse(localStorage.getItem('baqarah30') || '{}'));
    const go = async k => { await p.click('[data-adkseg="x"]'); await p.waitForTimeout(120); if (k !== 'x') { await p.click(`[data-axgo="${k}"]`); await p.waitForTimeout(200); } };
    p.addInitScript(() => { const st = document.createElement('style'); st.textContent = '.alertbox{display:none!important}'; document.addEventListener('DOMContentLoaded', () => document.head.appendChild(st)); });
    await p.clock.setFixedTime(new Date('2027-01-20T10:00:00'));
    await p.goto(BASE + '#adhkar'); await p.waitForTimeout(1800);
    await p.click('[data-adkseg="m"]'); await p.waitForTimeout(200);
    ok(await p.$$eval('.ax-gr', a => a.length) > 5, 'grade badges on morning adhkar');
    const cnt0 = await p.$eval('[data-cnt="0"]', e => e.textContent);
    await p.click('[data-axfav="0"]'); await p.waitForTimeout(150);
    ok(await p.$eval('[data-cnt="0"]', e => e.textContent) === cnt0, 'star does not count the dhikr');
    ok(Object.keys((await st()).fav || {}).length === 1, 'favourite saved');
    await go('xf'); ok(await p.$$eval('[data-adk]', a => a.length) === 1, 'favourites list shows it');
    ok(await p.$('.ax-from') !== null, 'favourite shows its section');
    await go('xm'); await p.fill('#mkN', 'أذكار العمل'); await p.click('#mkAdd'); await p.waitForTimeout(200);
    await p.fill('#mkT', 'سبحان الله'); await p.fill('#mkC', '33'); await p.click('#mkI'); await p.waitForTimeout(200);
    ok(await p.$$eval('[data-adk]', a => a.length) === 1, 'my section has the new dhikr');
    await p.fill('#mkT', '<b>x</b> الحمد لله'); await p.click('#mkI'); await p.waitForTimeout(200);
    ok(await p.$$eval('[data-adk] b', a => a.filter(x => x.textContent === 'x').length) === 0, 'my text is escaped');
    await p.click('[data-cnt="0"]'); await p.waitForTimeout(100);
    ok(/[1١]/.test(await p.$eval('[data-cnt="0"] b', e => e.textContent)), 'counter in my section');
    ok(((await st()).myk || [])[0].items.length === 2, 'my section saved');
    await go('xg'); await p.waitForTimeout(600);
    ok(await p.$('#cdPrev') !== null && await p.evaluate(() => { const c = document.querySelector('#cdPrev'); const d = c.getContext('2d').getImageData(540, 100, 1, 1).data; return d[3] > 0; }), 'greeting card drawn');
    const dl = p.waitForEvent('download', {timeout: 5000}).catch(() => null);
    await p.click('#cdShare'); const f = await dl; ok(!!f, 'card share falls back to download');
    await go('xp'); await p.click('#bkGo'); await p.waitForTimeout(500);
    ok(await p.evaluate(() => document.querySelectorAll('#axPrint article').length) > 20, 'booklet built for printing');
    await p.click('[data-adkseg="m"]'); await p.waitForTimeout(200);
    const dl2 = p.waitForEvent('download', {timeout: 5000}).catch(() => null);
    await p.click('[data-axshr="1"]'); ok(!!(await dl2), 'dhikr image share');
    await p.click('[data-adkseg="x"]'); await p.waitForTimeout(150); await p.click('[data-axgo="t"]'); await p.waitForTimeout(200);
    ok(await p.$('#axMic') !== null, 'voice counter button in tasbih');
    ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
    await c.close();
  }
  await b.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
})();
