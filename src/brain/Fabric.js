import React, { useEffect, useRef, useState } from 'react';
import { neuralPixels } from './fabricDraw';

/* The site background: the "neural" fabric from Scott's background study (brain-background-reference.html), fixed
   behind the front door, the map and the hub levels. Grainy strands between cells, darker hubs where they meet,
   drawn in the ink color on the page's ground. Two copies of one drawing sit on top of each other: a sharp one, and
   a blurred one over it.

     Focus  the blurred copy fades 0 → .92 → 0 over FABRIC.focusLoop seconds (holding at the top a moment), so the
            fabric slides out of focus and back
     Pulse  the whole layer scales 1 → FABRIC.pulse → 1 over FABRIC.pulseLoop seconds. The two loops have different
            lengths on purpose, so it never quite repeats

   Both are CSS animations of opacity and transform (brain.css, "the fabric"), which the browser runs off the main
   thread: nothing redraws while it plays. It is drawn again only when the ink color changes (light / dark) or the
   screen gets more than FABRIC.redrawAfter pixels wider or narrower. With reduced motion it is the sharp copy, still.

   Scott's settings in the study were Neural, seed 7, Focus 6, Pulse 3, Speed 7, Strength 65. In the study's terms:
   blur = 2.5 + Focus × .75 = 7px; loops (11 − Speed) × 3.1 = 12.4s and (11 − Speed) × 2.2 = 8.8s; pulse 1 + Pulse × .007
   = 1.021; Strength is the layer's opacity. draw() below is the study's "neural" drawing, ported as is: it works out
   the pattern at half size and scales it up smoothly, and on a phone the half-size drawing is also capped at
   FABRIC.maxPixels so it always draws fast. */

export var FABRIC = {
  seed: 7,
  /* Strength: the whole layer's opacity. 65 in the study; lighter on the cream ground (Scott, Nov 30) */
  strength: { light:.45, dark:.65 },
  /* Focus: the blur on the blurred copy, in screen pixels; its top opacity; the loop, in seconds */
  blur: 7, focusTop: .92, focusLoop: 12.4,
  /* Pulse: how big the layer grows, and the loop, in seconds */
  pulse: 1.021, pulseLoop: 8.8,
  /* the map's faint constellation lines over the fabric: off (Scott, Nov 30; parked, not deleted) */
  constellations: false,
  /* redraw only when the width changes by more than this */
  redrawAfter: 80,
  /* the drawing: device pixels up to this many per screen pixel; worked out at this fraction of that size; and on a
     phone, never more pixels than this for the worked-out drawing */
  maxDpr: 1.5, quality: .5, maxPixels: 180000
};

/* The finished sharp drawing, as a picture address, for anything that wants to lay a piece of the fabric over
   itself (the holes on Home put it over their rims). Made once per drawing, off the page's main thread (toBlob) */
var shared = { url:null, listeners:[] };
function share(canvas){
  if (!canvas.toBlob) return;
  canvas.toBlob(function(b){
    if (!b) return;
    var old = shared.url;
    shared.url = URL.createObjectURL(b);
    shared.listeners.forEach(function(f){ f(shared.url); });
    if (old) setTimeout(function(){ URL.revokeObjectURL(old); }, 2000);
  });
}
export function useFabricURL(){
  var [url, setUrl] = useState(shared.url);
  useEffect(function(){
    shared.listeners.push(setUrl);
    if (shared.url !== url) setUrl(shared.url);
    return function(){ shared.listeners = shared.listeners.filter(function(f){ return f !== setUrl; }); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return url;
}

/* "#222A2A" → [34, 42, 42] */
function rgbOf(hex){
  var v = parseInt(hex.replace('#', ''), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

export default function Fabric({ ink, scheme, reduce }){
  var sharpRef = useRef(null), blurRef = useRef(null), lastWRef = useRef(0);

  useEffect(function(){
    var sharp = sharpRef.current, blur = blurRef.current, timer = 0, asked = 0, size = null, worker = null;
    /* the drawing is worked out in a worker, so the page never stalls; without workers, here */
    try { worker = new Worker(new URL('./fabric.worker.js', import.meta.url)); } catch (e) { worker = null; }

    function ask(){
      /* the layer is 8% bigger than the screen (so the pulse never shows an edge), at up to 1.5 device pixels */
      var dpr = Math.min(window.devicePixelRatio || 1, FABRIC.maxDpr);
      var W = Math.round(window.innerWidth * 1.08 * dpr), H = Math.round(window.innerHeight * 1.08 * dpr);
      var q = FABRIC.quality;
      /* a phone: keep the worked-out drawing small, it is scaled up anyway */
      if (Math.min(window.innerWidth, window.innerHeight) < 600 && W * H * q * q > FABRIC.maxPixels) q = Math.sqrt(FABRIC.maxPixels / (W * H));
      var w = Math.max(200, Math.round(W * q)), h = Math.max(200, Math.round(H * q));
      size = { id:++asked, W:W, H:H, dpr:dpr, vw:window.innerWidth };
      lastWRef.current = window.innerWidth;
      var job = { id:asked, w:w, h:h, ink:rgbOf(ink), seed:FABRIC.seed };
      if (worker) worker.postMessage(job);
      else show({ id:job.id, w:w, h:h, px:neuralPixels(w, h, job.ink, job.seed) });
    }

    /* the worked-out drawing arrives: scale it up into the sharp copy, and bake the blurred one */
    function show(m){
      if (!size || m.id !== size.id) return; /* an older drawing, overtaken by a newer ask */
      var W = size.W, H = size.H, dpr = size.dpr;
      var c = document.createElement('canvas'); c.width = m.w; c.height = m.h;
      c.getContext('2d').putImageData(new ImageData(m.px, m.w, m.h), 0, 0);

      sharp.width = W; sharp.height = H;
      var a1 = sharp.getContext('2d');
      a1.imageSmoothingEnabled = true; a1.imageSmoothingQuality = 'high';
      a1.clearRect(0, 0, W, H); a1.drawImage(c, 0, 0, W, H);

      /* the blurred copy. Canvas filters where the browser has them; elsewhere a shrink-and-grow, which blurs about
         as much */
      blur.width = W; blur.height = H;
      var a2 = blur.getContext('2d'), px = FABRIC.blur * dpr;
      a2.clearRect(0, 0, W, H);
      if (typeof a2.filter === 'string'){
        a2.filter = 'blur(' + px.toFixed(1) + 'px)';
        a2.drawImage(sharp, 0, 0);
        a2.filter = 'none';
      } else {
        var k = Math.max(2, Math.round(px)), small = document.createElement('canvas');
        small.width = Math.max(1, Math.round(W / k)); small.height = Math.max(1, Math.round(H / k));
        var sctx = small.getContext('2d');
        sctx.imageSmoothingQuality = 'high';
        sctx.drawImage(sharp, 0, 0, small.width, small.height);
        a2.imageSmoothingQuality = 'high';
        a2.drawImage(small, 0, 0, W, H);
      }
      sharp.parentNode.classList.add('drawn');
      share(sharp);
    }
    if (worker) worker.onmessage = function(e){ show(e.data); };

    /* ask just after the page has shown, so the first paint is not held up */
    timer = setTimeout(ask, 60);
    /* a real resize only: the width moving by more than redrawAfter (a phone's address bar coming and going changes
       only the height, and the drawing just covers the new size) */
    function onResize(){
      if (Math.abs(window.innerWidth - lastWRef.current) > FABRIC.redrawAfter){ clearTimeout(timer); timer = setTimeout(ask, 60); }
    }
    window.addEventListener('resize', onResize);
    return function(){
      clearTimeout(timer); window.removeEventListener('resize', onResize);
      if (worker) worker.terminate();
    };
  }, [ink]);

  return (
    <div id="fabric" className={reduce ? 'still' : undefined} aria-hidden="true"
      style={{ '--fab-strength':FABRIC.strength[scheme] || FABRIC.strength.dark, '--fab-focus':FABRIC.focusTop, '--fab-focus-loop':FABRIC.focusLoop + 's',
        '--fab-pulse':FABRIC.pulse, '--fab-pulse-loop':FABRIC.pulseLoop + 's' }}>
      <div className="fab-breathe">
        <canvas className="fab-sharp" ref={sharpRef} />
        <canvas className="fab-blur" ref={blurRef} />
      </div>
    </div>
  );
}
