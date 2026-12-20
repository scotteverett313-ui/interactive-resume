import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROOT, CURIO_ROOT, ABOUT, TITLES, BYID, CURIO_BY_ID, HUB_PAGES, OLD_PARKED, CURIO_PARKED, only } from './content';
import SiteNav from './SiteNav';
import Intro from './Intro';
import BrainMap from './BrainMap';
import NodePage from './NodePage';
import DotNav from './DotNav';
import Crumbs, { saysOf, SAYS_IN_CORNER } from './Crumbs';
import CornerSays from './CornerSays';
import Menu from './Menu';
import StudioPage from './StudioPage';
import StartFlow from './StartFlow';
import ServicesPage from './ServicesPage';
import { START_FLOW } from './start';
import NotesPage from './NotesPage';
import GalleryPage from './GalleryPage';
import LevelCards from './LevelCards';
import HubList from './HubList';
import HubDeck from './HubDeck';
import TryPanel from './TryPanel';
import { TRIES, readTries, saveTries, hidePanel } from './tries';
import WorkScroll from './WorkScroll';
/* IndexPage.js (the five tiles Just the work showed before Nov 30) is parked, not deleted */
import Splash, { wantSplash } from './Splash';
import { pathFor, parsePath, nameFor, settle, sheetFor, lineOf, workSheetFor } from './routes';
import { applySeo, SITE_NAME } from './seo';
import { PALETTES, paletteVars } from './palettes';
import ThemeToggle, { readThemeChoice, saveThemeChoice, THEME_TOGGLE_PARKED } from './ThemeToggle';
import { STATUS } from './studio';
import Fabric, { FABRIC } from './Fabric';
import Static from './Static';
import HubSplash from './HubSplash';
import Home from './Home';
import HubPage from './HubPage';
import FrontDoor, { FRONT_DOOR } from './FrontDoor';
import LogoSplash from './LogoSplash';
import './brain.css';
import './restyle.css';

/* the end of every tab title (SEO pass, Dec 20: was "Inside Scott's Brain"); titles and descriptions are set in seo.js */
var SITE = SITE_NAME;
function isHome(v){ return v.stack.length === 1 && !v.pageNode && !v.sheet; }

/* Owns the pieces of state the brain has:
     stack:  nodes from ROOT down to the level on the map
     page:   { node, instant, seq } the open page, or null. seq is the list it was opened from
             (a level's featured previews), which its Next and Previous step through
     sheet:  a full-screen page over the brain: the services page, the notes, the gallery, or the list, or null
     done:   whether the intro has finished
   Those four decide the address in the browser, and the address decides them (see routes.js).
   Everything animated lives in refs and GSAP, not here. */
export default function BrainExperience(){
  var reduce = useMemo(function(){ return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }, []);
  var location = useLocation(), navigate = useNavigate();
  /* where the visitor arrived. Anywhere but the front door lands straight on that place, with no intro to scroll through */
  var arrived = useMemo(function(){ return parsePath(window.location.pathname); }, []);
  /* with the front door (FrontDoor.js) the intro is parked: the site starts with it already over */
  var [done, setDone] = useState(FRONT_DOOR || reduce || !isHome(arrived)); /* reduced motion skips the intro too */
  /* the name and title card before the character: first visit to the front door, motion allowed */
  var [splash, setSplash] = useState(function(){ return !FRONT_DOOR && wantSplash(isHome(arrived), reduce); });
  var endSplash = useCallback(function(){ setSplash(false); }, []);
  var [stack, setStack] = useState(arrived.stack);
  var [page, setPage] = useState({ node:arrived.pageNode, instant:true });
  var [sheet, setSheet] = useState(arrived.sheet);
  /* light or dark: the visitor's own choice if they have made one, otherwise whatever their device is set to */
  var [themeChoice, setThemeChoice] = useState(readThemeChoice);
  var [deviceDark, setDeviceDark] = useState(function(){ return window.matchMedia('(prefers-color-scheme: dark)').matches; });
  useEffect(function(){
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    function onChange(e){ setDeviceDark(e.matches); }
    if (mq.addEventListener) mq.addEventListener('change', onChange); else mq.addListener(onChange);
    return function(){ if (mq.removeEventListener) mq.removeEventListener('change', onChange); else mq.removeListener(onChange); };
  }, []);
  var mode = themeChoice || (deviceDark ? 'dark' : 'light');
  /* the one-site look has one palette; light and dark mode wait while the front door is on */
  var palette = FRONT_DOOR ? PALETTES.front : PALETTES[mode];
  var vars = useMemo(function(){ return paletteVars(palette); }, [palette]);
  var toggleTheme = useCallback(function(){
    var next = mode === 'dark' ? 'light' : 'dark';
    saveThemeChoice(next);
    setThemeChoice(next);
  }, [mode]);

  var busyRef = useRef(false), modeRef = useRef(null), sceneRef = useRef(null), divedRef = useRef(false);
  /* Just the work's openings, so each is fresh (openIndex, goToNode) */
  var indexSeq = useRef(0);
  var [cardsOn, setCardsOn] = useState(false);
  /* trial switches (tries.js): which ideas are on, and whether their panel shows */
  var [tries, setTries] = useState(readTries);
  /* where the intro is, for the depth bar: 0 the Welcome and the head opening, 1 the Question */
  var [introStep, setIntroStep] = useState(0);
  var setTry = useCallback(function(id, val){
    setTries(function(t){
      var on = Object.assign({}, t.on), me = TRIES.filter(function(x){ return x.id === id; })[0];
      /* the layouts (A1, A2, A3) are alternatives: switching one on switches the others off */
      if (val && me && me.group) TRIES.forEach(function(x){ if (x.group === me.group) on[x.id] = false; });
      on[id] = val; saveTries(on); return { on:on, panel:t.panel };
    });
  }, []);
  /* the menu is open as the speech bubble on the opening screen: the bubble itself steps aside */
  var [menuBubble, setMenuBubble] = useState(false);
  var stageRef = useRef(null), sectionRef = useRef(null), mapLayerRef = useRef(null), dotTagRef = useRef(null), introRef = useRef(null);
  var stackRef = useRef(stack); stackRef.current = stack;
  var pageRef = useRef(page); pageRef.current = page;
  var doneRef = useRef(done); doneRef.current = done;
  var sheetRef = useRef(sheet); sheetRef.current = sheet;

  /* the html-level overrides for this route, and the tab title put back when leaving it */
  useEffect(function(){
    var prev = document.title;
    document.documentElement.classList.add('brain-route');
    return function(){ document.title = prev; document.documentElement.classList.remove('brain-route'); };
  }, []);

  /* ---- addresses: what is on screen and the address bar stay in step, both ways ---- */
  var path = pathFor({ stack:stack, pageNode:page.node, sheet:sheet });
  var pathRef = useRef(path); pathRef.current = path;
  var syncedRef = useRef(false);
  /* something changed on screen: move the address to match. The very first correction replaces the entry,
     so a mistyped address does not sit in the Back history */
  useEffect(function(){
    if (location.pathname !== path) navigate(path, { replace: !syncedRef.current });
    syncedRef.current = true;
    var view = { stack:stack, pageNode:page.node, sheet:sheet };
    applySeo(view, nameFor(view), path);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);
  /* the address changed on its own (Back, Forward): show what it points at */
  useEffect(function(){
    if (location.pathname === pathRef.current) return;
    var v = parsePath(location.pathname);
    modeRef.current = { mode:'instant' };
    setStack(v.stack);
    setPage({ node:v.pageNode, instant:true });
    setSheet(v.sheet);
    if (!isHome(v)) setDone(true);
  }, [location.pathname]);

  /* the page behind the brain, the scrollbar, the text selection, and the phone's browser bar sit outside
     the .brain root, so they get the ground and ink colors copied onto <html> while this route is mounted */
  /* the front door: the top of the site is the gold Home, with pages and full-screen pages opening over it */
  var front = FRONT_DOOR && stack.length === 1;
  useEffect(function(){
    var root = document.documentElement;
    root.style.setProperty('--ground', palette.ground);
    root.style.setProperty('--ink', palette.ink);
    var meta = document.querySelector('meta[name="theme-color"]');
    var prev = meta ? meta.getAttribute('content') : null;
    if (meta) meta.setAttribute('content', front ? '#F2C031' : palette.ground);
    return function(){
      root.style.removeProperty('--ground');
      root.style.removeProperty('--ink');
      if (meta && prev !== null) meta.setAttribute('content', prev);
    };
  }, [palette, front]);

  /* open a node's page. A leaf marked `go` has no page of its own: it opens Work with me, or the gallery */
  /* anchor: a section to open the page at (`sec-<anchor>` on the page), from the map's stickers */
  var openPage = useCallback(function(node, seq, anchor){
    if (node && node.go){ setSheet(sheetFor(node)); return; }
    setPage({ node:node, instant:false, seq:seq || null, anchor:anchor || null });
  }, []);
  var closePage = useCallback(function(instant){
    if (!pageRef.current.node) return;
    setPage({ node:null, instant:!!instant });
  }, []);

  /* go back up to a level in the stack (1 = the brain itself) */
  var goTo = useCallback(function(depth){
    if (busyRef.current) return;
    if (pageRef.current.node) closePage();
    var s = stackRef.current;
    if (depth >= s.length) return;
    /* a level with one thing inside is never shown on its own, so going up skips past it */
    while (depth > 1 && only(s[depth - 1])) depth--;
    modeRef.current = { mode:'rise' };
    setStack(s.slice(0, depth));
  }, [closePage]);

  /* a map item was pressed: go one level deeper, diving out of that item */
  var onDive = useCallback(function(node, item){
    modeRef.current = { mode:'dive', fromItem:item };
    divedRef.current = true;
    /* a level holding a single level carries straight on into it */
    setStack(settle(stackRef.current.concat(node), null).stack);
  }, []);

  /* jump anywhere in the brain from a "Connects to" link: rebuild the path, then land on the page or the level */
  /* seq, when given, is the list the page belongs to: its "Next" carries on through that list */
  var goToNode = useCallback(function(n, seq){
    if (busyRef.current) return;
    /* a jump into the brain can start while the intro is still on screen (from the Gallery, the notes, or
       Work with me). It ends the intro, so the map is what is behind the page when it closes */
    setDone(true);
    /* Can't Stop Thinking About is parked (CURIO_PARKED): a way to it opens About */
    if (CURIO_PARKED && (n === CURIO_ROOT || n.curio)){ n = ABOUT; seq = null; }
    /* an outer-orbit curiosity has no level of its own: its page opens over wherever the map is */
    if (n.curio || n.outside){ closePage(true); openPage(n, seq); return; }
    var line = lineOf(n);
    if (line[0] !== ROOT) return;
    /* the old level pages are parked: a page opens over Home, and a level lands on Just the work, narrowed to it */
    if (OLD_PARKED){
      closePage(true);
      modeRef.current = { mode:'instant' };
      setStack([ROOT]);
      if (n === ROOT){ setSheet(null); return; }
      if (n.kids && n.kids.length){ indexSeq.current += 1; setSheet(Object.assign(workSheetFor(n), { seq:indexSeq.current })); return; }
      if (n.go){ setSheet(sheetFor(n)); return; }
      openPage(n, seq);
      return;
    }
    closePage(true);
    modeRef.current = { mode:'instant' };
    /* single-item levels are passed through on the way, the same as on the map */
    /* the stack holds levels only: a page that lives under a page (Civilla's) opens over its page's level */
    var levels = line.slice(0, -1).filter(function(x){ return x === ROOT || (x.kids && x.kids.length); });
    var at = n.kids && n.kids.length ? settle(line, null) : settle(levels, n);
    setStack(at.stack);
    if (at.go) openPage(at.go); else if (at.pageNode) openPage(at.pageNode, seq);
  }, [closePage, openPage]);

  /* the full-screen pages over the brain */
  /* Start something, the one button (docs/one-site-plan.md, Phase 2). opts: { path, pick }, the way in and what is
     already picked. Each opening is a fresh copy of the flow (seq); it keeps unsent answers itself.
     While START_FLOW is on, Work with me and Contact open it too: the old Work with me page is parked */
  var startSeq = useRef(0);
  var startSomething = useCallback(function(opts){
    startSeq.current += 1;
    setSheet({ type:'start', path:(opts && opts.path) || null, pick:(opts && opts.pick) || null, seq:startSeq.current });
  }, []);
  var openStudio = useCallback(function(){ if (START_FLOW) startSomething(null); else setSheet({ type:'studio' }); }, [startSomething]);
  /* Services: the packages, with the PDF (ServicesPage.js) */
  var openServices = useCallback(function(){ setSheet({ type:'services' }); }, []);
  var openNote = useCallback(function(slug){ setSheet({ type:'notes', slug:slug || null }); }, []);
  /* Just the work. Each opening is fresh (seq), with all the work on show unless a filter is given */
  var openIndex = useCallback(function(filter){
    indexSeq.current += 1;
    setSheet({ type:'index', at:null, filter:typeof filter === 'string' ? filter : null, seq:indexSeq.current });
  }, []);
  /* the Gallery is parked with the old pages: its ways in open Just the work */
  var openGallery = useCallback(function(){ if (OLD_PARKED) openIndex(); else setSheet({ type:'gallery', node:null }); }, [openIndex]);
  var closeSheet = useCallback(function(){ setSheet(null); }, []);
  /* a page's own button, for example "Book a workshop or talk". `start` is the path it opens Start something on */
  var onAction = useCallback(function(action){
    if (!action || action.go !== 'studio') return;
    if (START_FLOW) startSomething({ path:action.start || null, pick:action.pick || null }); else openStudio();
  }, [openStudio, startSomething]);
  /* a note's "Connects to": leave the notes and land in the brain */
  var goToNodeFromSheet = useCallback(function(n, seq){ setSheet(null); goToNode(n, seq); }, [goToNode]);

  /* a sticker on the opening screen was pressed: leave the intro and land where it points */
  var onSticker = useCallback(function(go){
    /* 'curio#books': Can't Stop Thinking About, opened at its Books section */
    var hash = go.indexOf('#'), anchor = hash > 0 ? go.slice(hash + 1) : null;
    if (anchor) go = go.slice(0, hash);
    if (go === 'studio'){ openStudio(); return; }
    if (go === 'notes'){ openNote(null); return; }
    if (go === 'gallery'){ openGallery(); return; }
    var n = go === CURIO_ROOT.id ? CURIO_ROOT : (BYID[go] || CURIO_BY_ID[go]);
    if (!n || n === ROOT) return;
    setDone(true);
    if (n.curio || n.outside){ setSheet(null); openPage(n, null, anchor); } else goToNode(n);
  }, [openStudio, openNote, openGallery, openPage, goToNode]);

  /* from a curiosity page, jump straight into the hub it feeds */
  var diveTo = useCallback(function(id){
    if (OLD_PARKED){ if (BYID[id]) goToNode(BYID[id]); return; }
    closePage(true);
    if (sceneRef.current) sceneRef.current.activateById(id);
  }, [closePage, goToNode]);

  /* the scrub reached the end, or Skip was pressed: Intro parks its timeline at 1 when done flips */
  var finishIntro = useCallback(function(){
    if (doneRef.current) return;
    setDone(true);
  }, []);
  /* back to the top of the brain, rewind the intro, and let scroll drive it again */
  var replayIntro = useCallback(function(){
    if (busyRef.current) return;
    closePage(true);
    setSheet(null);
    modeRef.current = { mode:'instant' };
    setStack([ROOT]);
    /* the intro is parked behind the front door: this is the way home instead */
    if (!FRONT_DOOR) setDone(false);
  }, [closePage]);
  /* the depth bar's Question dot: replay the intro and scroll down to where the Question is up */
  var backToQuestion = useCallback(function(){
    if (busyRef.current) return;
    replayIntro();
    /* two frames: one for the intro to be put back, one for its scroll trigger to measure the section */
    requestAnimationFrame(function(){ requestAnimationFrame(function(){
      var sec = sectionRef.current, intro = introRef.current; if (!sec || !intro) return;
      window.scrollTo(0, Math.round((sec.offsetHeight - window.innerHeight) * intro.questionAt()));
    }); });
  }, [replayIntro]);
  /* with a page or a full-screen page over the front door, the front door is out of reach for the keyboard and screen readers */
  var covered = !!(page.node || sheet);
  useEffect(function(){
    var fd = document.getElementById('frontDoor');
    if (fd) fd.inert = covered;
  }, [covered, stack]);
  /* the map sits under the character until the intro is over: out of reach for the keyboard and screen readers
     until then, so Tab goes from the stickers straight to the menu */
  useEffect(function(){ if (mapLayerRef.current) mapLayerRef.current.inert = !done; }, [done]);
  /* whenever the intro starts or ends, the section height changes; start from the top either way */
  useLayoutEffect(function(){ window.scrollTo(0, 0); }, [done]);

  var onBack = useCallback(function(){
    if (pageRef.current.node) closePage(); else goTo(stackRef.current.length - 1);
  }, [closePage, goTo]);

  /* Escape goes up a level */
  useEffect(function(){
    function onKey(e){
      if (e.key !== 'Escape') return;
      if (sheetRef.current){ setSheet(null); return; }
      if (!doneRef.current) return;
      if (pageRef.current.node) closePage(); else if (stackRef.current.length > 1) goTo(stackRef.current.length - 1);
    }
    document.addEventListener('keydown', onKey);
    return function(){ document.removeEventListener('keydown', onKey); };
  }, [closePage, goTo]);

  /* the intro reports how far the map has come together; the map moves its own parts to match */
  /* how far the map has arrived in the intro, 0 to 1: Home's holes open with it */
  var arrivalRef = useRef(1);
  var onMapArrival = useCallback(function(p){ arrivalRef.current = p; if (sceneRef.current) sceneRef.current.setArrival(p); }, []);
  /* a hole on Home was pressed (and has grown to fill the screen): open what it leads to */
  var openFromHome = useCallback(function(it){ if (it.gallery) openGallery(); else goToNode(it.node); }, [openGallery, goToNode]);
  /* the map only needs drawing once it is on screen: after the intro, or from partway through the zoom */
  var mapShowing = useCallback(function(){ return doneRef.current || (!!introRef.current && introRef.current.mapShowing()); }, []);

  var atTop = stack.length === 1;
  /* which of the menu's links is the page on screen */
  var navCurrent = sheet && sheet.type === 'index' ? 'work'
    : sheet && sheet.type === 'services' ? 'services'
    : page.node === ABOUT ? 'about' : null;
  /* a level marked view:'cards' shows as a row of cards over the map, with the map's blobs put away.
     Arriving by a dive, the cards wait for the blob that was pressed to finish swelling; any other way in
     (a link, an address, Back) they are there at once */
  var level = stack[stack.length - 1], wantCards = done && level.view === 'cards';
  /* trial A1: on Work's level, the name list stands in for the blobs */
  var onWork = done && !sheet && stack.length === 2 && stack[1].id === 'work';
  var listOn = !!tries.on.a1 && onWork;
  /* trial A2: on Work's level, a stack of big cards stands in for the blobs */
  var deckOn = !!tries.on.a2 && !listOn && onWork;
  /* a hub page instead of the map inside a gravity point, unless a trial is showing there */
  var hubOn = HUB_PAGES && stack.length >= 2 && !listOn && !deckOn && !(tries.on.a3 && onWork);
  useLayoutEffect(function(){
    var dived = divedRef.current; divedRef.current = false;
    if (!wantCards){ setCardsOn(false); return undefined; }
    if (!dived || reduce){ setCardsOn(true); return undefined; }
    var id = setTimeout(function(){ setCardsOn(true); }, 620);
    return function(){ clearTimeout(id); };
  }, [wantCards, level, reduce]);

  /* Scott's line on a rich level (content.js), said from the bottom left corner (CornerSays.js) */
  var cornerSays = saysOf(done && !atTop, stack);
  var statusBtn = (
    <button id="statusBtn" className="chip-btn" type="button" onClick={openStudio}
      aria-label={(STATUS.open ? STATUS.label + '. ' : '') + (START_FLOW ? 'Start something' : 'Work with me')}>
      {STATUS.open && <i className="open-dot" aria-hidden="true" />}{STATUS.open ? STATUS.label : (START_FLOW ? 'Start something' : 'Work with me')}
    </button>
  );

  return (
    <div className={'brain' + (FRONT_DOOR ? ' one-site' : '')} data-scheme={palette.scheme} style={vars}>
      <section id="intro" ref={sectionRef} className={done ? 'done' : undefined} aria-label="Intro">
        <div className={'stage' + (done ? ' is-done' : '') + (wantCards && cardsOn ? ' cards-on' : '') + (menuBubble ? ' menu-bubble' : '') + (splash ? ' splashing' : '') + (done && stack.length === 1 && !page.node ? ' at-root' : '') + (listOn ? ' try-list' : '') + (deckOn ? ' try-deck' : '') + (tries.on.a3 && onWork ? ' try-tags' : '') + (FABRIC.constellations ? '' : ' no-net') + (stack.length === 1 ? ' home-on' : '') + (hubOn ? ' hub-on' : '')} id="stage" ref={stageRef}>
          {/* the brain itself: off at the top of the site while the front door stands there */}
          {!front && <>
          <Fabric ink={palette.ink} scheme={palette.scheme} reduce={reduce} />
          {/* the hub pages' background: a dark, still static in place of the fabric (Dec 1) */}
          <Static ink={palette.ink} scheme={palette.scheme} />
          <div className="grain" aria-hidden="true" />
          {splash && <Splash onDone={endSplash} />}
          <Intro ref={introRef} stageRef={stageRef} sectionRef={sectionRef} mapLayerRef={mapLayerRef} dotTagRef={dotTagRef}
            reduce={reduce} done={done} onFinish={finishIntro} onMapArrival={onMapArrival} onSticker={onSticker} onStep={setIntroStep} />
          <BrainMap stack={stack} done={done} reduce={reduce}
            busyRef={busyRef} modeRef={modeRef} sceneRef={sceneRef} mapLayerRef={mapLayerRef}
            mapShowing={mapShowing} onDive={onDive} onOpenPage={openPage} onSticker={onSticker} labels={!!tries.on.a3}>
            <Home active={stack.length === 1 && !page.node && !sheet} reduce={reduce} arrivalRef={arrivalRef}
              strength={FABRIC.strength[palette.scheme] || FABRIC.strength.dark} onOpen={openFromHome} />
            <HubPage node={hubOn ? stack[stack.length - 1] : null} active={hubOn && !page.node && !sheet} reduce={reduce} onOpen={goToNode} />
          </BrainMap>
          {/* a gravity point's opening title (Teach) */}
          <HubSplash hub={hubOn ? stack[1] : null} active={hubOn && !page.node && !sheet} blocked={splash || !done} reduce={reduce} />
          {listOn && <HubList node={stack[1]} reduce={reduce} onOpen={function(n){ openPage(n); }} onBack={function(){ goTo(1); }}
            from={window.innerWidth < window.innerHeight * .8 ? [.32, .3] : [.27, .37]} />}
          {deckOn && <HubDeck node={stack[1]} reduce={reduce} onOpen={function(n){ openPage(n); }} />}
          {/* the opening title is a speech bubble; it stays mounted so the intro can fade it.
              The map title shows at the top level of the map */}
          <div id="homeTitle" className="site-title" aria-hidden={done}>
            <div className="bubble">
              <h1>{TITLES.home.title}</h1>
              {TITLES.home.sub && <p>{TITLES.home.sub}</p>}
              {/* the bubble's tail, pointing down at the character */}
              <svg className="tail" viewBox="0 0 46 40" width="46" height="40" aria-hidden="true">
                <path className="tail-shade" d="M7 7.5 L45 44 L33 7.5 Z" />
                <path className="tail-fill" d="M2 -0.5 L2 1.5 L40 38 L28 1.5 L28 -0.5 Z" />
                <path className="tail-line" d="M2 1.5 L40 38 L28 1.5" />
              </svg>
            </div>
          </div>
          {/* the Question beat: the speech bubble grown into a question, with a button per gravity point. The intro
              fades it in and out on the scroll (Intro.js); its buttons can be pressed or tabbed to only while it shows */}
          <div id="question" className="site-title" aria-hidden={done}>
            <div className="bubble">
              <h2>{TITLES.question.title}</h2>
              <div className="q-ways">
                {TITLES.question.ways.map(function(w){
                  return (
                    <button type="button" key={w[0]} className="q-way" id={'q-' + w[0]} onClick={function(){ onSticker(w[0]); }}>
                      <span className="chip-btn">{w[1]}</span>{w[2] && <span className="q-line">{w[2]}</span>}
                    </button>
                  );
                })}
              </div>
              <svg className="tail" viewBox="0 0 46 40" width="46" height="40" aria-hidden="true">
                <path className="tail-shade" d="M7 7.5 L45 44 L33 7.5 Z" />
                <path className="tail-fill" d="M2 -0.5 L2 1.5 L40 38 L28 1.5 L28 -0.5 Z" />
                <path className="tail-line" d="M2 1.5 L40 38 L28 1.5" />
              </svg>
            </div>
          </div>
          {done && atTop && !page.node && !sheet && (
            <div id="mapTitle" className="site-title">
              <h1>{TITLES.map.title}</h1>
              {TITLES.map.sub && <p>{TITLES.map.sub}</p>}
            </div>
          )}
          {/* at the top level the title takes the crumbs' corner; there is nowhere to go back to from there */}
          {wantCards && cardsOn && <LevelCards node={level} onOpen={openPage} />}
          <Crumbs done={done && !atTop} stack={stack} pageNode={page.node} onBack={onBack} onGoTo={goTo} />
          {/* every way out sits in one menu, top right: the bottom of the screen is left to the character and the map */}
          <Menu done={done} path={location.pathname} hidden={!!page.node} onOpen={setMenuBubble}
            onIndex={openIndex} onAbout={function(){ goToNode(ABOUT); }} onStudio={openStudio} onGallery={openGallery} onNotes={function(){ openNote(null); }}
            onSkip={finishIntro} onReplay={replayIntro} replayLabel={FRONT_DOOR ? 'Home' : null} studioLabel={START_FLOW ? 'Start something' : null} />
          {/* along the bottom: the status, which opens Work with me, and Just the work. Pages cover them */}
          <div id="siteBar" hidden={!!page.node}>
            {/* Scott's face sits beside the status on a rich level, and his line pops up over it */}
            {SAYS_IN_CORNER && cornerSays
              ? <div className="sb-left">
                  <CornerSays says={cornerSays} levelId={stack[stack.length - 1].id} hubId={stack[stack.length - 1].hub.id} />
                  {statusBtn}
                </div>
              : statusBtn}
            <button id="justWork" className="chip-btn" type="button" onClick={openIndex} aria-label="Just the work">
              <span className="jw-full" aria-hidden="true">Just the work →</span><span className="jw-short" aria-hidden="true">The work →</span>
            </button>
          </div>
          {!THEME_TOGGLE_PARKED && <ThemeToggle mode={mode} onToggle={toggleTheme} />}
          {tries.panel && <TryPanel on={tries.on} onChange={setTry} onHide={function(){ hidePanel(); setTries(function(t){ return { on:t.on, panel:false }; }); }} />}
          {/* the depth dots are for the intro and the map; a page or a full-screen page has its own way back */}
          {!page.node && !sheet && (
            <DotNav done={done} stack={stack} pageNode={null} tagRef={dotTagRef} onReplay={replayIntro}
              introStep={introStep} onQuestion={backToQuestion} onGoTo={function(d){ goTo(d); }} />
          )}
          </>}
          {FRONT_DOOR && <LogoSplash />}
          {front && <FrontDoor reduce={reduce} covered={covered} onGo={goToNode} onStart={startSomething} onIndex={openIndex} onServices={openServices} />}
          {/* the one menu over every page and full-screen page (Start something has its own Close) */}
          {FRONT_DOOR && (page.node || (sheet && sheet.type !== 'start')) && (
            <SiteNav fixed current={navCurrent}
              onHome={function(){ closePage(true); setSheet(null); }}
              onWork={function(){ closePage(true); openIndex(); }} onAbout={function(){ setSheet(null); goToNode(ABOUT); }}
              onServices={function(){ closePage(true); openServices(); }} onStart={function(){ startSomething(null); }} />
          )}
          <NodePage node={page.node} instant={page.instant} seq={page.seq} anchor={page.anchor} stack={stack} reduce={reduce}
            onBack={function(){ closePage(); }} onGoToNode={goToNode} onDiveTo={diveTo} onOpenPage={openPage} onAction={onAction} />
          {sheet && sheet.type === 'studio' && <StudioPage onClose={closeSheet} onGoToNode={goToNodeFromSheet} />}
          {sheet && sheet.type === 'services' && <ServicesPage reduce={reduce} onStart={startSomething} onClose={closeSheet} />}
          {sheet && sheet.type === 'start' && <StartFlow key={'sf-' + (sheet.seq || 0)} path={sheet.path} pick={sheet.pick} reduce={reduce} onClose={closeSheet} />}
          {sheet && sheet.type === 'gallery' && <GalleryPage node={sheet.node} reduce={reduce} onClose={closeSheet} onGoToNode={goToNodeFromSheet} onIndex={openIndex} />}
          {sheet && sheet.type === 'index' && <WorkScroll key={'ws-' + (sheet.at || '') + '-' + (sheet.filter || '') + '-' + (sheet.seq || 0)} at={sheet.at} filter={sheet.filter || null} reduce={reduce} siteTitle={SITE} onClose={closeSheet} onGoToNode={goToNodeFromSheet} onAction={onAction} />}
          {sheet && sheet.type === 'notes' && (
            <NotesPage slug={sheet.slug} onClose={closeSheet} onOpenNote={openNote} onGoToNode={goToNodeFromSheet} onStudio={openStudio} />
          )}
        </div>
      </section>
    </div>
  );
}
