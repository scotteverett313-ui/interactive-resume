/* Makes public/se-design-services.pdf, the Services page's download, from the same words as the page
   (src/brain/services.json, the What I make lines in src/brain/content.js, the email in src/emailConfig.js).
   Run it again whenever those change:   node scripts/services-pdf.js
   It needs Playwright with Chromium, which is not one of the site's packages (the site never loads it): run it
   where Playwright is installed, e.g. a Claude Code session. */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const S = JSON.parse(fs.readFileSync(path.join(root, 'src/brain/services.json'), 'utf8'));
const content = fs.readFileSync(path.join(root, 'src/brain/content.js'), 'utf8');
const email = (fs.readFileSync(path.join(root, 'src/emailConfig.js'), 'utf8').match(/CONTACT_EMAIL\s*=\s*['"]([^'"]+)['"]/) || [])[1] || '';
/* the What I make tiles: their name and short line */
const areas = [];
content.replace(/\{\s*name:'([^']+)',[^}]*?desc:'([^']+)'\s*\}/g, function(_, name, desc){ areas.push({ name, desc }); });

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const colors = { teal:'#087E8B', blue:'#0066FF', orange:'#F7770D', aqua:'#4FBBBC', coral:'#F95738' };

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@125,900&display=swap" rel="stylesheet">
<style>
  @page{size:Letter;margin:0}
  *{box-sizing:border-box}
  body{margin:0;font-family:Inter,sans-serif;color:#28282A;background:#FFF7E3;font-size:11.5pt;line-height:1.45;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .page{width:8.5in;min-height:11in;padding:.55in .6in .5in;position:relative;
    background-image:radial-gradient(rgba(40,40,42,.10) 1.2px,transparent 1.4px);background-size:16px 16px}
  .h{font-family:Archivo,sans-serif;font-weight:900;font-stretch:125%;font-variation-settings:'wdth' 125;text-transform:uppercase;letter-spacing:-.01em;line-height:.95;margin:0}
  .top{display:flex;justify-content:space-between;align-items:center;background:#F2C031;border:3px solid #28282A;border-radius:16px;box-shadow:5px 5px 0 #28282A;padding:14px 20px}
  .mark{font-family:Archivo,sans-serif;font-weight:900;font-stretch:125%;font-variation-settings:'wdth' 125;font-size:16pt}
  .site{font-weight:700;font-size:10pt}
  h1.h{font-size:44pt;margin-top:.32in}
  .lede{font-size:14pt;font-weight:600;max-width:5.6in;margin:10px 0 0}
  h2.h{font-size:18pt;margin-top:.3in}
  .note{margin:6px 0 0}
  .packs{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:14px}
  .pack{background:#fff;border:3px solid #28282A;border-radius:14px;box-shadow:4px 4px 0 #28282A;overflow:hidden;display:flex;flex-direction:column}
  .pack .t{padding:12px 14px;color:#fff;border-bottom:3px solid #28282A}
  .pack .t .h{font-size:12.5pt}
  .pack .for{margin:4px 0 0;font-weight:600;font-size:10pt}
  .facts{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px 14px 4px}
  .facts b{display:block;font-size:8pt;text-transform:uppercase;letter-spacing:.06em;color:#55555A}
  .facts span{font-family:Archivo,sans-serif;font-weight:900;font-stretch:125%;font-variation-settings:'wdth' 125;font-size:12pt}
  .pack ul{margin:6px 0 14px;padding:0 14px;list-style:none}
  .pack li{padding-left:18px;position:relative;margin-top:4px;font-size:10pt}
  .pack li::before{content:'✓';position:absolute;left:0;font-weight:900;color:#087E8B}
  .areas{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-top:12px}
  .area{border:3px solid #28282A;border-radius:12px;padding:10px;color:#fff;box-shadow:3px 3px 0 #28282A}
  .area .h{font-size:9.5pt;line-height:1.05}
  .area p{margin:6px 0 0;font-size:9pt;font-weight:600}
  .end{margin-top:.32in;background:#F95738;color:#fff;border:3px solid #28282A;border-radius:16px;box-shadow:5px 5px 0 #28282A;padding:16px 20px;display:flex;justify-content:space-between;align-items:center;gap:20px}
  .end .h{color:#28282A;font-size:18pt}
  .end p{margin:4px 0 0;font-weight:600}
  .end .how{text-align:right;font-weight:700}
</style></head><body><div class="page">
  <div class="top"><span class="mark">SE|DESIGN</span><span class="site">scotteverett.design</span></div>
  <h1 class="h">${esc(S.title)}</h1>
  <p class="lede">${esc(S.lede)}</p>
  <h2 class="h">${esc(S.packagesTitle)}</h2>
  <p class="note">${esc(S.packagesNote)}</p>
  <div class="packs">
    ${S.packages.map((p) => `<div class="pack">
      <div class="t" style="background:${colors[p.color] || '#087E8B'}${p.color === 'orange' ? ';color:#28282A' : ''}"><p class="h">${esc(p.name)}</p><p class="for">${esc(p.for)}</p></div>
      <div class="facts"><div><b>Price</b><span>${esc(p.price)}</span></div><div><b>Timeline</b><span>${esc(p.time)}</span></div></div>
      <ul>${p.includes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    </div>`).join('')}
  </div>
  <h2 class="h">${esc(S.areasTitle)}</h2>
  <div class="areas">
    ${areas.map((a, i) => `<div class="area" style="background:${Object.values(colors)[i % 5]}${i === 2 || i === 3 ? ';color:#28282A' : ''}"><p class="h">${esc(a.name)}</p><p>${esc(a.desc)}</p></div>`).join('')}
  </div>
  <div class="end">
    <div><p class="h">${esc(S.notSure.title)}</p><p>${esc(S.notSure.line)}</p></div>
    <div class="how">Start something at<br>scotteverett.design/start<br>${esc(email)}</div>
  </div>
</div></body></html>`;

(async function(){
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil:'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(root, 'public/se-design-services.pdf');
  await page.pdf({ path:out, format:'Letter', printBackground:true, pageRanges:'1' });
  await browser.close();
  console.log('wrote', path.relative(root, out), areas.length + ' areas,', S.packages.length + ' packages');
})();
