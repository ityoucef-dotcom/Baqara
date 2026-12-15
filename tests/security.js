// Security check: no Content-Security-Policy violations on any page, and a hostile transfer code cannot run script. node tests/security.js
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13']});const p=await c.newPage();
const errs=[], csp=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{ if(/Content Security Policy|Refused/.test(m.text())) csp.push(m.text().slice(0,200)); });
for (const t of ['home','mushaf','today','prayer','adhkar','khatma','surahs','plan','stats','sermons','rules','method','library','muhasaba']){
  await p.goto('about:blank'); await p.goto('http://localhost:8765/#'+t); await p.waitForTimeout(1300); }
// XSS attempt through the transfer code
await p.goto('about:blank'); await p.goto('http://localhost:8765/#prayer'); await p.waitForTimeout(1500);
const r = await p.evaluate(()=>{ window.__x=0; return 1; });
const payload = {done:{}, pr:{city:{name:'"><img src=x onerror="window.__x=1">',lat:21.4,lng:39.8,custom:true}}, prefs:{}, ['__proto__']:{polluted:1}};
const code = await p.evaluate(o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))), payload);
await p.goto('about:blank'); await p.goto('http://localhost:8765/#stats'); await p.waitForTimeout(1500);
const ok = await p.evaluate(async code=>{ const s=document.querySelector('#trShow'); if(!s) return 'no-ui'; s.click(); document.querySelector('#trText').value=code; document.querySelector('#trApply').click(); return 'applied'; }, code);
await p.waitForTimeout(500); await p.goto('about:blank'); await p.goto('http://localhost:8765/#prayer'); await p.waitForTimeout(2000);
console.log(ok, 'xss fired:', await p.evaluate(()=>window.__x===1), 'img tags:', await p.evaluate(()=>document.querySelectorAll('img[src="x"]').length), 'city:', await p.evaluate(()=>JSON.parse(localStorage.getItem('baqarah30')).pr.city.name), 'polluted:', await p.evaluate(()=>({}).polluted));
console.log('csp', csp.slice(0,5)); console.log('errs', errs);await b.close();})();
