import React, { useEffect, useRef } from 'react';

/* The site background: a "neural" fabric drawn in the ink color on the page's ground, fixed behind the front door,
   the map and the hub levels (Scott's pick, Nov 30). Two copies of one drawing sit on top of each other: a sharp
   one, and a blurred one.

     Focus  the blurred copy fades 0 → .92 → 0 over FABRIC.focusLoop seconds, and the sharp one fades the other way,
            so the fabric slides in and out of focus
     Pulse  the whole layer scales 1 → FABRIC.pulse → 1 over FABRIC.pulseLoop seconds. The two loops have different
            lengths on purpose, so it never quite repeats

   Both are CSS animations of opacity and transform (brain.css, "the fabric"), which the browser runs off the main
   thread: nothing redraws while it plays. It is drawn again only when the ink color changes (light / dark) or the
   screen gets more than FABRIC.redrawAfter pixels wider or narrower. With reduced motion it is the sharp copy, still.

   On a phone it is drawn at half size and scaled up (the grain hides it), and on a big screen the drawing is
   capped at FABRIC.maxPixels, so it always draws fast.

   The pattern itself is draw() below. It is a stand-in written from Scott's description (grainy strands between
   cells, darker hubs where they meet, seed 7) until brain-background-reference.html arrives: swap its body for the
   reference's "neural" drawing and everything around it stays. */

export var FABRIC = {
  seed: 7,
  /* Strength: the whole layer's opacity */
  strength: .65,
  /* Focus: the blur on the blurred copy, in screen pixels; its top opacity; the loop, in seconds */
  blur: 7, focusTop: .92, focusLoop: 12.4,
  /* Pulse: how big the layer grows, and the loop, in seconds */
  pulse: 1.021, pulseLoop: 8.8,
  /* the map's faint constellation lines: on over the fabric, or off ([Scott: both shown, which one?]) */
  constellations: true,
  /* redraw only when the width changes by more than this */
  redrawAfter: 80,
  /* the drawing size: half size on a phone, and never more pixels than this */
  phoneScale: .5, maxPixels: 2200000
};

/* a small seeded random number generator (mulberry32), so the fabric is the same on every visit */
function rng(seed){
  var a = seed >>> 0;
  return function(){
    a = (a + 0x6D2B79F5) >>> 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* the pattern, into a buffer of coverage (0 to 1 per pixel). w and h are the drawing's size in its own pixels,
   s is its scale against the screen (1, or .5 on a phone), so the pattern looks the same size everywhere */
function draw(cover, w, h, s, seed){
  var R = rng(seed);
  /* a normal-ish random number (the sum of three), for the scatter of the grain around a line */
  function gauss(){ return (R() + R() + R() - 1.5) / .75; }
  function dot(x, y, a){
    var xi = x | 0, yi = y | 0;
    if (xi < 0 || yi < 0 || xi >= w || yi >= h) return;
    var i = yi * w + xi, c = cover[i];
    cover[i] = c + a * (1 - c);
  }

  /* the cells: points on a loose grid, a cell wider than the screen on every side so strands run off the edges */
  var g = 150 * s, cols = Math.ceil(w / g) + 3, rows = Math.ceil(h / g) + 3, pts = [];
  for (var r = 0; r < rows; r++){
    for (var c = 0; c < cols; c++){
      pts.push({ x:(c - 1 + .5 + (R() - .5) * .8) * g, y:(r - 1 + .5 + (R() - .5) * .8) * g, hub:.6 + R() * .8 });
    }
  }
  var at = function(c, r){ return c < 0 || r < 0 || c >= cols || r >= rows ? null : pts[r * cols + c]; };

  /* a strand: a few grainy fibres on a gentle curve from p to q, thick where they meet a hub and thin in between */
  function strand(p, q){
    var dx = q.x - p.x, dy = q.y - p.y, len = Math.sqrt(dx * dx + dy * dy);
    if (!len) return;
    var nx = -dy / len, ny = dx / len, fibres = 2 + (R() * 3 | 0);
    for (var f = 0; f < fibres; f++){
      var bend = (R() - .5) * .5 * len, off = (R() - .5) * 6 * s;
      var cx = (p.x + q.x) / 2 + nx * bend, cy = (p.y + q.y) / 2 + ny * bend;
      var steps = Math.ceil(len / (.8 * s)), strength = .05 + R() * .07;
      for (var k = 0; k <= steps; k++){
        var t = k / steps, u = 1 - t;
        var x = u * u * p.x + 2 * u * t * cx + t * t * q.x + nx * off;
        var y = u * u * p.y + 2 * u * t * cy + t * t * q.y + ny * off;
        var ends = 1 - Math.sin(Math.PI * t);
        var spread = (.7 + 2.2 * ends) * s, a = strength * (.55 + .9 * ends);
        for (var d = 0; d < 2; d++){
          if (R() < .3) continue; /* the grain: gaps along the fibre */
          var o = gauss() * spread;
          dot(x + nx * o, y + ny * o, a);
        }
      }
    }
  }

  /* the strands: each cell reaches right, down, and one way diagonally, most of the time */
  for (r = 0; r < rows; r++){
    for (c = 0; c < cols; c++){
      var p = at(c, r), q;
      if ((q = at(c + 1, r)) && R() < .85) strand(p, q);
      if ((q = at(c, r + 1)) && R() < .85) strand(p, q);
      if ((q = R() < .5 ? at(c + 1, r + 1) : at(c - 1, r + 1)) && R() < .6) strand(p, q);
    }
  }

  /* the hubs: a dense, dark knot of grain where the strands meet */
  pts.forEach(function(p){
    var rad = (5 + 9 * p.hub) * s, n = Math.ceil(rad * rad * 2.4);
    for (var i = 0; i < n; i++){
      var ang = R() * Math.PI * 2, dist = Math.abs(gauss()) * rad * .55;
      dot(p.x + Math.cos(ang) * dist, p.y + Math.sin(ang) * dist, .09 + .08 * p.hub);
    }
  });

  /* a light dust of grain over everything, so the ground between the strands is not flat */
  var dust = Math.ceil(w * h * .035);
  for (var j = 0; j < dust; j++) dot(R() * w, R() * h, .05 + R() * .06);
}

/* "#222A2A" → [34, 42, 42] */
function rgbOf(hex){
  var v = parseInt(hex.replace('#', ''), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

export default function Fabric({ ink, reduce }){
  var sharpRef = useRef(null), blurRef = useRef(null), drawnRef = useRef({ w:0, h:0, ink:null });

  useEffect(function(){
    var sharp = sharpRef.current, blur = blurRef.current;
    function paint(){
      var vw = window.innerWidth, vh = Math.max(window.innerHeight, document.documentElement.clientHeight);
      var phone = Math.min(vw, vh) < 600;
      var s = phone ? FABRIC.phoneScale : 1;
      if (vw * vh * s * s > FABRIC.maxPixels) s = Math.sqrt(FABRIC.maxPixels / (vw * vh));
      var w = Math.max(1, Math.round(vw * s)), h = Math.max(1, Math.round(vh * s));
      sharp.width = w; sharp.height = h;
      var ctx = sharp.getContext('2d'), cover = new Float32Array(w * h);
      draw(cover, w, h, s, FABRIC.seed);
      var img = ctx.createImageData(w, h), px = img.data, rgb = rgbOf(ink);
      for (var i = 0, n = w * h; i < n; i++){
        var o = i * 4;
        px[o] = rgb[0]; px[o + 1] = rgb[1]; px[o + 2] = rgb[2];
        px[o + 3] = Math.min(255, cover[i] * 255) | 0;
      }
      ctx.putImageData(img, 0, 0);

      /* the blurred copy, baked once. Canvas filters where the browser has them; elsewhere a shrink-and-grow,
         which blurs about as much */
      blur.width = w; blur.height = h;
      var bctx = blur.getContext('2d'), px7 = FABRIC.blur * s;
      bctx.clearRect(0, 0, w, h);
      if (typeof bctx.filter === 'string'){
        bctx.filter = 'blur(' + px7.toFixed(2) + 'px)';
        bctx.drawImage(sharp, 0, 0);
        bctx.filter = 'none';
      } else {
        var k = Math.max(2, Math.round(px7)), small = document.createElement('canvas');
        small.width = Math.max(1, Math.round(w / k)); small.height = Math.max(1, Math.round(h / k));
        var sctx = small.getContext('2d');
        sctx.imageSmoothingQuality = 'high';
        sctx.drawImage(sharp, 0, 0, small.width, small.height);
        bctx.imageSmoothingQuality = 'high';
        bctx.drawImage(small, 0, 0, w, h);
      }
      drawnRef.current = { w:vw, h:vh, ink:ink };
    }
    paint();
    /* a real resize only: the width moving by more than redrawAfter (a phone's address bar coming and going changes
       only the height, and the drawing just covers the new size) */
    function onResize(){
      if (Math.abs(window.innerWidth - drawnRef.current.w) > FABRIC.redrawAfter) paint();
    }
    window.addEventListener('resize', onResize);
    return function(){ window.removeEventListener('resize', onResize); };
  }, [ink]);

  return (
    <div id="fabric" className={reduce ? 'still' : undefined} aria-hidden="true"
      style={{ opacity:FABRIC.strength, '--fab-focus':FABRIC.focusTop, '--fab-focus-loop':FABRIC.focusLoop + 's',
        '--fab-pulse':FABRIC.pulse, '--fab-pulse-loop':FABRIC.pulseLoop + 's' }}>
      <canvas className="fab-sharp" ref={sharpRef} />
      <canvas className="fab-blur" ref={blurRef} />
    </div>
  );
}
