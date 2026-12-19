import { useEffect } from 'react';
import { gsap } from 'gsap';

/* The logo splash, second half (Dec 19, docs/superpowers/specs/2026-12-19-logo-splash-design.md).

   The first half is in public/index.html: a gold frame where the S and the E slide together and DESIGN rises
   under them, painted before the app loads. When it shows, that page sets window.__seBoot = { t0 } and the class
   se-booting on <html>. This piece takes the frame over once Home is on screen. It holds until about 1.4s, then
   the gold shrinks up into the menu bar while the SE flies onto the SE of the bar's own logo and DESIGN fades.
   The frame then fades out, and the bar's "| DESIGN", Open for work and Menu appear around the SE.

   A press, key, scroll or swipe skips straight to a quicker hand-off. It renders nothing. */

var HOLD_UNTIL = 1400;   /* ms after the first frame: the entrance is done by about 1.1s */
var EXIT = 0.6, EXIT_SKIP = 0.45, FADE = 0.15;
/* where the SE sits inside the bar's horizontal logo (measured from Scott's file) */
var SE = { r:0.3102, t:0.0195, b:0.9805 };

function navMark(){
  var all = document.querySelectorAll('.site-nav .sn-mark img');
  for (var i = 0; i < all.length; i++){ if (all[i].getBoundingClientRect().width > 0) return all[i]; }
  return null;
}

export default function LogoSplash(){
  useEffect(function(){
    var boot = document.getElementById('seBoot'), html = document.documentElement;
    if (!window.__seBoot || !boot) return;
    html.classList.add('se-boot-held');   /* the app has it now: no 6s fallback */
    var panel = boot.querySelector('.seb-panel'), se = boot.querySelector('.seb-se'), dz = boot.querySelector('.seb-dz');
    var tl = null, timer = null, gone = false;

    function finish(){
      if (gone) return; gone = true;
      if (boot.parentNode) boot.parentNode.removeChild(boot);
      html.classList.remove('se-booting', 'se-boot-held', 'se-boot-skip');
      try { delete window.__seBoot; } catch (e) { window.__seBoot = undefined; }
      unlisten();
    }

    function exit(quick){
      if (tl) { if (quick) tl.timeScale(2); return; }
      clearTimeout(timer);
      window.scrollTo(0, 0);
      var dur = quick ? EXIT_SKIP : EXIT;
      var mark = navMark();
      tl = gsap.timeline({ onComplete:finish });
      if (!mark) { tl.to(boot, { opacity:0, duration:FADE }); return; }
      /* the entrance's CSS animations would override the tween's transform: they have ended, so drop them */
      se.style.animation = 'none';
      var from = se.getBoundingClientRect(), to = mark.getBoundingClientRect();
      var nav = mark.closest('.site-nav').getBoundingClientRect();
      var tw = to.width * SE.r, th = to.height * (SE.b - SE.t);
      var keep = Math.max(0, window.innerHeight - nav.bottom);
      gsap.set(se, { transformOrigin:'0 0' });
      tl.to(panel, { clipPath:'inset(0px 0px ' + keep + 'px 0px)', duration:dur, ease:'power3.inOut' }, 0)
        .to(se, { x:to.left - from.left, y:to.top + to.height * SE.t - from.top, scaleX:tw / from.width, scaleY:th / from.height,
          duration:dur, ease:'power3.inOut' }, 0)
        .to(dz, { opacity:0, duration:dur * 0.5, ease:'power1.out' }, 0)
        .to(boot, { opacity:0, duration:FADE, ease:'none' });
    }

    function skip(){ html.classList.add('se-boot-skip'); exit(true); }
    var opts = { passive:true };
    function unlisten(){
      window.removeEventListener('pointerdown', skip, opts);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('wheel', skip, opts);
      window.removeEventListener('touchmove', skip, opts);
    }
    window.addEventListener('pointerdown', skip, opts);
    window.addEventListener('keydown', skip);
    window.addEventListener('wheel', skip, opts);
    window.addEventListener('touchmove', skip, opts);

    gsap.set(panel, { clipPath:'inset(0px 0px 0px 0px)' });
    timer = setTimeout(function(){ exit(false); }, Math.max(0, HOLD_UNTIL - (performance.now() - window.__seBoot.t0)));
    /* on unmount (or React's dev double-run) only stop: the frame stays for the next mount, or its 6s fallback */
    return function(){ clearTimeout(timer); if (tl) tl.kill(); unlisten(); html.classList.remove('se-boot-held'); };
  }, []);
  return null;
}
