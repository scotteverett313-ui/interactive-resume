/* The "neural" fabric drawing from Scott's background study (brain-background-reference.html), ported as is, except
   that the cells are kept in an array instead of an object keyed by name (the same points, the same result, faster).
   No page access here: it runs in a worker (fabric.worker.js), or on the page if workers are not available. */


/* seeded random (xorshift) and value noise */
export function rng(seed){ var s = seed >>> 0 || 1; return function(){ s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }
function hash(x, y, s){ var h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function sm(t){ return t * t * (3 - 2 * t); }
function noise(x, y, s){
  var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = sm(xf), v = sm(yf);
  var a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, s){ var t = 0, a = .5, f = 1; for (var i = 0; i < 4; i++){ t += a * noise(x * f, y * f, s + i * 17); f *= 2; a *= .5; } return t; }

/* jittered points, with a denser cluster somewhere near the middle */
function points(w, h, size, seed){
  var r = rng(seed), cs = size, gw = Math.ceil(w / cs) + 2, gh = Math.ceil(h / cs) + 2, cx = w * (.25 + .5 * r()), cy = h * (.3 + .4 * r());
  /* the study keeps the cells in an object keyed "i,j"; an array indexed by cell is the same, much faster */
  var cols = gw + 1, map = new Array(cols * (gh + 1));
  for (var j = -1; j < gh; j++){
    for (var i = -1; i < gw; i++){
      var pts = [];
      var px = (i + .15 + .7 * r()) * cs, py = (j + .15 + .7 * r()) * cs;
      pts.push([px, py]);
      var dd = Math.hypot(px - cx, py - cy) / (Math.min(w, h) * .33);
      if (dd < 1){ var extra = Math.round((1 - dd) * 1.6); for (var k = 0; k < extra; k++) pts.push([(i + r()) * cs, (j + r()) * cs]); }
      map[(j + 1) * cols + (i + 1)] = pts;
    }
  }
  return { cs:cs, map:map, cols:cols, gw:gw, gh:gh };
}
/* the distances to the three nearest points */
function near(P, x, y){
  var cs = P.cs, ci = Math.floor(x / cs), cj = Math.floor(y / cs), d1 = 1e9, d2 = 1e9, d3 = 1e9;
  for (var j = cj - 2; j <= cj + 2; j++) for (var i = ci - 2; i <= ci + 2; i++){
    if (i < -1 || j < -1 || i >= P.gw || j >= P.gh) continue;
    var a = P.map[(j + 1) * P.cols + (i + 1)];
    for (var k = 0; k < a.length; k++){
      var dx = a[k][0] - x, dy = a[k][1] - y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < d1){ d3 = d2; d2 = d1; d1 = d; } else if (d < d2){ d3 = d2; d2 = d; } else if (d < d3) d3 = d;
    }
  }
  return [d1, d2, d3];
}

/* the "neural" pattern at w × h, in the ink color: the pixels, four bytes each */
export function neuralPixels(w, h, ink, seed){
  var D = new Uint8ClampedArray(w * h * 4), R = rng(seed * 31 + 1);
  var unit = Math.max(w, h), size = unit * .13, P = points(w, h, size, seed);
  var ws = 1 / (unit * .18), wamp = size * .55;
  for (var py = 0; py < h; py++){
    for (var px = 0; px < w; px++){
      var qx = px + (fbm(px * ws, py * ws, seed + 3) - .5) * wamp * 2, qy = py + (fbm(px * ws + 7, py * ws + 3, seed + 8) - .5) * wamp * 2;
      var d = near(P, qx, qy), e = (d[1] - d[0]) / size, j3 = (d[2] - d[0]) / size;
      var dens = Math.exp(-e / .055) * .95 + Math.exp(-j3 / .1) * 1.15;
      dens = Math.min(1, dens) * (.55 + .45 * fbm(px * ws * 3, py * ws * 3, seed + 20));
      var a = R() < Math.pow(Math.min(1, dens), 1.1) ? 1 : (R() < .006 ? .6 : 0);
      var o = (py * w + px) * 4; D[o] = ink[0]; D[o + 1] = ink[1]; D[o + 2] = ink[2]; D[o + 3] = Math.round(a * 255);
    }
  }
  return D;
}
