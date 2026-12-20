// «الورد التالي»: node tests/ahead.js  (serve the repo root on :8765 first)
const {chromium, devices} = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/';
let fails = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const day = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext(devices['iPhone 13']), p = await c.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE + '#hifz'); await p.waitForTimeout(1200);
  ok(await p.evaluate(() => !document.querySelector('#ahNext')), 'no «next» button before today is done');
  await p.click('#fcGo'); await p.waitForTimeout(600); await p.click('[data-fsgo="3"]'); await p.waitForTimeout(300); await p.click('#fsFinish'); await p.waitForTimeout(900);
  const s1 = await p.evaluate(() => JSON.parse(localStorage.getItem('baqarah30')));
  ok(s1.done[1] && s1.start === s1.done[1], 'day 1 finished today');
  ok(await p.evaluate(() => /اليوم ٢/.test(document.querySelector('#ahNext')?.innerText || '')), 'home offers the next wird (day 2)');
  await p.click('#ahNext'); await p.waitForTimeout(700);
  const s2 = await p.evaluate(() => JSON.parse(localStorage.getItem('baqarah30')));
  ok(await p.evaluate(() => !!document.querySelector('#fcS') && /اليوم ٢/.test(document.querySelector('.fs-tt').innerText)), 'the guided session opens on day 2');
  ok(s2.start === day(1) && s1.start === day(0), 'the plan moves one day ahead (' + s1.start + ' → ' + s2.start + ')');
  ok(JSON.stringify(s2.done) === JSON.stringify(s1.done), 'finished days are kept as they were');
  await p.click('[data-fsgo="3"]'); await p.waitForTimeout(300); await p.click('#fsFinish'); await p.waitForTimeout(900);
  const s3 = await p.evaluate(() => JSON.parse(localStorage.getItem('baqarah30')));
  ok(s3.done[2] === s3.done[1], 'day 2 is marked done today too');
  ok(await p.evaluate(() => /اليوم ٣/.test(document.querySelector('#ahNext')?.innerText || '')), 'and day 3 is offered next');
  await p.goto('about:blank'); await p.goto(BASE + '#hifz'); await p.waitForTimeout(1200);
  ok(await p.evaluate(() => /اليوم ٣/.test(document.querySelector('#ahNext')?.innerText || '')), 'still offered after reopening the app');
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close(); console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
})();
