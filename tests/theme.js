// Theme checks: node tests/theme.js  (serve the repo root on :8765 first)
// One theme file, Tajawal UI font, Quran font, navy+gold night mode, quick access, clean page behind the verses.
const {chromium, devices} = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/';
let fails = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  for (const [name, ctx] of [['phone', devices['iPhone 13']], ['laptop', {viewport:{width:1366, height:850}}]]) for (const scheme of ['light', 'dark']) {
    console.log(name, scheme);
    const c = await b.newContext({...ctx, colorScheme: scheme}), p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + '#hifz'); await p.waitForTimeout(1500);
    ok(await p.evaluate(() => document.fonts.check('700 16px Tajawal', 'ابدأ')), 'Tajawal is loaded for buttons and menus');
    ok(await p.evaluate(() => getComputedStyle(document.body).fontFamily.startsWith('Tajawal')), 'body uses the UI font from the theme');
    ok(await p.evaluate(() => getComputedStyle(document.documentElement).direction === 'rtl'), 'the whole page is right-to-left');
    const bg = await p.evaluate(() => getComputedStyle(document.body).backgroundColor);
    ok(scheme === 'dark' ? bg === 'rgb(10, 19, 36)' : bg === 'rgb(250, 246, 236)', `background follows the theme (${bg})`);
    ok(await p.evaluate(() => document.querySelectorAll('.th-quick .th-q').length === 4), 'four quick-access buttons on the home screen');
    await p.click('[data-thq="mushaf"]'); await p.waitForTimeout(600);
    ok(await p.evaluate(() => document.body.dataset.tab === 'mushaf'), 'a quick-access button opens its page');
    await p.click('.mrow[data-mp="2"]'); await p.waitForTimeout(900);
    const q = await p.evaluate(() => { const t = document.querySelector('.mqr .qtext') || document.querySelector('.qtext'); if (!t) return null;
      let el = t, imgs = []; while (el && el !== document.body) { const s = getComputedStyle(el); if (s.backgroundImage !== 'none') imgs.push(el.className); if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') break; el = el.parentElement; }
      return {font: getComputedStyle(t).fontFamily, imgs, band: !!document.querySelector('.surah-band'), am: getComputedStyle(document.querySelector('.am')).backgroundImage !== 'none'}; });
    ok(q && /Amiri Quran/.test(q.font), 'Quran text uses Amiri Quran');
    ok(q && q.imgs.length === 0, 'no ornament behind the verses (solid page)');
    ok(q && q.band && q.am, 'framed surah title and ornamented verse markers');
    ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await c.close();
  }
  await b.close();
  console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
})();
