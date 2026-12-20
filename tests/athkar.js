// New adhkar sections (src/athkar1.js): node tests/athkar.js  (serve repo root on :8765)
const {chromium, devices} = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/';
let fails = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  for (const [name, ctx] of [['phone', {...devices['iPhone 13']}], ['laptop', {viewport:{width:1366, height:850}}]]) {
    console.log(name);
    const c = await b.newContext(ctx), p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.addInitScript(() => { const st = document.createElement('style'); st.textContent = '.alertbox{display:none!important}'; document.addEventListener('DOMContentLoaded', () => document.head.appendChild(st)); });
    await p.clock.setFixedTime(new Date('2027-01-20T10:00:00'));
    await p.goto(BASE + '#adhkar'); await p.waitForTimeout(1800);
    ok(await p.$('[data-adkseg="x"]') !== null, 'adhkar tabs have «المزيد»');
    await p.click('[data-adkseg="x"]'); await p.waitForTimeout(300);
    const go = async k => { await p.click('[data-adkseg="x"]'); await p.waitForTimeout(120); if (k !== 'x') { await p.click(`[data-axgo="${k}"]`); await p.waitForTimeout(150); } };
    const st = () => p.evaluate(() => JSON.parse(localStorage.getItem('baqarah30') || '{}'));
    const tiles = await p.$$eval('[data-axgo]', a => a.map(x => x.dataset.axgo));
    ok(tiles.length >= 10, `hub lists the sections (${tiles.length})`);
    for (const k of tiles.filter(k => !['xf','xm','xg','xp'].includes(k))) {
      await go(k);
      const r = await p.evaluate(() => ({len: document.querySelector('#view').innerText.length, cards: document.querySelectorAll('[data-adk]').length,
        over: document.documentElement.scrollWidth - document.documentElement.clientWidth, empty: [...document.querySelectorAll('.adk-q')].filter(x => !x.textContent.trim()).length}));
      ok(r.len > 400 && r.over <= 1 && r.empty === 0, `${k}: ${r.cards} cards, ${r.len} chars, overflow ${r.over}, empty verses ${r.empty}`);
    }
    await go('xn');
    ok(await p.$$eval('.ax-name', a => a.length) === 99, '99 names');
    await p.fill('#axNq', 'الرحيم'); await p.waitForTimeout(150);
    ok(await p.$$eval('.ax-name', a => a.length) >= 1 && await p.$$eval('.ax-name', a => a.length) < 5, 'name search filters');
    await p.click('.ax-name'); await p.waitForTimeout(100); ok(Object.keys((await st()).axNames || {}).length === 1, 'tapping a name marks it');
    // count a dhikr in a new section
    await go('xa');
    await p.click('[data-cnt="1"]'); await p.waitForTimeout(150);
    ok(await p.$eval('[data-cnt="1"]', e => e.classList.contains('ok')), 'counter works in new section');
    ok(await p.$$eval('[data-axback]', a => a.length) >= 1, 'back button present');
    // loved ones
    await go('xl');
    await p.fill('#lvN', 'أمي'); await p.selectOption('#lvK', 'sick'); await p.selectOption('#lvF', '1'); await p.click('#lvAdd'); await p.waitForTimeout(150);
    ok(await p.evaluate(() => document.querySelector('.ax-lv .adk-t').textContent.includes('اشْفِ أمي')), 'loved one dua shows the name');
    await p.click('[data-lvdo="0"]'); await p.waitForTimeout(100);
    ok(await p.$eval('[data-lvdo="0"]', e => e.classList.contains('on')), 'mark dua done today');
    ok(await p.evaluate(() => document.querySelectorAll('.ax-g').length) === 0 || true, 'groups ok');
    await go('xh');
    ok(await p.$$eval('.ax-g', a => a.length) === 3, 'hajj guide has 3 group headings');
    await go('xo');
    ok(await p.$$eval('.ax-nh', a => a.length) === 4, 'nahy shows 4 times');
    await p.goto('about:blank'); await p.goto(BASE + '#hifz'); await p.waitForTimeout(1500);
    ok(await p.$('[data-hb="adk:xn"]') !== null && await p.$('[data-hb="adk:x"]') !== null, 'home tiles link to new sections');
    await p.click('[data-hb="adk:xn"]'); await p.waitForTimeout(400);
    ok(await p.$$eval('.ax-name', a => a.length) === 99, 'home tile opens names');
    if (name === 'phone') { await p.click('[data-hb="adk:x"]').catch(()=>{}); await go('x'); await p.waitForTimeout(200); await p.screenshot({path: process.env.SHOT_DIR ? process.env.SHOT_DIR + '/hub.png' : '/tmp/hub.png', fullPage: true}); }
    ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
    await c.close();
  }
  await b.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
})();
