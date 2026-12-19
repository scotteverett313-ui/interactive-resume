// Splash check, Task 1: the boot frame in public/index.html. Build, then serve it: npx serve -s build -l 4173
// Run: node scripts/splash-checks/boot.js
const { chromium } = require('playwright');
const B = 'http://localhost:4173';
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const vis = p => p.evaluate(() => { const e = document.getElementById('seBoot'); if (!e) return false; const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0.05; });
(async () => {
  const b = await chromium.launch();
  { // bundle blocked: frame shows at once with its pieces, then the 6s fallback clears it
    const c = await b.newContext(); const p = await c.newPage();
    await p.route('**/static/js/**', r => r.abort());
    await p.goto(B + '/?splash=1', { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(200);
    ok(await vis(p), 'blocked bundle: #seBoot visible at 200ms');
    await p.waitForTimeout(600);
    const imgs = await p.evaluate(() => [...document.querySelectorAll('#seBoot img')].map(i => i.naturalWidth));
    ok(imgs.length === 3 && imgs.every(w => w > 0), 'three logo pieces loaded ' + JSON.stringify(imgs));
    await p.waitForTimeout(6400);
    ok(!(await vis(p)), 'blocked bundle: #seBoot gone by 7s (fallback)');
    await c.close();
  }
  { const c = await b.newContext(); const p = await c.newPage();
    await p.goto(B + '/about', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(150);
    ok(!(await vis(p)), 'deep link /about: no splash');
    await p.goto(B + '/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(150);
    ok(!(await vis(p)), 'Home after a deep link in the same session: no splash');
    await c.close(); }
  { const c = await b.newContext({ reducedMotion: 'reduce' }); const p = await c.newPage();
    await p.goto(B + '/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(150);
    ok(!(await vis(p)), 'reduced motion: no splash'); await c.close(); }
  { const c = await b.newContext(); const p = await c.newPage();
    await p.goto(B + '/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(150);
    ok(await vis(p), 'first visit to Home: splash shows');
    await p.waitForTimeout(7000);
    await p.goto(B + '/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(150);
    ok(!(await vis(p)), 'second Home load in the session: no splash');
    await p.goto(B + '/?splash=0', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(150);
    ok(!(await vis(p)), '?splash=0: no splash');
    await c.close(); }
  await b.close();
  console.log(fails ? `RESULT: ${fails} failed` : 'RESULT: all passed'); process.exit(fails ? 1 : 0);
})();
