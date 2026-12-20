// Mazen voice: du'a recordings are played instead of the device voice. Serve the repo on :8765 first.
const {chromium} = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/';
(async()=>{ const b = await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const ctx = await b.newContext({serviceWorkers:'block'}); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e=>errs.push(e.message));
  const got = []; p.on('request', r=>{ if (/audio\/mazen\//.test(r.url())) got.push(r.url()); });
  await p.goto(BASE + '#adhkar'); await p.waitForTimeout(1500);
  await p.evaluate(()=>document.querySelectorAll('.alertbox').forEach(e=>e.remove()));
  await p.locator('#adaAll').first().click(); await p.waitForTimeout(3000);
  const ok1 = got.length > 0;
  console.log(ok1 ? '  ok   morning adhkar play a Mazen recording' : '  FAIL no Mazen recording requested');
  await p.locator('[data-ada="set"]').first().click(); await p.waitForTimeout(2500);
  const ok2 = await p.locator('#mzT').count() > 0; if (!ok2) console.log(await p.evaluate(()=>[...document.querySelectorAll('h3.hsec, #shTitle')].map(e=>e.textContent).join(' / ') + ' :: ' + !!document.querySelector('#shBody')));
  console.log(ok2 ? '  ok   voice sheet has the Mazen switch' : '  FAIL no Mazen switch in voice sheet');
  const ok3 = !errs.length; console.log(ok3 ? '  ok   no script errors' : '  FAIL ' + errs.join(' | '));
  await b.close(); if (!(ok1&&ok2&&ok3)) process.exit(1); console.log('all passed'); })();
