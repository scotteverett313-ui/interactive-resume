// Splash check, Task 2: LogoSplash.js takes the frame over and hands the SE off into the menu bar.
// Home scrolls inside #frontDoor, not the document, so scroll is read from both.
// Build, serve (npx serve -s build -l 4173), then: node scripts/splash-checks/boot2.js
const { chromium } = require('playwright');
const B = 'http://localhost:4173';
// where the SE sits inside the menu bar's horizontal logo (measured from Scott's file)
const SE = { r: 0.3102, t: 0.0195, b: 0.9805 };
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
function watch(){ // runs in the page: the last .seb-se rect before #seBoot leaves, the time it left, scroll while up
  window.__w = { last: null, gone: null, maxScroll: 0 };
  const t0 = performance.now();
  (function f(){
    const b = document.getElementById('seBoot');
    if (!b){ window.__w.gone = performance.now() - t0; return; }
    const r = b.querySelector('.seb-se').getBoundingClientRect();
    window.__w.last = { x: r.left, y: r.top, w: r.width, h: r.height };
    const fd = document.getElementById('frontDoor');
    window.__w.maxScroll = Math.max(window.__w.maxScroll, document.scrollingElement.scrollTop, fd ? fd.scrollTop : 0);
    requestAnimationFrame(f);
  })();
}
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[1440, 900], [390, 844], [320, 640]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.addInitScript(watch.toString() + ';document.addEventListener("DOMContentLoaded",watch);');
    await p.goto(B + '/?splash=1', { waitUntil: 'domcontentloaded' });
    await p.mouse.move(w / 2, h / 2); // no click: just a pointer present
    await p.waitForTimeout(2600);
    const st = await p.evaluate(() => window.__w);
    ok(st.gone !== null && st.gone <= 2600, `${w}: #seBoot removed by 2600ms (gone at ${st.gone && Math.round(st.gone)}ms)`);
    const nav = await p.evaluate(() => { const i = [...document.querySelectorAll('.site-nav .sn-mark img')].find(e => e.getBoundingClientRect().width > 0); const r = i.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
    const want = { x: nav.x, y: nav.y + SE.t * nav.h, w: SE.r * nav.w, h: (SE.b - SE.t) * nav.h };
    const L = st.last || { x: -1e3, y: -1e3, w: 0, h: 0 };
    const d = Math.max(Math.abs(L.x - want.x), Math.abs(L.y - want.y), Math.abs(L.x + L.w - want.x - want.w), Math.abs(L.y + L.h - want.y - want.h));
    ok(st.maxScroll === 0, `${w}: page stays at the top while the splash is up`);
    ok(d <= 3, `${w}: SE lands on the bar's SE (off by ${d.toFixed(1)}px)`);
    ok(await p.evaluate(() => !document.documentElement.classList.contains('se-booting')), `${w}: se-booting removed, page can scroll`);
    await p.mouse.move(w / 2, h / 2); await p.mouse.wheel(0, 500); await p.waitForTimeout(400);
    ok((await p.evaluate(() => document.getElementById('frontDoor').scrollTop)) > 0, `${w}: Home scrolls after (wheel)`);
    await p.close();
  }
  { // skip: a click at 300ms ends it by 1100ms
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await p.addInitScript(watch.toString() + ';document.addEventListener("DOMContentLoaded",watch);');
    await p.goto(B + '/?splash=1', { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(300); await p.mouse.click(700, 450);
    await p.waitForTimeout(800);
    const st = await p.evaluate(() => window.__w);
    ok(st.gone !== null && st.gone <= 1100, `skip: click at 300ms, removed by 1100ms (gone at ${st.gone && Math.round(st.gone)}ms)`);
    ok(await p.evaluate(() => location.pathname === '/'), 'skip: the click did not navigate anywhere');
    await p.close();
  }
  { // a wheel during the splash skips it and does not scroll Home underneath
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await p.addInitScript(watch.toString() + ';document.addEventListener("DOMContentLoaded",watch);');
    await p.goto(B + '/?splash=1', { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(500); await p.mouse.move(700, 450);
    for (let i = 0; i < 6; i++) { await p.mouse.wheel(0, 300); await p.waitForTimeout(60); }
    await p.waitForTimeout(900);
    const st = await p.evaluate(() => window.__w);
    ok(st.gone !== null, 'wheel: skipped and removed');
    ok(st.maxScroll === 0, `wheel: Home did not scroll under the splash (max ${st.maxScroll})`);
    await p.close();
  }
  await b.close();
  console.log(fails ? `RESULT: ${fails} failed` : 'RESULT: all passed'); process.exit(fails ? 1 : 0);
})();
