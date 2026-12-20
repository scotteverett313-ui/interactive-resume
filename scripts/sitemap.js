/* Makes public/sitemap.xml (SEO pass, Dec 20).

   It opens a local copy of the built site, follows every link from Home outward, and lists each page it lands on.
   Run it again whenever pages are added, parked or moved:

     npm run build && npx serve -s build -l 4173 &
     NODE_PATH=$(npm root -g) node scripts/sitemap.js

   It uses Playwright from the machine, not a site dependency (like services-pdf.js). */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const LOCAL = process.env.SITE || 'http://localhost:4173';
const LIVE = 'https://scotteverett.design';
/* files and forms that aren't pages */
const SKIP = /\.(pdf|png|jpe?g|webp|svg|ico|xml|txt)$/i;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const seen = new Set(), queue = ['/'], pages = [];
  while (queue.length) {
    const at = queue.shift();
    if (seen.has(at)) continue;
    seen.add(at);
    await page.goto(LOCAL + at + (at === '/' ? '?splash=0' : ''), { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    /* where the site actually settled (a parked or moved address lands somewhere else) */
    const landed = new URL(page.url()).pathname.replace(/\/+$/, '') || '/';
    if (landed !== at) { seen.add(landed); if (!pages.includes(landed)) queue.unshift(landed); continue; }
    if (!pages.includes(at)) pages.push(at);
    const links = await page.evaluate(() => [...document.querySelectorAll('a[href^="/"]')].map(a => a.getAttribute('href').split(/[?#]/)[0]));
    links.forEach(h => { h = h.replace(/\/+$/, '') || '/'; if (!SKIP.test(h) && !seen.has(h)) queue.push(h); });
    /* some pages open from buttons, not links: the cards on Just the work, and a page's own pages
       ("Secretary of State →" under Civilla). Click each one and note where it goes. */
    const BTN = '.wg-card, button';
    const targets = await page.evaluate(sel => [...document.querySelectorAll(sel)]
      .map((b, i) => ({ i, card: b.classList.contains('wg-card'), t: b.textContent.trim() }))
      .filter(b => b.card || (/ →$/.test(b.t) && !/Start something|Let.s talk|Back/.test(b.t))), BTN);
    for (const t of targets) {
      await page.goto(LOCAL + at, { waitUntil: 'networkidle' });
      await page.waitForTimeout(500);
      await page.locator(BTN).nth(t.i).click().catch(() => {});
      await page.waitForTimeout(900);
      const went = new URL(page.url()).pathname.replace(/\/+$/, '') || '/';
      if (!SKIP.test(went) && !seen.has(went) && !queue.includes(went)) queue.push(went);
    }
  }
  await browser.close();
  /* the pages people navigate to without a plain link (the Start something form, Services) */
  ['/services', '/start', '/the-work'].forEach(p => { if (!pages.includes(p)) pages.push(p); });
  const today = new Date().toISOString().slice(0, 10);
  const rank = p => p === '/' ? '1.0' : ['/the-work', '/services', '/about', '/start'].includes(p) ? '0.8' : '0.6';
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages.sort((a, b) => (a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b)))
      .map(p => `  <url><loc>${LIVE}${p === '/' ? '/' : p}</loc><lastmod>${today}</lastmod><priority>${rank(p)}</priority></url>`).join('\n') +
    '\n</urlset>\n';
  fs.writeFileSync(path.join(__dirname, '..', 'public', 'sitemap.xml'), xml);
  console.log(pages.length + ' pages written to public/sitemap.xml');
  console.log(pages.join('\n'));
})();
