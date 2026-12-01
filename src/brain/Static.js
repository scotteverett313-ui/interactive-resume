import React, { useEffect, useRef } from 'react';

/* The static (Dec 1): the hub pages' background. Inside Work, Teach and Build the neural fabric gives way to a dark,
   still static, so the hub level leads into the project pages, which are plain.

   One small square of random specks in the ink color, drawn once (and again only when the ink changes, light / dark)
   and tiled across the screen as a background picture. Nothing moves and nothing redraws, so it costs nothing while it
   shows. It fades in over the fabric when a hub page opens, and the fabric fades out (brain.css, "the static").

     tile      the square's size, in screen pixels; one speck per screen pixel
     density   how many of the pixels carry a speck
     strength  the whole layer's opacity, per light / dark
     tint      a wash of ink under the specks, so the ground itself goes a little darker */
export var STATIC = {
  tile: 192,
  density: .55,
  strength: { light:.42, dark:.3 },
  tint: { light:.05, dark:0 }
};

/* a seeded random, so the static is the same on every visit */
function rand(seed){
  var s = seed >>> 0;
  return function(){ s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function hexRGB(h){
  var m = /^#?([0-9a-f]{6})$/i.exec(h || '');
  var n = m ? parseInt(m[1], 16) : 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function tileURL(ink){
  var T = STATIC.tile, c = document.createElement('canvas');
  c.width = T; c.height = T;
  var g = c.getContext('2d'); if (!g) return null;
  var img = g.createImageData(T, T), d = img.data, rgb = hexRGB(ink), R = rand(7);
  for (var i = 0; i < T * T; i++){
    var o = i * 4;
    d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2];
    /* most pixels carry a speck of some weight; a few are strong, which is what reads as static */
    var r = R();
    d[o + 3] = R() < STATIC.density ? Math.round(255 * Math.pow(r, 1.6)) : 0;
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

export default function Static({ ink, scheme }){
  var ref = useRef(null);
  useEffect(function(){
    var el = ref.current; if (!el) return;
    var url = tileURL(ink);
    if (url) el.style.backgroundImage = 'url(' + url + ')';
  }, [ink]);
  return (
    <div id="static" ref={ref} aria-hidden="true"
      style={{ '--static-strength':STATIC.strength[scheme] || STATIC.strength.dark, '--static-tint':(STATIC.tint[scheme] || 0) * 100 + '%',
        backgroundSize:STATIC.tile + 'px ' + STATIC.tile + 'px' }} />
  );
}
