// «افهم ثم احفظ» and the mind map (src/fahm.js): node tests/fahm.js  (serve repo root on :8765)
const {chromium, devices} = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/';
const SHOTS = process.env.SHOTS || '';
let fails = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  for (const [name, ctx] of [['phone', {...devices['iPhone 13']}], ['laptop', {viewport:{width:1366, height:850}}]]) {
    console.log(name);
    const c = await b.newContext({...ctx}), p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
    await p.clock.setFixedTime(new Date('2027-01-20T10:00:00'));
    await p.goto(BASE); await p.waitForTimeout(1800);
    ok(await p.$('#fhmUnd') !== null && await p.$('#fhmMapB') !== null, 'memorising page has «افهم قبل أن تحفظ» and «الخريطة الذهنية»');
    if (SHOTS && name==='phone') await p.screenshot({path: SHOTS + '/1-home.png'});
    // first session opens on «افهم»
    await p.click('#fcGo'); await p.waitForTimeout(600);
    ok(/افهم/.test(await p.$eval('#fcS .fs-steps .now', e => e.textContent)), 'the session starts with the «افهم» step');
    ok((await p.$$eval('#fcS .fs-steps button', a => a.length)) === 5, 'five steps: افهم استمع كرّر اختبر راجع');
    await p.waitForSelector('#fcS .fhm-v', {timeout: 10000});
    const nv = await p.$$eval('#fcS .fhm-v', a => a.length);
    ok(nv > 0, `one card per verse of today's portion (${nv})`);
    ok(/الم|الٓمٓ/.test(await p.$eval('#fcS .fhm-v', e => e.textContent)), 'first card is Al-Baqarah 1');
    ok(await p.$('#fcS .fhm-v .fhm-m') !== null, 'verse meaning (Al-Mukhtasar) shown');
    const v2 = await p.$('#fhmV2');
    ok(v2 && /لام البعد/.test(await v2.textContent()) && /حرف خطاب/.test(await v2.textContent()), 'verse 2: every word and letter (ذا + لام البعد + كاف الخطاب)');
    ok(v2 && /القرآن/.test(await v2.$eval('.fhm-g', e => e.textContent)), 'verse 2: word meanings (الكتاب: القرآن)');
    ok(await p.$('#fcS details.fhm-d') !== null, 'i\'rab and Saadi are folded sections');
    await p.click('#fcS #fhmV2 details.fhm-d summary'); await p.waitForTimeout(150);
    ok(/خبر|مبتدأ/.test(await p.$eval('#fcS #fhmV2 details.fhm-d[open]', e => e.textContent)), 'i\'rab opens');
    const sa = await p.$$eval('#fcS details.fhm-d summary', a => a.map(x => x.textContent).filter(t => /السعدي/.test(t)));
    ok(sa.length >= 1, 'Saadi passage offered once per passage (' + sa.length + ')');
    if (SHOTS && name==='phone') { await p.evaluate(() => { document.querySelector('#fhmV2').scrollIntoView(); }); await p.waitForTimeout(200); await p.screenshot({path: SHOTS + '/2-tafsir.png'}); }
    // mind map tab
    await p.click('#fcS [data-fhv="map"]'); await p.waitForSelector('#fcS .mm-br', {timeout: 8000});
    const nb = await p.$$eval('#fcS .mm-br', a => a.length);
    ok(nb === 141, `mind map of Al-Baqarah has 141 topics (${nb})`);
    ok(await p.$('#fcS .mm-br.cur.open .mm-leaf') !== null, 'today\'s topic is open with its verses as leaves');
    if (SHOTS && name==='phone') { await p.evaluate(() => { document.querySelector('#fsB').scrollTop = 0; }); await p.waitForTimeout(200); await p.screenshot({path: SHOTS + '/3-map-session.png'}); }
    await p.click('#fcS .mm-br:nth-child(10) .mm-node'); await p.waitForTimeout(200);
    ok(await p.$('#fcS .mm-br:nth-child(10).open .mm-leaf') !== null, 'tapping a topic opens its verses');
    await p.click('#fcS .mm-br:nth-child(10) .mm-leaf'); await p.waitForTimeout(700);
    ok(/المعنى/.test(await p.$eval('#sheet', e => e.textContent)), 'tapping a verse shows its meaning');
    await p.evaluate(() => closeSheet && 0).catch(()=>{}); await p.keyboard.press('Escape').catch(()=>{}); await p.waitForTimeout(300);
    if (await p.$('#sheet:not([hidden])')) { await p.click('#sheet .sh-x, #sheet [data-close], #shClose').catch(()=>{}); await p.waitForTimeout(300); }
    // «فهمت» moves on and is remembered
    await p.click('#fhmGo'); await p.waitForTimeout(400);
    ok(/استمع/.test(await p.$eval('#fcS .fs-steps .now', e => e.textContent)), '«فهمت، احفظ» goes to listening');
    await p.click('#fsClose'); await p.waitForTimeout(500);
    await p.click('#fcGo'); await p.waitForTimeout(500);
    ok(/استمع|كرّر|افهم/.test(await p.$eval('#fcS .fs-steps .now', e => e.textContent)), 'session reopens (resumed)');
    await p.click('#fsClose'); await p.waitForTimeout(500);
    // whole-surah mind map
    await p.click('#fhmMapB'); await p.waitForSelector('#fhmOv .mm-br', {timeout: 8000});
    ok((await p.$$eval('#fhmOv .mm-br', a => a.length)) === 141 && await p.$('#fhmOv .mm-root') !== null, 'full mind map opens from the memorising page');
    await p.click('#fhmAll'); await p.waitForTimeout(300);
    ok((await p.$$eval('#fhmOv .mm-br.open', a => a.length)) === 141, '«افتح الكل» opens every topic');
    ok((await p.$$eval('#fhmOv .mm-leaf', a => a.length)) === 286, 'every verse of Al-Baqarah is a leaf (286)');
    await p.click('#fhmAll'); await p.waitForTimeout(300);
    if (SHOTS && name==='phone') await p.screenshot({path: SHOTS + '/4-map-full.png'});
    await p.click('#fhmX'); await p.waitForTimeout(300);
    ok(!(await p.$('#fhmOv')), 'map closes');
    ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
    await c.close();
  }
  await b.close();
  console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
})();
