// Splash check, slow first loads (from the final review). Build, serve on :4173, then: node scripts/splash-checks/slow.js
const { chromium } = require('playwright');
const B = 'http://localhost:4173';
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const delay = (ms) => (route) => setTimeout(() => route.continue().catch(() => {}), ms);
(async () => {
  const b = await chromium.launch();
  { // the app arrives after the frame has cleared itself: the gold must not come back
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    await p.route(/\/static\/js\/main\..*\.js$/, delay(7500));
    await p.goto(B + '/?splash=1', { waitUntil: 'commit' });
    await p.waitForTimeout(6700);
    const seen = [];
    for (let t = 0; t < 20; t++) {
      seen.push(await p.evaluate(() => { const e = document.getElementById('seBoot'); if (!e) return 0; const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' ? +s.opacity : 0; }));
      await p.waitForTimeout(150);
    }
    ok(Math.max(...seen) < 0.05, `late app (7.5s): the gold stays gone after it clears (max opacity ${Math.max(...seen)})`);
    ok(await p.evaluate(() => !document.documentElement.classList.contains('se-booting')), 'late app: the scroll lock is off');
    await p.close();
  }
  { // slow app and slow bar logo: the bar's logo has loaded by the time the frame goes
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    await p.route(/\/static\/js\/main\..*\.js$/, delay(1800));
    await p.route(/se-logo-h.*\.webp$/, delay(1500));
    await p.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => {
      (function f(){ const b = document.getElementById('seBoot');
        if (!b) { const i = [...document.querySelectorAll('.site-nav .sn-mark img')].find(e => e.getBoundingClientRect().width > 0); window.__logo = i ? { complete: i.complete, w: i.naturalWidth } : null; return; }
        requestAnimationFrame(f); })(); }); });
    await p.goto(B + '/?splash=1', { waitUntil: 'commit' });
    await p.waitForTimeout(5500);
    const L = await p.evaluate(() => window.__logo);
    ok(L && L.complete && L.w > 0, 'slow logo: the bar logo is loaded when the splash leaves ' + JSON.stringify(L));
    await p.close();
  }
  await b.close();
  console.log(fails ? `RESULT: ${fails} failed` : 'RESULT: all passed'); process.exit(fails ? 1 : 0);
})();
