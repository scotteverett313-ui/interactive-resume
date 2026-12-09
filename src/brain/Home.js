import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { HOME, ROOT, BYID, CURIO_ROOT, OUTSIDE, only } from './content';
import { blobPath, rng, clamp } from './blob';
import { PICTURES, thumbOf } from './gallery';
import { useFabricURL } from './Fabric';
import coffee from './art/coffee/pool.webp';
import stickerCup from './art/coffee/sticker-cup.webp';
import stickerPapers from './art/coffee/sticker-papers.webp';
import stickerFlowers from './art/coffee/sticker-flowers.webp';
import scottSitting from './art/scott-sitting-coffee.webp';

/* the sticker each small thing wears in place of a hole (Dec 9, after Scott's Figma mockup). One with no sticker
   keeps its hole */
var STICKERS = { curio:stickerCup, gallery:stickerPapers, garden:stickerFlowers };

/* Home (Nov 30): the top of the brain. Blob-shaped holes cut into the fabric, each showing a picture.

     the big holes    Work, Teach and Build, joined by hand-drawn lines, each with its name and card line
     the small holes  the connections (Garden, Podcasts, Can't Stop Thinking About, Gallery), linked by faint lines
   Which, and the picture in each: HOME in content.js.

   A hole is a window: the picture sits under the fabric, larger than the hole, with a shadow falling inward from
   the edge and a strip of the fabric itself lying over the rim.

     scroll   the picture drifts slower than the page (parallax)
     mouse    the picture shifts against the cursor, and the hole stretches toward it like goo (computers only)
     press    the hole grows to fill the screen, then its page opens
   The picture reveal (Dec 9): each hole rests covered, a solid blob in its hub's black with the name inside it.
   Hover (or keyboard focus) lifts the cover and the picture fades in; the name stays on a cream label. On a
   phone the first tap shows the picture and a second tap opens it.
   Toward the Figma mockup (Dec 9): on a computer Scott sits at the lower left with his coffee (the sitting pose
   from the Global images folder), and the small things are stickers rather than holes (STICKERS above). A
   sticker opens its page on the first press; it has no picture to reveal.
   On a phone the holes stack in one column and still drift on scroll; there is no mouse effect, and no Scott. With reduced
   motion nothing moves: a press opens the page straight away.

   It lives inside the map layer, so the intro brings it in with the map: the holes open as the brain arrives.
   The engine below is a loop that writes the SVG's attributes through refs, never React state.

     active      true while the top of the brain is the level showing
     reduce      reduced motion
     arrivalRef  .current is how far the map has arrived in the intro, 0 to 1
     strength    the fabric's opacity, so the strip over each rim matches it
     onOpen(item)  a hole was pressed and has grown: item.node, or item.gallery */

/* the things on Home, from HOME: the node each opens, its name, its picture, and its card line (HOME in content.js) */
function itemsOf(){
  var hub = function(id){ return ROOT.kids.filter(function(k){ return k.id === id; })[0]; };
  var ready = function(id){ return OUTSIDE.some(function(n){ return n.id === id; }); };
  var pic = function(img){
    if (img === 'coffee') return coffee;
    if (img === 'gallery') return PICTURES.length ? PICTURES[0].src : '[Image: the gallery]';
    return img;
  };
  var big = HOME.big.map(function(h){
    var n = hub(h.to);
    return n ? { key:h.to, node:n, name:n.label, says:h.line || '[Card line]', image:pic(h.image), big:true } : null;
  }).filter(Boolean);
  var small = HOME.small.map(function(h){
    if (h.to === 'gallery') return { key:'gallery', gallery:true, name:'Gallery', says:h.line || '[Card line]', image:pic(h.image), sticker:STICKERS.gallery };
    if (h.to === 'curio') return { key:'curio', node:CURIO_ROOT, name:CURIO_ROOT.label, says:h.line || '[Card line]', image:pic(h.image), sticker:STICKERS.curio };
    /* a page still waiting has no hole until it is ready */
    if (!ready(h.to)) return null;
    var n = BYID[h.to];
    return n ? { key:h.to, node:n, name:n.label, says:h.line || '[Card line]', image:pic(h.image), sticker:STICKERS[h.to] } : null;
  }).filter(Boolean);
  return { big:big, small:small };
}
var bracketed = function(t){ return typeof t === 'string' && /^\[.*\]$/.test(t); };

/* where everything goes, for a W × H screen. A wide screen gets the tidied map (Dec 9): the three big holes in an
   even triangle (Work and Build across the top, Teach centered under them), and the small ones in two columns
   down the outer edges, spaced evenly between the rows. Everything sits inside the room left by the title, the
   menu, the depth dots and the bottom bar, and is centered in it. A phone (narrow, or short) gets one column.
   On a screen big enough, Scott sits in a strip down the lower left, and the holes take the room to his right.
   Returns the holes with their centers and radii, the lines, where Scott sits (or null), and the height of the
   whole (taller than the screen on a phone, which scrolls) */
/* the room the holes keep to on a wide screen: clear of the title, the menu, the depth dots and the bottom bar */
var ROOM = { top:104, bottom:80, left:24, right:96 };
/* the sitting picture's width over its height */
var SCOTT_RATIO = 544 / 900;
function layout(W, H, items){
  var stacked = W < 700 || H < 520;
  var holes = [], lines = [], h, scott = null;
  var R, r;
  if (!stacked){
    var top = ROOM.top, left = ROOM.left, B = H - ROOM.bottom - top, gap = 44;
    /* Scott, when there is room for him and still for the holes: sitting on the bottom bar, as tall as about
       two thirds of the room */
    if (W >= 900 && H >= 560){
      var sh = Math.round(clamp(B * .68, 260, 540)), sw = Math.round(sh * SCOTT_RATIO);
      scott = { x:ROOM.left + 4, y:H - ROOM.bottom - sh + 6, w:sw, h:sh };
      left = scott.x + sw + 12;
    }
    var A = W - ROOM.right - left;
    /* two rows of big holes, each a hole and its line under it */
    var lab = Math.max.apply(null, items.big.map(function(it){ return labelH(it, W); }).concat([0]));
    R = clamp(Math.min(((B - gap) / 2 - lab) / 2, A * .17), 64, 150);
    r = Math.max(46, Math.round(R * .42));
    var rowH = R * 2 + lab, slack = Math.max(0, B - rowH * 2 - gap);
    var y1 = top + slack / 2 + R, y2 = y1 + rowH + gap;
    var bigAt = { work:[.30, y1 - R * .08], build:[.70, y1 + R * .08], teach:[.50, y2] };
    items.big.forEach(function(it, i){
      var a = bigAt[it.key] || [.2 + i * .3, y1];
      holes.push({ it:it, x:left + a[0] * A, y:a[1], R:R, seed:i + 1 });
    });
    /* the small ones: left column first, then right, each spread evenly from the top row to the bottom row */
    var cols = [[], []];
    items.small.forEach(function(it, i){ cols[i % 2].push(it); });
    cols.forEach(function(col, c){
      col.forEach(function(it, k){
        var t = col.length === 1 ? .5 : k / (col.length - 1);
        var y = y1 + (y2 - y1) * t - r * .35;
        holes.push({ it:it, x:left + (c ? .91 : .09) * A, y:y, R:r, seed:holes.length + 6 });
      });
    });
    settle(holes, W, H, left);
    h = H;
  } else {
    R = Math.round(Math.min(W * .31, 150)); r = Math.round(Math.min(W * .15, 66));
    var y = 92 + R;
    items.big.forEach(function(it, i){
      holes.push({ it:it, x:W * (i % 2 ? .58 : .42), y:y, R:R, seed:i + 1 });
      y += R * 2 + labelH(it, W) + 40;
    });
    y += r - R + 6;
    /* two to a row, or one on a very narrow screen, so the names and card lines never meet; each row is as tall as
       its tallest label */
    var perRow = W >= 380 ? 2 : 1, rowMax = 0;
    items.small.forEach(function(it, i){
      var col = i % perRow;
      var x = perRow === 2 ? W * (col ? .72 : .28) : W * (i % 2 ? .6 : .4);
      holes.push({ it:it, x:x, y:y, R:r, seed:i + 7 });
      rowMax = Math.max(rowMax, labelH(it, W));
      if (col === perRow - 1){ y += r * 2 + rowMax + 26; rowMax = 0; }
    });
    if (rowMax) y += r * 2 + rowMax + 26;
    h = Math.max(H, y - r + 40 + 110);
  }
  /* the big holes, joined by hand-drawn lines; each small hole linked by a faint one to the nearest big one */
  var bigs = holes.filter(function(o){ return o.it.big; }), smalls = holes.filter(function(o){ return !o.it.big; });
  for (var i = 0; i < bigs.length; i++){
    for (var j = i + 1; j < bigs.length; j++){
      if (stacked && j !== i + 1) continue;
      /* in one column the line goes around the outside, down the left margin, so it never runs through a name */
      lines.push({ a:bigs[i], b:bigs[j], faint:false, seed:i * 7 + j, around:stacked });
    }
  }
  smalls.forEach(function(s, k){
    var best = null, bd = 1e9;
    (bigs.length ? bigs : holes).forEach(function(o){ if (o === s) return; var d = Math.hypot(o.x - s.x, o.y - s.y); if (d < bd){ bd = d; best = o; } });
    if (best) lines.push({ a:s, b:best, faint:true, seed:30 + k });
  });
  return { W:W, H:H, h:h, stacked:stacked, holes:holes, lines:lines, scott:scott };
}

/* the room a hole's words take under it, roughly, for the layout. A big hole's name sits inside it (Dec 9), so
   only its card line is under it; a small hole has its name and its line under it */
function labelH(it, W){
  if (!it.big) return 10 + Math.ceil(it.name.length / 15) * 17 + 6 + Math.ceil((it.says || '').length / 22) * 15.5;
  var perLine = Math.max(12, Math.floor(Math.min(32 * 7.3, W * .86) / 7.3));
  return 12 + Math.ceil(it.says.length / perLine) * 17.5;
}
function labelW(it, R){
  return Math.max(R * 2, it.big ? Math.min(it.says.length, 32) * 7.3 : 172);
}
/* nudge the holes apart until no hole or label sits on another, and all stay clear of the screen's edges and
   the controls around them (the title, the menu, the depth dots, the bottom bar). The tidied map rarely needs
   it; it is the safety net for odd screen sizes */
function settle(holes, W, H, from){
  var box = function(o){ var w = labelW(o.it, o.R); return { l:o.x - w / 2, r:o.x + w / 2, t:o.y - o.R, b:o.y + o.R + labelH(o.it, W) }; };
  var top = ROOM.top - 16, bottom = H - ROOM.bottom + 4, left = (from != null ? from : ROOM.left) - 6, right = W - ROOM.right + 10;
  for (var pass = 0; pass < 120; pass++){
    var moved = false;
    for (var i = 0; i < holes.length; i++){
      for (var j = i + 1; j < holes.length; j++){
        var a = box(holes[i]), b = box(holes[j]), gap = 18;
        var ox = Math.min(a.r, b.r) - Math.max(a.l, b.l) + gap, oy = Math.min(a.b, b.b) - Math.max(a.t, b.t) + gap;
        if (ox <= 0 || oy <= 0) continue;
        moved = true;
        /* push along the shorter way out, half each */
        var A = holes[i], B = holes[j];
        if (ox < oy){ var sx = A.x < B.x ? -1 : 1; A.x += sx * ox / 2; B.x -= sx * ox / 2; }
        else { var sy = A.y < B.y ? -1 : 1; A.y += sy * oy / 2; B.y -= sy * oy / 2; }
      }
    }
    holes.forEach(function(o){
      var b = box(o), w = b.r - b.l;
      o.x = clamp(o.x, left + w / 2, right - w / 2);
      o.y = clamp(o.y, top + o.R, bottom - (b.b - o.y));
    });
    if (!moved) break;
  }
}

/* a hand-drawn line from a to b: a gentle bow and a little wobble, the same every time */
function sketch(a, b, seed, around){
  var R = rng(seed * 97 + 13), dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  var bow = (R() - .5) * len * .16, n = Math.max(6, Math.round(len / 26)), pts = [];
  if (around){
    /* from low on a's left side, out to the margin, and into high on b's left side */
    var s0 = [a.x - a.R * .72, a.y + a.R * .69], s1 = [b.x - b.R * .72, b.y - b.R * .69], c = [10, (s0[1] + s1[1]) / 2];
    n = Math.max(8, Math.round(Math.abs(s1[1] - s0[1]) / 26));
    for (var m = 0; m <= n; m++){
      var u = m / n, v = 1 - u, j = m && m < n ? (R() - .5) * 2.6 : 0;
      pts.push([v * v * s0[0] + 2 * u * v * c[0] + u * u * s1[0] + j, v * v * s0[1] + 2 * u * v * c[1] + u * u * s1[1] + j]);
    }
  } else for (var i = 0; i <= n; i++){
    var t = i / n, w = Math.sin(Math.PI * t) * bow + (i && i < n ? (R() - .5) * 2.6 : 0);
    pts.push([a.x + dx * t + nx * w, a.y + dy * t + ny * w]);
  }
  var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
  for (var k = 1; k < pts.length; k++){
    var p = pts[k - 1], q = pts[k];
    d += ' Q' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' ' + ((p[0] + q[0]) / 2).toFixed(1) + ' ' + ((p[1] + q[1]) / 2).toFixed(1);
  }
  return d + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + pts[pts.length - 1][1].toFixed(1);
}

/* how much bigger than the hole its picture is, so it can drift without showing an edge */
var OVER = 1.8;

export default function Home({ active, reduce, arrivalRef, strength, onOpen }){
  var rootRef = useRef(null), svgRef = useRef(null);
  var holeRefs = useRef([]), linesRef = useRef(null);
  var growRef = useRef(null), mouseRef = useRef(null), liveRef = useRef([]);
  var [L, setL] = useState(null);
  var items = useRef(null); if (!items.current) items.current = itemsOf();
  var fabricURL = useFabricURL();
  var onOpenRef = useRef(onOpen); onOpenRef.current = onOpen;
  /* the hole whose picture shows (-1 for none), and how the last press began (a touch reveals before it opens) */
  var litRef = useRef(-1), pointerRef = useRef('');

  /* lay out for the screen, and again on a real resize */
  useLayoutEffect(function(){
    var el = rootRef.current;
    function measure(){
      var W = Math.max(280, el.offsetWidth), H = Math.max(320, el.offsetHeight);
      setL(function(prev){ return prev && Math.abs(prev.W - W) < 2 && Math.abs(prev.H - H) < 60 ? prev : layout(W, H, items.current); });
    }
    measure();
    window.addEventListener('resize', measure);
    return function(){ window.removeEventListener('resize', measure); };
  }, []);

  /* the mouse, on a computer only */
  useEffect(function(){
    if (reduce || !window.matchMedia('(pointer: fine)').matches) return;
    function move(e){
      var el = rootRef.current; if (!el) return;
      var b = el.getBoundingClientRect();
      mouseRef.current = { x:e.clientX - b.left, y:e.clientY - b.top + el.scrollTop };
    }
    function leave(){ mouseRef.current = null; }
    window.addEventListener('pointermove', move, { passive:true });
    document.addEventListener('pointerleave', leave);
    return function(){ window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); };
  }, [reduce]);

  /* back on Home after a hole was pressed: put the holes back where they were */
  useEffect(function(){
    if (active) return;
    var t = setTimeout(function(){
      growRef.current = null;
      if (rootRef.current) rootRef.current.classList.remove('growing');
      /* and cover every picture again */
      litRef.current = -1;
      holeRefs.current.forEach(function(h){ if (h){ if (h.g) h.g.classList.remove('lit'); if (h.btn) h.btn.classList.remove('lit'); } });
    }, 500);
    return function(){ clearTimeout(t); };
  }, [active]);

  /* the loop: each frame, each hole's outline, its picture's drift, and the strip of fabric. Attributes are only
     written when they change, so a still Home costs next to nothing */
  useEffect(function(){
    if (!L) return;
    var raf = 0, lastSt = -1;
    liveRef.current = L.holes.map(function(){ return { pull:[0, 0], img:[0, 0], d:null, ix:null, iy:null, s:-1 }; });
    function frame(now){
      raf = requestAnimationFrame(frame);
      var el = rootRef.current; if (!el || (!active && !growRef.current)) return;
      var st = el.scrollTop, vh = el.clientHeight, m = mouseRef.current, g = growRef.current;
      var arr = arrivalRef && arrivalRef.current != null ? arrivalRef.current : 1;
      /* the holes open as the map arrives in the intro */
      var open = reduce ? 1 : clamp((arr - .35) / .55, 0, 1);
      open = open < 1 ? 1 - Math.pow(1 - open, 3) : 1;
      if (linesRef.current) linesRef.current.style.opacity = open;
      L.holes.forEach(function(o, i){
        /* a sticker has no hole to draw */
        var ref = holeRefs.current[i], lv = liveRef.current[i]; if (!ref || !lv || o.it.sticker) return;
        var cx = o.x, cy = o.y, R = o.R * open;
        /* goo: the side facing the cursor stretches toward it */
        var px = 0, py = 0;
        if (m && !reduce){
          var dx = m.x - cx, dy = m.y - cy, dist = Math.hypot(dx, dy) || 1;
          var infl = clamp(1 - (dist - o.R * .6) / (o.R * 1.8), 0, 1);
          px = dx / dist * o.R * .3 * infl; py = dy / dist * o.R * .3 * infl;
        }
        lv.pull[0] += (px - lv.pull[0]) * .14; lv.pull[1] += (py - lv.pull[1]) * .14;
        /* the press: the hole moves to the middle of the screen and grows past its edges */
        if (g && g.i === i){
          var k = g.t, mx = L.W / 2, my = st + vh / 2;
          cx += (mx - cx) * k; cy += (my - cy) * k;
          R = R + (Math.hypot(L.W, vh) * .62 - R) * k;
        }
        var d = blobPath(cx, cy, R, 0, o.seed, .05, lv.pull[0], lv.pull[1]);
        if (d !== lv.d){
          lv.d = d; ref.clip.setAttribute('d', d); ref.shade.setAttribute('d', d);
          /* the rim: a ring from just outside the edge to just inside it */
          if (ref.rim){
            var w = Math.max(4, o.R * .07);
            ref.rim.setAttribute('d', blobPath(cx, cy, R + w * .35, 0, o.seed, .05, lv.pull[0], lv.pull[1]) + ' ' + blobPath(cx, cy, Math.max(1, R - w), 0, o.seed, .05, lv.pull[0], lv.pull[1]));
          }
        }
        /* the picture: slower than the page on scroll, and against the cursor */
        var ox = 0, oy = 0;
        if (!reduce){
          oy = -((cy - st) - vh / 2) * .12;
          if (m){ ox -= (m.x - cx) * .05; oy -= (m.y - cy) * .05; }
          var lim = o.R * (OVER - 1) * .9;
          ox = clamp(ox, -lim, lim); oy = clamp(oy, -lim, lim);
        }
        lv.img[0] += (ox - lv.img[0]) * .12; lv.img[1] += (oy - lv.img[1]) * .12;
        var S = R * 2 * OVER, ix = (cx - S / 2 + lv.img[0]).toFixed(1), iy = (cy - S / 2 + lv.img[1]).toFixed(1);
        if (ref.img && (ix !== lv.ix || iy !== lv.iy || S !== lv.s)){
          lv.ix = ix; lv.iy = iy; lv.s = S;
          ref.img.setAttribute('x', ix); ref.img.setAttribute('y', iy);
          ref.img.setAttribute('width', S.toFixed(1)); ref.img.setAttribute('height', S.toFixed(1));
        }
      });
      /* the strip of fabric over each rim stays lined up with the fabric behind, which does not scroll */
      if (st !== lastSt){
        lastSt = st;
        holeRefs.current.forEach(function(h){ if (h && h.rimImg) h.rimImg.setAttribute('y', (st - L.H * .04).toFixed(1)); });
      }
    }
    raf = requestAnimationFrame(frame);
    return function(){ cancelAnimationFrame(raf); };
  }, [L, active, reduce, arrivalRef]);

  /* show hole i's picture (and cover every other one); -1 covers them all. Classes, not React state, so the
     loop and the layout are untouched */
  function light(i){
    litRef.current = i;
    holeRefs.current.forEach(function(h, k){
      if (!h) return;
      if (h.g) h.g.classList.toggle('lit', k === i);
      if (h.btn) h.btn.classList.toggle('lit', k === i);
    });
  }
  function onEnter(i, e){ if (e.pointerType !== 'touch') light(i); }
  function onLeave(i, e){ if (e.pointerType !== 'touch' && litRef.current === i) light(-1); }
  function onFocus(i){ if (pointerRef.current !== 'touch') light(i); }
  function onBlur(i){ if (litRef.current === i && !growRef.current) light(-1); }
  function onDown(e){ pointerRef.current = e.pointerType || ''; }
  /* a tap on a covered hole only shows its picture; the next tap on it opens it */
  function onTap(i, e){
    var touch = pointerRef.current === 'touch';
    pointerRef.current = '';
    if (touch && !L.holes[i].it.sticker && litRef.current !== i){ light(i); return; }
    press(i, e);
  }

  function press(i, e){
    var o = L.holes[i];
    if (growRef.current) return;
    /* a sticker has no hole to grow: it opens straight away */
    if (reduce || o.it.sticker){ onOpenRef.current(o.it); return; }
    var el = rootRef.current;
    el.classList.add('growing');
    holeRefs.current.forEach(function(h, k){ if (h && h.g) h.g.classList.toggle('chosen', k === i); });
    var g = { i:i, t:0 };
    growRef.current = g;
    gsap.to(g, { t:1, duration:.75, ease:'power3.inOut', onComplete:function(){
      onOpenRef.current(o.it);
      /* a page or the gallery opens over Home, which stays underneath: put the holes back once it is covered */
      setTimeout(function(){ if (growRef.current === g){ growRef.current = null; el.classList.remove('growing'); } }, 700);
    } });
    if (e && e.currentTarget) e.currentTarget.blur();
  }

  return (
    <div id="home" ref={rootRef} className={(L && L.stacked ? 'stacked' : 'wide') + (active ? ' on' : '')} aria-hidden={!active}>
      {L && (
        <div className="home-canvas" style={{ height:L.h }}>
          {/* Scott, sitting with his coffee at the lower left (a computer only) */}
          {L.scott && <img className="home-scott" src={scottSitting} alt="" aria-hidden="true" draggable="false"
            style={{ left:L.scott.x, top:L.scott.y, width:L.scott.w, height:L.scott.h }} />}
          <svg ref={svgRef} width={L.W} height={L.h} viewBox={'0 0 ' + L.W + ' ' + L.h} aria-hidden="true" focusable="false">
            <defs>
              {/* the shadow falling inward from the edge of each hole */}
              <filter id="holeShade" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
                <feGaussianBlur in="SourceAlpha" stdDeviation="12" result="soft" />
                <feOffset in="soft" dx="0" dy="9" result="low" />
                <feComposite in="SourceAlpha" in2="low" operator="out" result="edge" />
                <feFlood floodColor="#000" floodOpacity=".72" />
                <feComposite in2="edge" operator="in" />
              </filter>
              {/* a still-to-come picture: stripes */}
              <pattern id="holeStripes" patternUnits="userSpaceOnUse" width="18" height="18" patternTransform="rotate(45)">
                <rect width="18" height="18" className="hole-stripe-a" /><rect width="9" height="18" className="hole-stripe-b" />
              </pattern>
              {/* the strip over each rim: the ring between two outlines, just outside and just inside the edge. A plain
                  outline clip is cheap; a pattern or a mask would draw the whole fabric again every frame */}
              {L.holes.map(function(o, i){
                if (o.it.sticker) return null;
                return (
                  <clipPath id={'rimClip' + i} key={'m' + i}>
                    <path clipRule="evenodd" ref={function(e){ (holeRefs.current[i] = holeRefs.current[i] || {}).rim = e; }} />
                  </clipPath>
                );
              })}
              {L.holes.map(function(o, i){
                if (o.it.sticker) return null;
                return <clipPath id={'holeClip' + i} key={i}><path ref={function(e){ (holeRefs.current[i] = holeRefs.current[i] || {}).clip = e; }} /></clipPath>;
              })}
            </defs>
            <g className="home-lines" ref={linesRef}>
              {L.lines.map(function(l, i){
                var d = sketch(l.a, l.b, l.seed, l.around);
                return l.faint
                  ? <path key={i} d={d} className="home-line faint" />
                  : <g key={i}><path d={d} className="home-line" /><path d={d} className="home-line echo" transform="translate(1.6 -1.2)" /></g>;
              })}
            </g>
            {L.holes.map(function(o, i){
              var it = o.it, src = it.image, still = bracketed(src);
              if (it.sticker) return null;
              /* a small hole takes the small copy of a site picture (only those in public/proof have one) */
              var href = still ? null : (o.R < 80 && /^\/proof\/.*\.webp$/.test(src) ? thumbOf(src) : src);
              return (
                <g key={it.key} className={'hole' + (it.big ? ' big' : ' small')} ref={function(e){ (holeRefs.current[i] = holeRefs.current[i] || {}).g = e; }}>
                  <g clipPath={'url(#holeClip' + i + ')'}>
                    <rect className="hole-ground" x={o.x - o.R * 3} y={o.y - o.R * 3} width={o.R * 6} height={o.R * 6} />
                    {still
                      ? <rect x={o.x - o.R * 3} y={o.y - o.R * 3} width={o.R * 6} height={o.R * 6} fill="url(#holeStripes)" />
                      : <image href={href} preserveAspectRatio="xMidYMid slice" ref={function(e){ (holeRefs.current[i] = holeRefs.current[i] || {}).img = e; }} />}
                    <path className="hole-shade" filter="url(#holeShade)" ref={function(e){ (holeRefs.current[i] = holeRefs.current[i] || {}).shade = e; }} />
                    {/* the cover: the hole rests as a solid blob in its hub's black, and lifts on hover or a tap */}
                    <rect className="hole-cover" x={o.x - o.R * 3} y={o.y - o.R * 3} width={o.R * 6} height={o.R * 6}
                      style={{ fill:it.big ? 'var(--' + it.key + ')' : 'var(--spark)' }} />
                  </g>
                  {/* the fabric itself, lined up with the fabric behind (which does not scroll), over the rim */}
                  {fabricURL && <image className="hole-rim" href={fabricURL} x={-L.W * .04} y={-L.H * .04} width={L.W * 1.08} height={L.H * 1.08}
                    preserveAspectRatio="none" clipPath={'url(#rimClip' + i + ')'} style={{ opacity:strength }}
                    ref={function(e){ (holeRefs.current[i] = holeRefs.current[i] || {}).rimImg = e; }} />}
                </g>
              );
            })}
          </svg>
          {/* the buttons: one per hole, over it, with its name and its card line */}
          {L.holes.map(function(o, i){
            var it = o.it, still = !it.sticker && bracketed(it.image);
            return (
              <button type="button" key={it.key} className={'home-hole' + (it.big ? ' big' : ' small') + (it.sticker ? ' sticky' : '')} tabIndex={active ? 0 : -1}
                style={{ left:o.x - Math.max(o.R, 90), top:o.y - o.R, width:Math.max(o.R, 90) * 2, '--hole':o.R * 2 + 'px',
                  '--name-ink':it.big ? 'var(--' + it.key + '-text)' : 'var(--ink)', '--tilt':(i % 2 ? 7 : -8) + 'deg' }}
                aria-label={it.name + (it.big ? (it.node && only(it.node) ? ', open page' : ', go deeper') : ', open')}
                ref={function(e){ (holeRefs.current[i] = holeRefs.current[i] || {}).btn = e; }}
                onPointerEnter={function(e){ onEnter(i, e); }} onPointerLeave={function(e){ onLeave(i, e); }}
                onPointerDown={onDown} onFocus={function(){ onFocus(i); }} onBlur={function(){ onBlur(i); }}
                onClick={function(e){ onTap(i, e); }}>
                <span className="home-ring" aria-hidden="true">
                  {it.sticker && <img className="home-sticker" src={it.sticker} alt="" draggable="false" />}
                  {still && <span className="ph">{it.image}</span>}
                  {it.big && <span className="home-name">{it.name}</span>}
                </span>
                {!it.big && <span className="home-name">{it.name}</span>}
                {it.says && <span className={'home-says' + (bracketed(it.says) ? ' ph' : '')}>{it.says}</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
