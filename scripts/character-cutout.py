"""Cut Scott's drawn character poses out of their flat cream background (Dec 20).

The drawings sit on cream with thick black outlines. Every patch of cream that touches the picture's edge, plus any
closed-in patch bigger than a speck (between an arm and the body, say), turns transparent. White inside the outlines
(shirt, shoes) stays, because it is cooler than the cream. The edge is softened by a pixel so the outline does not
look cut with scissors. Each pose is trimmed to the drawing and written twice:
  <name>.webp      trimmed close
  <name>-pad.webp  with room around it (3%), for the places that draw a white sticker edge with drop-shadows
Run: python3 scripts/character-cutout.py <drawing.png> <src/brain/art/scott-name>
Needs only Pillow and numpy. Vector versions with their own transparent background will not need this."""
import sys
from PIL import Image, ImageFilter
import numpy as np

POCKET = 150   # a closed-in patch of cream at least this many pixels is background (gaps between locks, arm and body)


def regions(mask):
    """Label the 4-connected regions of a boolean mask, row run by row run (fast without scipy).
    Returns per-pixel labels (0 = not in mask), the size of each label, and whether it touches the edge."""
    H, W = mask.shape
    parent = []
    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]; i = parent[i]
        return i
    runs = []          # (row, start, end, id)
    prev = []
    for y in range(H):
        row = mask[y].astype(np.int8)
        d = np.diff(np.concatenate(([0], row, [0])))
        starts, ends = np.flatnonzero(d == 1), np.flatnonzero(d == -1)
        cur = []
        j = 0
        for s, e in zip(starts, ends):
            rid = len(parent); parent.append(rid)
            while j < len(prev) and prev[j][1] <= s: j += 1
            k = j
            while k < len(prev) and prev[k][0] < e:
                a, b = find(prev[k][2]), find(rid)
                if a != b: parent[b] = a
                k += 1
            cur.append((s, e, rid)); runs.append((y, s, e, rid))
        prev = cur
    roots = np.array([find(i) for i in range(len(parent))], dtype=np.int64)
    size = {}; edge = set()
    for y, s, e, rid in runs:
        r = roots[rid]; size[r] = size.get(r, 0) + (e - s)
        if y == 0 or y == H - 1 or s == 0 or e == W: edge.add(r)
    return runs, roots, size, edge


def main(src, out):
    im = Image.open(src).convert('RGB'); a = np.asarray(im).astype(int)
    cream = np.median(np.array([a[4, 4], a[4, -5], a[-5, 4], a[-5, -5]]), axis=0)
    dist = np.abs(a - cream).sum(axis=2)
    creamish = (dist < 42) & (a[:, :, 2] < a[:, :, 0] - 12)   # warm, not the cool white of the shirt or shoes
    runs, roots, size, edge = regions(creamish)
    bg = np.zeros(creamish.shape, bool)
    for y, s, e, rid in runs:
        r = roots[rid]
        if r in edge or size[r] >= POCKET: bg[y, s:e] = True
    # take in the half-blended ring between the cream and the black outline too
    grown = np.asarray(Image.fromarray(np.where(bg, 255, 0).astype('uint8')).filter(ImageFilter.MaxFilter(5))) > 0
    bg |= grown & (dist < 120) & (a.sum(axis=2) > 330)
    alpha = Image.fromarray(np.where(bg, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.8))
    rgba = im.convert('RGBA'); rgba.putalpha(alpha)
    rgba = rgba.crop(alpha.point(lambda v: 255 if v > 8 else 0).getbbox())
    rgba.save(out + '.webp', 'WEBP', quality=90, method=6)
    p = round(max(rgba.size) * 0.03)
    pad = Image.new('RGBA', (rgba.width + 2 * p, rgba.height + 2 * p), (0, 0, 0, 0)); pad.alpha_composite(rgba, (p, p))
    pad.save(out + '-pad.webp', 'WEBP', quality=90, method=6)
    print(out, rgba.size, pad.size)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
