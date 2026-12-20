// Adhkar stage 5 (src/athkar5.js): grouped adhkar home, search, situations, books of adhkar.
// node tests/athkar5.js  (serve repo root on :8765)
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
    const over = () => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const hub = async () => { await p.click('[data-adkseg="x"]'); await p.waitForTimeout(200); };
    ok(await p.$$eval('.ax5seg [data-adkseg]', a => a.map(x => x.dataset.adkseg).join()) === 'm,e,p,y,x', 'top strip: morning, evening, after prayer, day & night, all sections');
    await hub();
    ok(await p.$$eval('.ax5-g', a => a.length) === 7, '7 groups on the adhkar home');
    ok(await p.$eval('.ax5-now', e => e.dataset.axgo) === 'm', 'time card suggests morning adhkar at 10:00');
    const tiles = await p.$$eval('.ax5-g [data-axgo]', a => a.map(x => x.dataset.axgo));
    ok(new Set(tiles).size === tiles.length, `no tile twice (${tiles.length})`);
    ok(await over() <= 1, 'hub has no sideways scroll');
    // every tile opens something
    for (const k of tiles) {
      await hub(); await p.click(`.ax5-g [data-axgo="${k}"]`); await p.waitForTimeout(120);
      const r = await p.evaluate(() => ({len: document.querySelector('#view').innerText.length, empty: [...document.querySelectorAll('.adk-q')].filter(x => !x.textContent.trim()).length, ov: document.documentElement.scrollWidth - document.documentElement.clientWidth}));
      if (!(r.len > 100 && r.empty === 0 && r.ov <= 1)) ok(false, `${k}: ${r.len} chars, empty verses ${r.empty}, overflow ${r.ov}`);
    }
    ok(true, 'all tiles open');
    // a situation topic shows its chapters as headings and counts
    await hub(); await p.click('.ax5-g [data-axgo="vn"]'); await p.waitForTimeout(200);
    ok(await p.$eval('.panel h2', e => e.textContent) === 'النوم والاستيقاظ', 'topic title');
    ok(await p.$$eval('.ax-g', a => a.length) === 5, 'sleep topic has 5 chapter headings');
    await p.click('[data-adk="0"]'); await p.waitForTimeout(150);
    ok(await p.$eval('[data-adk="0"]', e => e.classList.contains('ok') || /ok|done/.test(e.className)), 'counting works in a topic');
    // books
    for (const [bk, n] of [['bw', 75], ['bk', 62], ['bn', 18]]) {
      await hub(); await p.click(`[data-axgo="${bk}"]`); await p.waitForTimeout(200);
      ok(await p.$$eval('.ax5-idx > li', a => a.length) === n, `${bk}: index has ${n} entries`);
    }
    await hub(); await p.click('[data-axgo="bw"]'); await p.waitForTimeout(200);
    ok(await p.$$eval('.ax5-faw li', a => a.length) >= 20, 'Wabil shows benefits of dhikr');
    await p.click('[data-ax5go="c_rih"]'); await p.waitForTimeout(200);
    ok(await p.$eval('.panel h2', e => e.textContent) === 'الريح', 'chapter opens from the book');
    ok((await p.$eval('[data-axback]', e => e.textContent)).includes('الوابل الصيب'), 'back button names the book');
    await p.click('[data-axback]'); await p.waitForTimeout(200);
    ok(await p.$$eval('.ax5-idx > li', a => a.length) === 75, 'back returns to the book index');
    await p.click('[data-ax5go="m"]'); await p.waitForTimeout(200);
    ok(await p.$$eval('[data-adk]', a => a.length) === 25, 'chapter linked to morning adhkar opens them');
    // search
    await hub(); await p.fill('#ax5Q', 'مطر'); await p.waitForTimeout(200);
    ok(await p.$$eval('.ax5-r', a => a.length) >= 3, 'search finds rain adhkar');
    ok(await p.$eval('#ax5Home', e => e.hidden), 'groups hide while searching');
    await p.click('.ax5-r'); await p.waitForTimeout(400);
    ok(await p.$$eval('.ax5-flash', a => a.length) === 1, 'search result opens and highlights the dhikr');
    await hub(); await p.fill('#ax5Q', ''); await p.waitForTimeout(150);
    ok(!(await p.$eval('#ax5Home', e => e.hidden)), 'clearing search shows groups again');
    if (name === 'phone' && process.env.SHOT_DIR) {
      await p.screenshot({path: process.env.SHOT_DIR + '/1-adhkar-home.png'});
      await p.click('[data-axgo="bk"]'); await p.waitForTimeout(200); await p.screenshot({path: process.env.SHOT_DIR + '/2-book.png'});
      await hub(); await p.click('.ax5-g [data-axgo="vr"]'); await p.waitForTimeout(200); await p.screenshot({path: process.env.SHOT_DIR + '/3-topic.png'});
      await hub(); await p.fill('#ax5Q', 'دين'); await p.waitForTimeout(200); await p.screenshot({path: process.env.SHOT_DIR + '/4-search.png'});
    }
    ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
    await c.close();
  }
  await b.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
})();
