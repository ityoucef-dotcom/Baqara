// Iqama after each adhan (src/iqama.js): node tests/iqama.js  (serve repo root on :8765)
const {chromium, devices} = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/';
let fails = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const west = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
(async () => {
  const b = await chromium.launch();
  for (const [name, ctx] of [['phone', {...devices['iPhone 13']}], ['laptop', {viewport:{width:1366, height:850}}]]) {
    console.log(name);
    const c = await b.newContext({...ctx}), p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
    await p.clock.setFixedTime(new Date('2027-01-20T07:00:00'));   // a Wednesday
    await p.goto(BASE); await p.waitForTimeout(1600);
    const iqs = await p.$$eval('#hbPr .hb-t .iq', a => a.length);
    ok(iqs === 5, 'home: iqama under each of the 5 prayers (' + iqs + ')');
    const dh = west(await p.$eval('#hbPr .hb-t:nth-child(3) b', e => e.textContent)).trim();
    ok(/^\d\d:\d\d$/.test(dh), 'dhuhr time read: ' + dh);
    await p.clock.setFixedTime(new Date(`2027-01-20T${dh}:00`).getTime() + 60000);
    await p.reload(); await p.waitForTimeout(1800);
    ok(await p.$('#hbPr .iq-win') !== null, 'home: «الإقامة بعد» card between adhan and iqama');
    const cd = west(await p.$eval('#hbPr .iq-win', e => e.textContent));
    ok(/الظهر/.test(cd) && /19:\d\d/.test(cd), 'countdown for dhuhr ≈19 min: ' + cd.replace(/\s+/g, ' '));
    const al = await p.$eval('.alertbox', e => e.textContent).catch(() => '');
    ok(/الإقامة/.test(al) && /٢٠|20/.test(al), 'adhan alert mentions iqama time');
    await p.goto(BASE + '#prayer'); await p.waitForTimeout(1400);
    await p.evaluate(() => { const a = document.querySelector('.alertbox'); if (a) a.style.display = 'none'; });
    ok(await p.$('#view .iq-win') !== null, 'prayer tab: «الإقامة بعد» card');
    ok(await p.$$eval('#view .ptimes .pt .iq', a => a.length) >= 5, 'prayer tab: iqama under each time (unchanged)');
    ok(!errs.length, 'no page errors ' + errs.join(' | '));
    await c.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
