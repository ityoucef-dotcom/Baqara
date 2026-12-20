// Home verse rotates every 10 minutes (src/athkar3.js): node tests/verse10.js  (serve repo root on :8765)
const {chromium, devices} = require('playwright');
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({...devices['iPhone 13']}); const p = await c.newPage(); const errs=[];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { const st = document.createElement('style'); st.textContent = '.alertbox{display:none!important}'; document.addEventListener('DOMContentLoaded', () => document.head.appendChild(st)); });
  await p.clock.install({time: new Date('2027-01-20T10:01:00')});
  await p.goto((process.env.BASE || 'http://localhost:8765/')); await p.clock.runFor(3000);
  const v1 = await p.$eval('#axHead [data-axverse]', e=>e.dataset.axverse);
  await p.clock.runFor(5*60000); const v2 = await p.$eval('#axHead [data-axverse]', e=>e.dataset.axverse);
  await p.clock.runFor(5*60000); const v3 = await p.$eval('#axHead [data-axverse]', e=>e.dataset.axverse);
  const txt = await p.$eval('#axHead small:last-child', e=>e.textContent);
  console.log(v1, v2, v3, txt, 'same after 5m:', v1===v2, 'changed after 10m:', v2!==v3);
  await p.screenshot({path:'/tmp/verse10.png', clip:{x:0,y:0,width:390,height:420}});
  await p.click('#axHead [data-axverse]'); await p.clock.runFor(1500);
  console.log('mushaf opened:', await p.evaluate(()=>location.hash || document.querySelector('#view').className), 'errs', errs);
  await b.close();
})();
