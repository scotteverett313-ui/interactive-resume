import React, { useEffect, useRef, useState } from 'react';
import { FRONT, FRONT_DOOR, BYID, CURIO_ROOT, ABOUT } from './content';
import { GRID, leadOf } from './WorkScroll';
import { thumbOf, fullOnError } from './gallery';
import { pathFor, slugOf, INDEX_PATH, STUDIO_PATH } from './routes';
import { STATUS, SOCIALS } from './studio';
import { CONTACT_EMAIL } from '../emailConfig';
import scottWave from './art/scott-wave.webp';
import scottCoffee from './art/scott-sitting-coffee.webp';
import stickerCup from './art/coffee/sticker-cup.webp';
import stickerComputer from './art/coffee/sticker-computer.webp';
import stickerStylus from './art/coffee/sticker-stylus.webp';
import stickerPapers from './art/coffee/sticker-papers.webp';
import './front.css';

/* The front door (Dec 17, docs/one-site-plan.md, Phase 1). A gold Home that leads with the work, in Scott's
   own voice, with one button everywhere: Start something.

   FRONT_DOOR (in content.js) true: the front door is the top of the site. The splash, the brain zoom intro, the "What are you looking
   for?" bubble and the It All Connects map are parked behind it, not deleted. false brings all of them back.

   The words are FRONT in content.js. Start something opens Work with me for now; the Start something flow
   (Phase 2) takes its place and reads the path and the pick each button sends.

     reduce:   reduced motion: no ticker, no wiggle, no rise-in
     onGo:     go to a node (a hub, a project page, About, Can't Stop Thinking About), with the list for its Next
     onStart:  Start something, with { path, pick } ('project', 'partner', 'teaching', 'hi')
     onIndex:  Just the work */
export { FRONT_DOOR };

var ART = { cup:stickerCup, computer:stickerComputer, stylus:stickerStylus, papers:stickerPapers };
var LINKEDIN = SOCIALS.filter(function(s){ return s.label === 'LinkedIn'; })[0];
var INSTAGRAM = SOCIALS.filter(function(s){ return s.label === 'Instagram'; })[0];
var WESSON = 'https://wessonart.com';

/* where a sticker or a nav link goes: a node, or one of the front door's own ways */
function nodeFor(go){
  if (go === 'curio') return CURIO_ROOT;
  if (go === 'about') return ABOUT;
  return BYID[go] || null;
}
function hrefFor(n){ return n ? pathFor({ stack:[], pageNode:n.kids && n.kids.length ? null : n, sheet:null }) : '/'; }
function hubHref(id){ return '/' + slugOf(BYID[id]); }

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
      style={{ left:(s.at[0] * 100) + '%', top:(s.at[1] * 100) + '%', '--tilt':s.tilt + 'deg', transform:'translate(' + pos.x + 'px,' + pos.y + 'px)' }}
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

function Arrow(){
  return (
    <svg className="fd-arrow" viewBox="0 0 120 70" aria-hidden="true">
      <path d="M6 10 C 30 6, 64 12, 86 36 C 92 43, 96 50, 98 58" />
      <path d="M86 52 L 99 61 L 106 46" />
    </svg>
  );
}
function Underline(){
  return (
    <svg className="fd-underline" viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true">
      <path d="M4 12 C 60 4, 140 4, 296 9" />
    </svg>
  );
}

export default function FrontDoor({ reduce, onGo, onStart, onIndex }){
  var ref = useRef(null);
  var [navOpen, setNavOpen] = useState(false);

  /* cards and sections rise in as they come up the screen */
  useEffect(function(){
    var el = ref.current; if (!el) return undefined;
    var items = [].slice.call(el.querySelectorAll('.fd-rise'));
    if (reduce || !('IntersectionObserver' in window)){ items.forEach(function(x){ x.classList.add('in'); }); return undefined; }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if (en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { root:el, rootMargin:'0px 0px -8% 0px' });
    items.forEach(function(x){ io.observe(x); });
    return function(){ io.disconnect(); };
  }, [reduce]);

  function go(where){
    setNavOpen(false);
    if (where === 'start'){ onStart({ path:null }); return; }
    var n = nodeFor(where); if (n) onGo(n);
  }
  function toMake(){
    setNavOpen(false);
    var t = ref.current && ref.current.querySelector('#fdMake');
    if (t){ t.scrollIntoView({ behavior:reduce ? 'auto' : 'smooth' }); var h = t.querySelector('h2'); if (h) h.focus({ preventScroll:true }); }
  }

  var cards = GRID.slice(0, FRONT.workCount);
  var seq = { pages:cards.map(function(c){ return { node:c, name:c.label }; }), soft:false };
  var builds = FRONT.build.projects.map(function(id){ return BYID[id]; }).filter(Boolean);
  var navLinks = [['work', 'Work'], ['teach', 'Teach'], ['build', 'Build'], ['about', 'About']];

  return (
    <div id="frontDoor" ref={ref}>
      <header className="fd-nav">
        <a className="fd-mark" href="/" onClick={onPlainClick(function(){ ref.current.scrollTo({ top:0, behavior:reduce ? 'auto' : 'smooth' }); })}>
          SE<span aria-hidden="true">|</span><span className="sr-only"> </span>DESIGN
        </a>
        {STATUS.open && <span className="fd-status"><i aria-hidden="true" />{STATUS.label}</span>}
        <button type="button" className="fd-burger" aria-expanded={navOpen} aria-controls="fdLinks" onClick={function(){ setNavOpen(!navOpen); }}>
          {navOpen ? 'Close' : 'Menu'}
        </button>
        <nav id="fdLinks" className={'fd-links' + (navOpen ? ' open' : '')} aria-label="Main">
          <a href="#what-i-make" onClick={onPlainClick(toMake)}>What I make</a>
          {navLinks.map(function(l){
            return <a key={l[0]} href={l[0] === 'about' ? hrefFor(ABOUT) : hubHref(l[0])} onClick={onPlainClick(function(){ go(l[0]); })}>{l[1]}</a>;
          })}
          {/* on a phone the nav's Start something button folds into the menu */}
          <a className="fd-links-start" href={STUDIO_PATH} onClick={onPlainClick(function(){ go('start'); })}>{FRONT.start} →</a>
        </nav>
        <button type="button" className="fd-btn coral fd-nav-start" onClick={function(){ onStart({ path:null }); }}>{FRONT.start}</button>
      </header>

      <main>
        {/* 1. the hero: the big hello, Scott waving in front of it, and stickers to pick up */}
        <section className="fd-hero" aria-labelledby="fdTitle">
          <div className="fd-hero-stage">
            <h1 id="fdTitle" className="fd-giant">{FRONT.title}</h1>
            <div className="fd-wave-wrap">
              <img className="fd-wave" src={scottWave} alt="Scott, drawn as a character, waving" />
              <Bubble lines={FRONT.bubble} reduce={reduce} onPress={function(){ onStart({ path:null }); }} />
            </div>
            {FRONT.stickers.map(function(s){ return <Sticker key={s.id} s={s} onPress={go} reduce={reduce} />; })}
          </div>
          <div className="fd-hello">
            <p>{FRONT.hello}</p>
            <div className="fd-hero-btns">
              <div className="fd-start-wrap">
                <span className="fd-note" aria-hidden="true">{FRONT.startHere}<Arrow /></span>
                <button type="button" className="fd-btn coral big" onClick={function(){ onStart({ path:null }); }}>{FRONT.start}</button>
              </div>
              <a className="fd-btn cream big" href={INDEX_PATH} onClick={onPlainClick(onIndex)}>{FRONT.seeWork}</a>
            </div>
          </div>
        </section>

        {/* 2. the ticker */}
        <div className={'fd-ticker' + (reduce ? ' still' : '')}>
          <p className="sr-only">{FRONT.ticker.join(', ')}</p>
          <div className="fd-ticker-run" aria-hidden="true">
            {[0, 1].map(function(k){
              return <span className="fd-ticker-set" key={k}>{FRONT.ticker.map(function(t){ return <span key={t}>{t}<b>✸</b></span>; })}</span>;
            })}
          </div>
        </div>

        {/* 3. what I make: a tile opens Start something with that choice picked */}
        <section className="fd-make" id="fdMake" aria-labelledby="fdMakeTitle">
          <h2 id="fdMakeTitle" className="fd-h" tabIndex={-1}>{FRONT.make.title}<Underline /></h2>
          <ul className="fd-tiles">
            {FRONT.make.tiles.map(function(t){
              return (
                <li key={t.name} className="fd-rise">
                  <button type="button" className={'fd-tile c-' + t.color} onClick={function(){ onStart({ path:'project', pick:t.pick }); }}>
                    <span className="fd-tile-name">{t.name}</span>
                    <span className="fd-tile-pic"><img src={thumbOf(t.image)} onError={fullOnError(t.image)} alt={'Work for ' + t.of} loading="lazy" /></span>
                    <span className="fd-tile-go">{FRONT.start} →</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* 4. the work: the first cards from Just the work, pinned up */}
        <section className="fd-work" aria-labelledby="fdWorkTitle">
          <h2 id="fdWorkTitle" className="fd-h">{FRONT.work.title}</h2>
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
          </ul>
          <p className="fd-center">
            <a className="fd-btn" href={INDEX_PATH} onClick={onPlainClick(onIndex)}>{FRONT.work.more} →</a>
          </p>
        </section>

        {/* 5. Teach and Build, side by side */}
        <section className="fd-halves" aria-label="Teach and Build">
          <div className="fd-half c-blue">
            <h2 className="fd-h"><a href={hubHref('teach')} onClick={onPlainClick(function(){ go('teach'); })}>{FRONT.teach.title}</a></h2>
            <p className="fd-half-line">{FRONT.teach.line}</p>
            <span className="fd-half-pic"><img src={thumbOf(FRONT.teach.image)} onError={fullOnError(FRONT.teach.image)} alt="Teaching at UofM Flint" loading="lazy" /></span>
            <button type="button" className="fd-btn" onClick={function(){ onStart({ path:'teaching' }); }}>{FRONT.teach.button}</button>
          </div>
          <div className="fd-half c-teal">
            <h2 className="fd-h"><a href={hubHref('build')} onClick={onPlainClick(function(){ go('build'); })}>{FRONT.build.title}</a></h2>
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
            <button type="button" className="fd-btn" onClick={function(){ onStart({ path:'partner' }); }}>{FRONT.build.button}</button>
          </div>
        </section>

        {/* 6. kind words: placeholders until Scott sends real ones */}
        <section className="fd-kind" aria-labelledby="fdKindTitle">
          <h2 id="fdKindTitle" className="fd-h">{FRONT.kind.title}</h2>
          <ul className="fd-bubbles">
            {FRONT.kind.quotes.map(function(q, i){
              return (
                <li key={i} className="fd-rise">
                  <figure className="fd-bubble">
                    <blockquote>{q.quote}</blockquote>
                    <figcaption>{q.who}</figcaption>
                  </figure>
                </li>
              );
            })}
          </ul>
        </section>
      </main>

      {/* 7. the footer */}
      <footer className="fd-foot">
        <div className="fd-foot-words">
          <h2 className="fd-h">{FRONT.footer.title}</h2>
          <div className="fd-foot-btns">
            <button type="button" className="fd-btn gold big" onClick={function(){ onStart({ path:null }); }}>{FRONT.start}</button>
            <button type="button" className="fd-btn" onClick={function(){ onStart({ path:'hi' }); }}>{FRONT.footer.hi}</button>
          </div>
          <ul className="fd-foot-links">
            {LINKEDIN && <li><a href={LINKEDIN.url} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>}
            {INSTAGRAM && <li><a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer">@sedesignpro</a></li>}
            <li><a href={WESSON} target="_blank" rel="noopener noreferrer">Wesson Art</a></li>
            <li><a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a></li>
          </ul>
        </div>
        <div className="fd-foot-me">
          <img src={scottCoffee} alt="Scott, drawn as a character, sitting with a coffee" loading="lazy" />
          <span className="fd-note">{FRONT.footer.thanks}</span>
        </div>
      </footer>
    </div>
  );
}
