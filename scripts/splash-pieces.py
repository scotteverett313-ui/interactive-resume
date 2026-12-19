"""Cut the splash's logo pieces from Scott's stacked black logo (Dec 19).

  python3 scripts/splash-pieces.py <SEDesign-Logo-Blk-Stacked.png>

Writes public/brand/splash-s.webp, splash-e.webp (each on the full SE canvas, so they line up when stacked)
and splash-design.webp, and prints their sizes. The S/E cut follows the slash: the E's left edge."""
import sys, numpy as np
from PIL import Image

src = Image.open(sys.argv[1]).convert('RGBA')
src = src.crop(src.getbbox())
a = np.array(src)[:, :, 3]
rows = np.where(a.max(axis=1) > 0)[0]
# the gap between SE and DESIGN: the first run of empty rows
gap = next(y for y in range(1, a.shape[0]) if a[y].max() == 0 and a[y - 1].max() > 0)
gap_end = next(y for y in range(gap, a.shape[0]) if a[y].max() > 0)
se, de = src.crop((0, 0, src.width, gap)), src.crop((0, gap_end, src.width, src.height))
se, de = se.crop(se.getbbox()), de.crop(de.getbbox())
sa = np.array(se)[:, :, 3]
h, w = sa.shape
# the E's top bar starts where the S's top ends: on the top rows, the rightmost run is the E.
def runs(row):
    on = np.where(row > 128)[0]
    if not len(on): return []
    br = np.where(np.diff(on) > 1)[0]
    starts = np.r_[on[0], on[br + 1]]; ends = np.r_[on[br], on[-1]]
    return list(zip(starts, ends))
# Fit the E's left edge (the slash) on the rows where the S and the E are apart: there the rightmost run is
# the E. Rows where only one letter exists, or where they touch, are skipped (one run only).
pts = []
for y in range(h):
    r = runs(sa[y])
    if len(r) >= 2 and r[-1][1] >= w * 0.9: pts.append((y, r[-1][0]))
ys_, xs_ = np.array([p[0] for p in pts]), np.array([p[1] for p in pts])
slope, x_at0 = np.polyfit(ys_, xs_, 1)
resid = np.abs(xs_ - (x_at0 + slope * ys_))
keep = resid < 3
slope, x_at0 = np.polyfit(ys_[keep], xs_[keep], 1)
x_top, y0, x_bot, yb = x_at0, 0, x_at0 + slope * (h - 1), h - 1
print('gap', gap, gap_end, 'SE', se.size, 'fit rows', int(keep.sum()), 'of', len(pts), 'line x', round(x_top,1), '->', round(x_bot,1))
ys, xs = np.mgrid[0:h, 0:w]
line_x = x_at0 + ys * slope
right = xs >= line_x - 2.5  # the E keeps its own soft edge
arr = np.array(se)
S = arr.copy(); S[right, 3] = 0
E = arr.copy(); E[~right, 3] = 0
W = 680  # 2x a 340px logo
scale = W / w
def out(img, name):
    im = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    im.save('public/brand/' + name, quality=90, method=6); print(name, im.size)
import os; os.makedirs('public/brand', exist_ok=True)
out(Image.fromarray(S), 'splash-s.webp'); out(Image.fromarray(E), 'splash-e.webp'); out(de, 'splash-design.webp')
print('design-width-ratio', round(de.width / w, 4), 'gap-ratio', round((gap_end - gap) / w, 4))

# put the pieces into public/index.html as data URIs, so they paint with the first frame (no wait on a request)
import base64, re
html = open('public/index.html').read()
for cls, name in (('seb-s', 'splash-s.webp'), ('seb-e', 'splash-e.webp'), ('seb-d', 'splash-design.webp')):
    uri = 'data:image/webp;base64,' + base64.b64encode(open('public/brand/' + name, 'rb').read()).decode()
    html, n = re.subn(r'(class="%s" alt="" src=")[^"]*(")' % cls, lambda m: m.group(1) + uri + m.group(2), html)
    assert n == 1, cls
open('public/index.html', 'w').write(html)
print('index.html', len(html), 'bytes')
