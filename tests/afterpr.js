// After-prayer screen (src/afterpr.js): node tests/afterpr.js  (serve repo root on :8765)
const {chromium, devices} = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/';
const SHOTS = process.env.SHOTS || '';
let fails = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const west = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
(async () => {
  const b = await chromium.launch();
  for (const [name, ctx] of [['phone', {...devices['iPhone 13']}], ['laptop', {viewport:{width:1366, height:850}}]]) {
    console.log(name);
    const c = await b.newContext({...ctx}), p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
    await p.clock.setFixedTime(new Date('2027-01-20T07:00:00'));   // Wednesday
    await p.goto(BASE); await p.waitForTimeout(1600);
    ok(!(await p.$('#apOv:not([hidden])')), 'no after-prayer screen in the morning');
    const dh = west(await p.$eval('#hbPr .hb-t:nth-child(3) b', e => e.textContent)).trim();
    // dhuhr + 15 min iqama + 8 min prayer + 2 min
    await p.clock.setFixedTime(new Date(`2027-01-20T${dh}:00`).getTime() + 25*60000);
    await p.reload(); await p.waitForTimeout(2200);
    ok(await p.$('#apOv.on') !== null, 'screen opens by itself after dhuhr');
    ok(/الظهر/.test(await p.$eval('#apOv .ap-h', e => e.textContent)), 'title names dhuhr');
    const first = await p.$eval('#apOv .ap-t', e => e.textContent);
    ok(/أَسْتَغْفِرُ اللَّهَ/.test(first) && !/ثلاثاً/.test(first), 'first: istighfar alone');
    ok(west(await p.$eval('#apTap b', e => e.textContent)) === '0', 'istighfar counter starts at 0');
    if (SHOTS && name==='phone') await p.screenshot({path: SHOTS + '/1-istighfar.png'});
    for (let i=0;i<3;i++){ await p.click('#apTap'); await p.waitForTimeout(80); }
    await p.waitForTimeout(600);
    ok(/السَّلاَمُ/.test(await p.$eval('#apOv .ap-t', e => e.textContent)), 'auto-advanced to «اللهم أنت السلام»');
    // go to tasbih (33)
    for (let k=0;k<10;k++){ if (/سبحان الله/.test(await p.$eval('#apOv .ap-chip.cur', e => e.textContent).catch(()=>''))) break; await p.click('#apSkip'); await p.waitForTimeout(80); }
    ok(/سُبْحَانَ اللَّهِ/.test(await p.$eval('#apOv .ap-card', e => e.textContent)) && (await p.$$eval('#apOv .ap-bd', a => a.length)) === 33, 'reached tasbih: 33 beads');
    ok((await p.$$eval('#apOv .ap-chip', a => a.length)) === 4, 'four chips سبحان الله/الحمد لله/الله أكبر/التهليل');
    for (let i=0;i<10;i++){ await p.click('#apTap'); await p.waitForTimeout(30); }
    ok(west(await p.$eval('#apTap b', e => e.textContent)) === '10' && (await p.$$eval('#apOv .ap-bd.on', a => a.length)) === 10, 'counter 10 and 10 beads filled after 10 taps');
    if (SHOTS && name==='phone') await p.screenshot({path: SHOTS + '/2-tasbih.png'});
    for (let k=0;k<12;k++){ const q = await p.$('#apOv .ap-q'); if (q) break; await p.click('#apSkip'); await p.waitForTimeout(80); }
    ok(await p.$('#apOv .ap-q .am') !== null, 'ayat al-kursi shows verse text');
    if (SHOTS && name==='phone') await p.screenshot({path: SHOTS + '/3-kursi.png'});
    for (let k=0;k<12 && !(await p.$('#apOv .ap-end')); k++){ await p.click('#apSkip'); await p.waitForTimeout(80); }
    ok(await p.$('#apOv .ap-end') !== null, 'finish screen «تقبل الله»');
    if (SHOTS && name==='phone') await p.screenshot({path: SHOTS + '/4-done.png'});
    await p.click('#apOk'); await p.waitForTimeout(400);
    ok(await p.$('#apOv.on') === null, 'closed');
    await p.reload(); await p.waitForTimeout(2000);
    ok(await p.$('#apOv.on') === null, 'does not reopen for the same prayer');
    await p.goto(BASE + '#adhkar'); await p.waitForTimeout(1200);
    await p.evaluate(() => { const a = document.querySelector('.alertbox'); if (a) a.style.display = 'none'; });
    const pb = await p.$('[data-adk-tab="p"], [data-k="p"], button:has-text("بعد الصلاة")'); if (pb) await pb.click();
    await p.waitForTimeout(300);
    ok(await p.$('#apGo') !== null, 'button in «بعد الصلاة» adhkar');
    if (SHOTS && name==='phone') await p.screenshot({path: SHOTS + '/5-button.png'});
    if (await p.$('#apGo')){ await p.click('#apGo'); await p.waitForTimeout(500); ok(await p.$('#apOv.on') !== null, 'button opens the screen'); }
    ok(!errs.length, 'no page errors ' + errs.join(' | '));
    await c.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
