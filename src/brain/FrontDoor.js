import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FRONT, FRONT_DOOR, BYID, CURIO_ROOT, CURIO_PARKED, ABOUT } from './content';
import { GRID, leadOf } from './WorkScroll';
import { thumbOf, fullOnError } from './gallery';
import { pathFor, INDEX_PATH } from './routes';
import SiteNav from './SiteNav';
import { SOCIALS } from './studio';
import { CONTACT_EMAIL } from '../emailConfig';
import scottBust from './art/scott-bust.webp';
import scottCoffee from './art/scott-sitting-coffee-pad.webp';
import scottThumbs from './art/scott-thumbs-up-pad.webp';
import scottHeart from './art/scott-heart-pad.webp';
import stickerCup from './art/coffee/sticker-cup.webp';
import stickerComputer from './art/coffee/sticker-computer.webp';
import stickerStylus from './art/coffee/sticker-stylus.webp';
import stickerPapers from './art/coffee/sticker-papers.webp';
import './front.css';
import seLogoStacked from './art/se-logo-stacked.webp';
import { shown } from './placeholders';

/* The front door (Dec 17, docs/one-site-plan.md, Phase 1). A gold Home that leads with the work, in Scott's
   own voice, with one button everywhere: Start something.

   FRONT_DOOR (in content.js) true: the front door is the top of the site. The splash, the brain zoom intro, the "What are you looking
   for?" bubble and the It All Connects map are parked behind it, not deleted. false brings all of them back.

   The words are FRONT in content.js. Start something opens the Start something flow (StartFlow.js, Phase 2)
   on the path and with the pick each button sends.

     reduce:   reduced motion: no ticker, no wiggle, no rise-in
     onGo:     go to a node (a hub, a project page, About, Can't Stop Thinking About), with the list for its Next
     onStart:  Start something, with { path, pick } ('project', 'partner', 'teaching', 'hi')
     onIndex:  Just the work
     onServices: Services */
export { FRONT_DOOR };

gsap.registerPlugin(ScrollTrigger);

/* Scott's heart beside Build with me: parked, not deleted (true brings it back) */
var BUILD_HEART = false;

var ART = { cup:stickerCup, computer:stickerComputer, stylus:stickerStylus, papers:stickerPapers };
var LINKEDIN = SOCIALS.filter(function(s){ return s.label === 'LinkedIn'; })[0];
var INSTAGRAM = SOCIALS.filter(function(s){ return s.label === 'Instagram'; })[0];
var WESSON = 'https://wessonart.com';

/* where a sticker or a nav link goes: a node, or one of the front door's own ways */
function nodeFor(go){
  if (go === 'curio') return CURIO_PARKED ? ABOUT : CURIO_ROOT;
  if (go === 'about') return ABOUT;
  return BYID[go] || null;
}
function hrefFor(n){ return n ? pathFor({ stack:[], pageNode:n.kids && n.kids.length ? null : n, sheet:null }) : '/'; }

/* a link inside the site: a real address for a new tab, handled here on a plain click */
function onPlainClick(fn){
  return function(e){
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); fn();
  };
}

/* A sticker you can pick up and move. A press that does not move is a click, and goes where it points.
   Enter and Space press it too. Where it was dragged is not kept: it starts where content.js puts it */
function Sticker({ s, onPress, reduce }){
  var ref = useRef(null), drag = useRef(null), moved = useRef(false);
  var [pos, setPos] = useState({ x:0, y:0 });
  function down(e){
    if (e.button !== 0) return;
    moved.current = false;
    drag.current = { id:e.pointerId, x:e.clientX - pos.x, y:e.clientY - pos.y, sx:e.clientX, sy:e.clientY };
    ref.current.setPointerCapture(e.pointerId);
  }
  function move(e){
    var d = drag.current; if (!d || d.id !== e.pointerId) return;
    if (!moved.current && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return;
    moved.current = true;
    setPos({ x:e.clientX - d.x, y:e.clientY - d.y });
  }
  function up(e){
    var d = drag.current; if (!d || d.id !== e.pointerId) return;
    drag.current = null;
  }
  function click(e){
    /* the click that ends a drag stays put */
    if (moved.current){ e.preventDefault(); moved.current = false; return; }
    onPress(s.go);
  }
  return (
    <button type="button" ref={ref} className={'fd-sticker fd-st-' + s.id + (reduce ? '' : ' wiggle')}
      style={{ '--x':(s.at[0] * 100) + '%', '--y':(s.at[1] * 100) + '%', '--tilt':s.tilt + 'deg', transform:'translate(' + pos.x + 'px,' + pos.y + 'px)' }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={click}
      aria-label={s.label}>
      <img src={ART[s.id]} alt="" draggable="false" />
      <span className="fd-st-label" aria-hidden="true">{s.label}</span>
    </button>
  );
}

/* the hand-drawn bits: stand-ins until Scott draws his own */
/* The speech bubble beside the waving character: one line at a time, a few seconds each. It holds still while
   the pointer or the keyboard is on it, and under reduced motion it stays on the first line. It is one button
   that opens Start something; its name holds every line, so a screen reader hears them all once */
function Bubble({ lines, reduce, onPress }){
  var [i, setI] = useState(0);
  var [hold, setHold] = useState(false);
  useEffect(function(){
    if (reduce || hold || lines.length < 2) return;
    var t = setInterval(function(){ setI(function(n){ return (n + 1) % lines.length; }); }, 3200);
    return function(){ clearInterval(t); };
  }, [reduce, hold, lines.length]);
  var line = reduce ? lines[0] : lines[i];
  return (
    <button type="button" className="fd-say" onClick={onPress}
      aria-label={lines.join(' ') + ' ' + FRONT.start}
      onPointerEnter={function(){ setHold(true); }} onPointerLeave={function(){ setHold(false); }}
      onFocus={function(){ setHold(true); }} onBlur={function(){ setHold(false); }}>
      <span key={reduce ? 0 : i} className="fd-say-line" aria-hidden="true">{line}</span>
    </button>
  );
}

/* the "start here" arrow: a short loop down onto the button */
function Arrow(){
  return (
    <svg className="fd-arrow" viewBox="0 0 60 64" aria-hidden="true">
      <path d="M12 6 C 30 4, 44 14, 36 26 C 30 34, 18 28, 24 20 C 30 12, 44 24, 40 54" />
      <path d="M31 46 L 40 56 L 48 45" />
    </svg>
  );
}
/* the round sticker at the bottom of the first screen: words around the edge, an arrow in the middle. Pressing it
   scrolls down to What I make */
function ScrollSticker({ words, onPress }){
  return (
    <button type="button" className="fd-scroll" onClick={onPress} aria-label="Scroll down to What I make">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs><path id="fdScrollRing" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" /></defs>
        <circle cx="60" cy="60" r="57" className="fd-scroll-disc" />
        <g className="fd-scroll-ring"><text><textPath href="#fdScrollRing" startOffset="0">{words + words}</textPath></text></g>
        <path className="fd-scroll-arrow" d="M60 40 L60 78 M47 66 L60 79 L73 66" />
      </svg>
    </button>
  );
}
function Underline(){
  return (
    <svg className="fd-underline" viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true">
      <path d="M4 12 C 60 4, 140 4, 296 9" />
    </svg>
  );
}

export default function FrontDoor({ reduce, onGo, onStart, onIndex, onServices, covered }){
  var ref = useRef(null);
  /* Home's title is the page's main heading only while nothing covers it (see the h1 below) */
  var TitleTag = covered ? 'div' : 'h1';

  /* section by section, things rise in as they come up the screen: each title, the tiles one after another,
     the work cards, Teach from the left and Build from the right, the kind words, the footer (none under reduced motion) */
  useEffect(function(){
    var el = ref.current; if (!el) return undefined;
    var items = [].slice.call(el.querySelectorAll('.fd-rise, .fd-pop'));
    if (reduce || !('IntersectionObserver' in window)){ items.forEach(function(x){ x.classList.add('in'); }); return undefined; }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if (en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { root:el, rootMargin:'0px 0px -8% 0px' });
    items.forEach(function(x){ io.observe(x); });
    return function(){ io.disconnect(); };
  }, [reduce]);

  /* The work runs sideways (Dec 20, Scott: "scroll horizontally through the work then back vertically when visitors
     scroll down the home page"). When the work section reaches the menu bar it holds still, and scrolling down
     slides the cards right to left; Scott's thumbs-up and See all the work wait at the end, then the page carries on
     down. Home scrolls inside #frontDoor, not the window, so that is the scroller. Under reduced motion none of
     this runs: the cards stay in their grid (front.css only lays them in a row while .fd-run-on is set). */
  useEffect(function(){
    var el = ref.current; if (!el || reduce) return undefined;
    var section = el.querySelector('.fd-work'), inner = el.querySelector('.fd-work-in'), pins = el.querySelector('.fd-pins'), nav = el.querySelector('.site-nav');
    if (!section || !inner || !pins) return undefined;
    var mm = gsap.matchMedia(), cleanups = [];
    mm.add('(prefers-reduced-motion: no-preference)', function(){
      section.classList.add('fd-run-on');
      function navH(){ return nav ? nav.offsetHeight : 0; }
      /* how far the row has to travel so its last item ends at the right edge */
      function distance(){ return Math.max(0, pins.scrollWidth - inner.clientWidth); }
      /* The browser holds it, not the script (Scott on the preview: "shakes up and down like an earthquake"). The
         section is made taller by the row's travel (--run) and its inside is position:sticky under the menu bar, so
         it stays put however fast a finger scrolls; the scroll only drives how far the row has slid. */
      function setRun(){ section.style.setProperty('--run', distance() + 'px'); }
      setRun();
      ScrollTrigger.addEventListener('refreshInit', setRun);
      var tween = gsap.to(pins, {
        x:function(){ return -distance(); }, ease:'none',
        scrollTrigger:{ scroller:el, trigger:section, scrub:0.5, invalidateOnRefresh:true,
          start:function(){ return 'top ' + navH(); }, end:function(){ return '+=' + distance(); } }
      });
      var st = tween.scrollTrigger;

      /* sections hand off: What I make starts in the hero's gold and turns cream as it comes up; the work's white
         starts cream (scrubbed with the scroll, so scrolling back up runs it back) */
      var CREAM = '#FFF7E3', GOLD = '#F2C031';
      var make = el.querySelector('.fd-make');
      if (make) gsap.fromTo(make, { backgroundColor:GOLD }, { backgroundColor:CREAM, ease:'none',
        scrollTrigger:{ scroller:el, trigger:make, start:'top bottom', end:'top 35%', scrub:true } });
      gsap.fromTo(section, { backgroundColor:CREAM }, { backgroundColor:'#FFFFFF', ease:'none', immediateRender:false,
        scrollTrigger:{ scroller:el, trigger:section, start:'top bottom', end:'top 40%', scrub:true } });

      /* the ticker follows the scroll: faster while scrolling, backward while scrolling up, then settles to its
         usual speed in the direction last scrolled */
      var run = el.querySelector('.fd-ticker-run');
      var anim = run && run.getAnimations ? run.getAnimations()[0] : null;
      var speed = { r:1 };
      if (anim){
        var dir = 1, loop = Number(anim.effect.getTiming().duration) || 36000;
        /* running backward from the start would reach 0 and stop; every loop looks the same, so start far in */
        anim.currentTime = loop * 1000;
        var apply = function(){
          if (speed.r < 0 && anim.currentTime < loop * 2) anim.currentTime += loop * 500;
          anim.playbackRate = speed.r;
        };
        ScrollTrigger.create({ scroller:el, start:0, end:'max', onUpdate:function(self){
          var v = self.getVelocity(); if (!v) return;
          dir = v < 0 ? -1 : 1;
          gsap.to(speed, { r:dir * (1 + Math.min(Math.abs(v) / 500, 4)), duration:0.25, overwrite:true, onUpdate:apply,
            onComplete:function(){ gsap.to(speed, { r:dir, duration:1.2, ease:'power2.out', onUpdate:apply }); } });
        } });
      }
      /* tabbing to a card that is off to the side scrolls to where it is on screen. Only for the keyboard: a mouse or
         finger focuses the card as it presses, and moving the page then would lose the click */
      var byPointer = false, pointerTimer = 0;
      function onPointer(){ byPointer = true; clearTimeout(pointerTimer); pointerTimer = setTimeout(function(){ byPointer = false; }, 800); }
      function onFocus(e){
        if (byPointer) return;
        var li = e.target.closest && e.target.closest('.fd-pins > li'); if (!li || !distance()) return;
        /* the browser may scroll the section sideways to show the card (now, and again just after focus); the run does that instead */
        inner.scrollLeft = 0;
        requestAnimationFrame(function(){ inner.scrollLeft = 0; });
        var want = li.offsetLeft + li.offsetWidth / 2 - section.clientWidth / 2;
        var p = Math.min(1, Math.max(0, want / distance()));
        el.scrollTop = st.start + p * (st.end - st.start);
      }
      pins.addEventListener('focusin', onFocus);
      pins.addEventListener('pointerdown', onPointer);
      /* fonts and pictures above change where the section starts */
      function refresh(){ ScrollTrigger.refresh(); }
      window.addEventListener('load', refresh);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
      return function(){
        pins.removeEventListener('focusin', onFocus);
        pins.removeEventListener('pointerdown', onPointer);
        clearTimeout(pointerTimer);
        gsap.killTweensOf(speed);
        window.removeEventListener('load', refresh);
        ScrollTrigger.removeEventListener('refreshInit', setRun);
        section.style.removeProperty('--run');
        section.classList.remove('fd-run-on');
        if (anim) anim.playbackRate = 1;
      };
    });
    cleanups.push(function(){ mm.revert(); });
    return function(){ cleanups.forEach(function(f){ f(); }); };
  }, [reduce]);

  /* coming back to Home from a page: measure again, the page may have changed size while covered */
  useEffect(function(){ if (!covered && !reduce) ScrollTrigger.refresh(); }, [covered, reduce]);

  function go(where){
    if (where === 'start'){ onStart({ path:null }); return; }
    if (where === 'work'){ onIndex(); return; }
    var n = nodeFor(where); if (n) onGo(n);
  }

  var cards = GRID.slice(0, FRONT.workCount);
  var seq = { pages:cards.map(function(c){ return { node:c, name:c.label }; }), soft:false };
  var builds = FRONT.build.projects.map(function(id){ return BYID[id]; }).filter(Boolean);
  /* Teach's heading opens its project; Build's opens the work narrowed to Build (the old hub pages are parked) */
  var teachPage = BYID[FRONT.teach.project];
  var kindQuotes = FRONT.kind.quotes.filter(function(q){ return shown(q.quote) && shown(q.who); });

  return (
    <div id="frontDoor" ref={ref}>
      {/* the one menu, the same bar as over every page */}
      <SiteNav current={null} onHome={function(){ ref.current.scrollTo({ top:0, behavior:reduce ? 'auto' : 'smooth' }); }}
        onWork={onIndex} onAbout={function(){ onGo(ABOUT); }} onServices={onServices} onStart={function(){ onStart({ path:null }); }} />

      <main>
        {/* 1. the hero: the big hello, Scott waving in front of it, and stickers to pick up */}
        <section className="fd-hero" aria-labelledby="fdTitle">
          <div className="fd-hero-stage">
            {/* Home's one main heading; while a page covers Home it steps down to plain text, so that page's title is the
              only main heading on screen (SEO pass, Dec 20). For screen readers and search it also says who this is,
              in Scott's own words from About */}
          <TitleTag id="fdTitle" className="fd-giant">{FRONT.title}<span className="sr-only"> I'm Scott Everett, a designer from Detroit.</span></TitleTag>
            <div className="fd-wave-wrap">
              {/* Scott (Dec 20): just a bust */}
              <img className="fd-wave" src={scottBust} alt="Scott, drawn as a character, waving" />
              <Bubble lines={FRONT.bubble} reduce={reduce} onPress={function(){ onStart({ path:null }); }} />
            </div>
            {FRONT.stickers.map(function(s){ return <Sticker key={s.id} s={s} onPress={go} reduce={reduce} />; })}
          </div>
          <div className="fd-hello">
            {shown(FRONT.hello) && <p>{FRONT.hello}</p>}
            <div className="fd-hero-btns">
              <div className="fd-start-wrap">
                <span className="fd-note fd-start-note" aria-hidden="true"><span>{FRONT.startHere}</span><Arrow /></span>
                <button type="button" className="fd-btn coral" onClick={function(){ onStart({ path:null }); }}>{FRONT.start}</button>
              </div>
              <a className="fd-btn cream" href={INDEX_PATH} onClick={onPlainClick(onIndex)}>{FRONT.seeWork}</a>
            </div>
          </div>
        </section>

        {/* 2. the ticker: a strip of tape across the bottom of the first screen, with the scroll sticker on it */}
        <div className="fd-edge">
        <ScrollSticker words={FRONT.scrollCue} onPress={function(){
          var t = document.getElementById('fdMake'); if (!t) return;
          t.scrollIntoView({ behavior:reduce ? 'auto' : 'smooth', block:'start' });
          var h = document.getElementById('fdMakeTitle'); if (h) h.focus({ preventScroll:true });
        }} />
        <div className={'fd-ticker' + (reduce ? ' still' : '')}>
          <p className="sr-only">{FRONT.ticker.join(', ')}</p>
          <div className="fd-ticker-run" aria-hidden="true">
            {[0, 1].map(function(k){
              return <span className="fd-ticker-set" key={k}>{FRONT.ticker.map(function(t){ return <span key={t}>{t}<b>✸</b></span>; })}</span>;
            })}
          </div>
        </div>
        </div>

        {/* 3. what I make: a tile opens Start something with that choice picked */}
        <section className="fd-make" id="fdMake" aria-labelledby="fdMakeTitle">
          <h2 id="fdMakeTitle" className="fd-h fd-rise" tabIndex={-1}>{FRONT.make.title}<Underline /></h2>
          <ul className="fd-tiles">
            {FRONT.make.tiles.map(function(t, i){
              return (
                <li key={t.name} className="fd-rise" style={{ '--i':i }}>
                  <button type="button" className={'fd-tile c-' + t.color} onClick={function(){ onStart({ path:'project', pick:t.pick }); }}>
                    <span className="fd-tile-name">{t.name}</span>
                    {t.desc && <span className="fd-tile-desc">{t.desc}</span>}
                    <span className="fd-tile-pic"><img src={thumbOf(t.image)} onError={fullOnError(t.image)} alt={'Work for ' + t.of} loading="lazy" /></span>
                    <span className="fd-tile-go">{FRONT.start} →</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* 4. the work: the first cards from Just the work, pinned up */}
        <section className="fd-work" aria-labelledby="fdWorkTitle"><div className="fd-work-in">
          <h2 id="fdWorkTitle" className="fd-h fd-rise">{FRONT.work.title}</h2>
          <ul className="fd-pins">
            {cards.map(function(n, i){
              var src = leadOf(n);
              return (
                <li key={n.id} className="fd-rise" style={{ '--tilt':[-2.5, 1.8, -1.2, 2.4, -1.8, 1.2, -2.2, 2][i % 8] + 'deg' }}>
                  <a className="fd-pin" href={hrefFor(n)} onClick={onPlainClick(function(){ onGo(n, seq); })}>
                    <span className="fd-tape" aria-hidden="true" />
                    <span className="fd-pin-pic">{src && <img src={thumbOf(src)} onError={fullOnError(src)} alt="" loading="lazy" />}</span>
                    <span className="fd-pin-name">{n.label}</span>
                    {n.hub && <span className="fd-pin-part">{n.hub.label}</span>}
                  </a>
                </li>
              );
            })}
            {/* the end of the sideways run: Scott's thumbs-up and the way to every project (only while the run is on) */}
            <li className="fd-run-end" aria-hidden={reduce ? 'true' : undefined}>
              <img className="fd-pop" src={scottThumbs} alt="" loading="lazy" />
              <a className="fd-btn coral" href={INDEX_PATH} onClick={onPlainClick(onIndex)} tabIndex={reduce ? -1 : undefined}>{FRONT.work.more} →</a>
            </li>
          </ul>
          <p className="fd-center">
            <a className="fd-btn" href={INDEX_PATH} onClick={onPlainClick(onIndex)}>{FRONT.work.more} →</a>
          </p>
        </div></section>

        {/* 5. Teach and Build, side by side */}
        <section className="fd-halves" aria-label="Teach and Build">
          <div className="fd-half c-blue fd-rise fd-from-left">
            <div className="fd-half-top">
              <h2 className="fd-h">{teachPage ? <a href={hrefFor(teachPage)} onClick={onPlainClick(function(){ onGo(teachPage); })}>{FRONT.teach.title}</a> : FRONT.teach.title}</h2>
              {FRONT.teach.logo
                ? <img className="fd-logo" src={FRONT.teach.logo} alt="University of Michigan-Flint" width="320" height="320" loading="lazy" />
                : <span className="fd-logo-slot" role="img" aria-label="Logo to come">{FRONT.teach.logoStandIn}</span>}
            </div>
            <p className="fd-half-line">{FRONT.teach.line}</p>
            <span className="fd-half-pic"><img src={thumbOf(FRONT.teach.image)} onError={fullOnError(FRONT.teach.image)} alt="Teaching at UofM Flint" loading="lazy" /></span>
            <button type="button" className="fd-btn" onClick={function(){ onStart({ path:'teaching' }); }}>{FRONT.teach.button}</button>
          </div>
          <div className="fd-half c-teal fd-rise fd-from-right">
            <h2 className="fd-h"><a href={INDEX_PATH} onClick={onPlainClick(function(){ onGo(BYID.build); })}>{FRONT.build.title}</a></h2>
            <p className="fd-half-desc">{FRONT.build.line || (BYID.build && BYID.build.blurb)}</p>
            <ul className="fd-builds">
              {builds.map(function(n){
                var src = leadOf(n);
                return (
                  <li key={n.id}>
                    <a href={hrefFor(n)} onClick={onPlainClick(function(){ onGo(n); })}>
                      <span className="fd-build-pic">{src && <img src={thumbOf(src)} onError={fullOnError(src)} alt="" loading="lazy" />}</span>
                      <span className="fd-build-name">{n.label}</span>
                      {n.page && n.page.lede && <span className="fd-build-line">{n.page.lede}</span>}
                    </a>
                  </li>
                );
              })}
            </ul>
            {/* Build with me opens the partner path, which already shows Scott's heart. The heart beside the button is
               parked (Scott, Dec 20: "Dont like the little character on the build section"); BUILD_HEART brings it back */}
            {BUILD_HEART
              ? <div className="fd-half-end">
                  <button type="button" className="fd-btn" onClick={function(){ onStart({ path:'partner' }); }}>{FRONT.build.button}</button>
                  <img className="fd-me-heart fd-pop" src={scottHeart} alt="" loading="lazy" />
                </div>
              : <button type="button" className="fd-btn" onClick={function(){ onStart({ path:'partner' }); }}>{FRONT.build.button}</button>}
          </div>
        </section>

        {/* 6. kind words: placeholders until Scott sends real ones. With placeholders hidden, only real quotes show,
           and the section waits until there is one */}
        {kindQuotes.length > 0 && <section className="fd-kind" aria-labelledby="fdKindTitle">
          <h2 id="fdKindTitle" className="fd-h fd-rise">{FRONT.kind.title}</h2>
          <ul className="fd-bubbles">
            {kindQuotes.map(function(q, i){
              return (
                <li key={i} className="fd-rise" style={{ '--i':i }}>
                  <figure className="fd-bubble">
                    <blockquote>{q.quote}</blockquote>
                    <figcaption>{q.who}</figcaption>
                  </figure>
                </li>
              );
            })}
          </ul>
        </section>}
      </main>

      {/* 7. the footer */}
      <footer className="fd-foot">
        <div className="fd-foot-words fd-rise">
          <h2 className="fd-h">{FRONT.footer.title}</h2>
          <div className="fd-foot-btns">
            <button type="button" className="fd-btn gold" onClick={function(){ onStart({ path:null }); }}>{FRONT.start}</button>
            <button type="button" className="fd-btn" onClick={function(){ onStart({ path:'hi' }); }}>{FRONT.footer.hi}</button>
          </div>
          <img className="fd-foot-logo" src={seLogoStacked} alt="SE|Design" width="300" height="269" loading="lazy" />
          <ul className="fd-foot-links">
            {LINKEDIN && <li><a href={LINKEDIN.url} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>}
            {INSTAGRAM && <li><a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer">@sedesignpro</a></li>}
            <li><a href={WESSON} target="_blank" rel="noopener noreferrer">Wesson Art</a></li>
            <li><a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a></li>
          </ul>
        </div>
        <div className="fd-foot-me">
          <img className="fd-pop" src={scottCoffee} alt="Scott, drawn as a character, sitting with a coffee" loading="lazy" />
          <span className="fd-note">{FRONT.footer.thanks}</span>
        </div>
      </footer>
    </div>
  );
}
