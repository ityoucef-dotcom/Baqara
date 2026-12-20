// Stage 4 (src/athkar4.js): node tests/athkar4.js  (serve repo root on :8765)
const {chromium, devices} = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/';
let fails = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  for (const [name, ctx] of [['phone', {...devices['iPhone 13']}], ['laptop', {viewport:{width:1366, height:850}}]]) {
    console.log(name);
    const c = await b.newContext({...ctx}), p = await c.newPage(); const errs = [];
    p.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '.alertbox{display:none!important}'; document.head.appendChild(s); }));
    p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
    await p.clock.setFixedTime(new Date('2027-01-22T09:00:00'));   // a Friday
    const st = () => p.evaluate(() => JSON.parse(localStorage.getItem('baqarah30') || '{}'));
    const go = async k => { await p.click('[data-adkseg="x"]'); await p.waitForTimeout(120); await p.click(`[data-axgo="${k}"]`); await p.waitForTimeout(250); };
    await p.goto(BASE); await p.waitForTimeout(1600);
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('baqarah30') || '{}'); s.weakV = {'2:255': {at: '2027-01-20', ok: 0}, '2:286': {at: '2027-01-20', ok: 0}}; localStorage.setItem('baqarah30', JSON.stringify(s)); });
    await p.reload(); await p.waitForTimeout(1600);
    ok(await p.$('#axRing') !== null, 'daily ring on home');
    ok(/٠\/٤|0\/4/.test(await p.$eval('#axRing text', e => e.textContent)), 'ring starts empty');
    await p.goto(BASE + '#adhkar'); await p.reload(); await p.waitForTimeout(1400);
    await go('xy');
    ok(await p.$$eval('[data-rem].on', a => a.length) === 5, 'reminders on by default');
    await p.click('[data-rem="rnd"]'); await p.waitForTimeout(150);
    ok((await st()).pr.ax4.rnd === 0, 'reminder toggle saved');
    await go('xs');
    for (let i = 0; i < 3; i++) await p.click('#salTap');
    ok(Object.values((await st()).sal.day)[0] === 3, 'salawat counter');
    await p.click('[data-salg="300"]'); await p.waitForTimeout(150); ok((await st()).sal.goal === 300, 'salawat goal');
    await go('xw');
    ok(await p.$$eval('.ax-mw', a => a.length) > 0, 'memorize hides some words');
    await p.click('[data-ml="3"]'); await p.waitForTimeout(100);
    const n = await p.$$eval('.ax-memt span', a => a.length); ok(n === 0, 'hide-all level');
    await p.click('.ax-mw'); ok(await p.$('.ax-mw.seen') !== null, 'tap reveals a word');
    await p.click('#memOk'); await p.waitForTimeout(150);
    ok(Object.values((await st()).memA || {}).some(v => v === 3), 'mastery saved');
    await go('xv');
    ok(await p.$('#roadGo') !== null, 'road playlist page');
    const L = await p.$$eval('[data-adk]', a => a.length); ok(L > 20, 'road list: car dua + adhkar + verses (' + L + ')');
    ok(await p.$$eval('[data-adk] .adk-q', a => a.length) >= 2, 'road list has review verses');
    await go('xj');
    ok(await p.$('.ax-tdb .adk-q') !== null, 'tadabbur verse');
    await p.fill('#tdN', 'خاطرة'); await p.click('[data-td="1"]'); await p.waitForTimeout(300);
    const T = (await st()).tdb; ok(T.a === 2 && T.notes['1:1'] === 'خاطرة', 'tadabbur next + note');
    await p.waitForTimeout(1200); ok(!/جارٍ/.test(await p.$eval('#tdTaf', e => e.textContent)), 'tafsir loaded');
    await p.click('[data-adkseg="m"]'); await p.waitForTimeout(200);
    await p.evaluate(async () => { for (let k = 0; k < 600; k++){ const b = document.querySelector('.adk:not(.done) [data-cnt]'); if (!b) break; b.click(); await new Promise(r => setTimeout(r, 1)); } });
    await p.waitForTimeout(300);
    ok(await p.$('#axRev') !== null, 'review card after morning adhkar');
    ok(await p.$$eval('#axRev .ax-revv', a => a.length) >= 2, 'review shows weak verses');
    await p.click('#revDone'); await p.waitForTimeout(200);
    ok((await st()).revA.done === true, 'review marked done');
    await p.goto(BASE); await p.reload(); await p.waitForTimeout(1500);
    ok(await p.$eval('#axRing circle.rf-a', e => parseFloat(e.getAttribute('stroke-dasharray'))) > 0, 'ring shows half of adhkar after morning');
    ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
    await c.close();
  }
  await b.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
})();
