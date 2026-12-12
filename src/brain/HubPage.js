import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { only } from './content';
import PlaceholderIcon from './icons';
import ClientRow from './ClientRow';

/* A hub page (Nov 30, Part 4): what Work, Teach and Build (and a level inside one, like SE|Design) look like
   instead of the map. One big blob card per thing inside: Scott's drawn icon, the title, a quick description.
   The go-deeper things sit smaller below: the pages inside a `more` level ("Go deeper", "More"), and the pages
   that live under a page (Civilla's).

   A card for a page opens its project page; a card for a level opens that level's own hub page.

     node       the level showing (the top of the stack)
     reduce     reduced motion: the cards are simply there
     onOpen(n)  a card was pressed

   Where the words come from:
     icon         the node's `icon` (a path in public/); a placeholder icon from icons.js until Scott's drawing arrives
     title        the node's label
     the line     a page: its lede (or its study's line); a level: what it says, else its blurb
     the tag      the node's `role` or `sub` (Design Researcher, Community Partnerships)
   It sits under the bar of crumbs (Back, where you are, and the narrator line), which it measures so it never
   runs under it. */

var bracketed = function(t){ return typeof t === 'string' && /^\[.*\]$/.test(t); };

/* Text in [brackets] is a placeholder: shown dashed-underlined so it is obvious what is still blank */
function Ph({ text }){
  return (
    <>
      {String(text).split(/(\[[^\]]*\])/).map(function(s, i){
        return /^\[.*\]$/.test(s) ? <span className="ph" key={i}>{s}</span> : s;
      })}
    </>
  );
}

/* the line under a card's title */
function lineOf(n){
  if (n.card && n.card.line) return n.card.line;
  if (n.extra) return n.line || '[Quick description]';
  if (n.kids && n.kids.length) return n.says || n.blurb || '[Quick description]';
  var p = n.page || {};
  return p.lede || (p.study && p.study.sub) || '[Quick description]';
}
/* a level passes straight through to its one thing */
function through(n){ for (var o = only(n); o; o = only(o)) n = o; return n; }

/* the big cards and the small ones, for a level */
export function cardsOf(level){
  var big = [], small = [];
  (level.kids || []).forEach(function(k){
    if (k.more){ (k.kids || []).forEach(function(x){ small.push(through(x)); }); return; }
    big.push(only(k) ? through(k) : k);
  });
  big.forEach(function(k){ (k.subs || []).forEach(function(x){ small.push(x); }); });
  /* cards for things off the site (Teach's Digital guides) */
  (level.extras || []).forEach(function(x){ small.push(Object.assign({ extra:true, hub:level.hub || level }, x)); });
  return { big:big, small:small };
}

/* one blob shape per card, by its place, so the row does not look stamped out */
var SHAPES = [
  '58% 42% 55% 45% / 48% 60% 40% 52%',
  '46% 54% 42% 58% / 56% 44% 58% 42%',
  '52% 48% 60% 40% / 42% 55% 45% 58%',
  '44% 56% 50% 50% / 60% 40% 56% 44%'
];

var ready = function(url){ return !!url && !/\[/.test(url); };

/* parked (Dec 11, Scott: "I want remove all go deeper under the blobs on all pages"): no hub page shows the small
   "Go deeper" / "More" row under its big cards (Build's VaultMark, Teach's Digital guides). The pages stay at their
   addresses and in Just the work. Civilla's project page keeps its own Go deeper list. false brings the rows back */
var SMALL_ROWS_PARKED = true;

/* parked (Dec 12, Scott: "Remove icon on blobs"): the blob cards show no icon ring. A card with its own picture
   (Teach) keeps the picture. The icons (icons.js, a node's `icon`) stay in the code; false brings them back */
var ICONS_PARKED = true;

function Card({ n, i, small, onOpen }){
  var icon = n.icon || (n.page && n.page.icon);
  /* a picture instead of the icon: a node's card picture, or an extra's own (UofM Flint, the Digital guides) */
  var pic = (n.card && n.card.image) || (n.extra && n.image) || null;
  var tag = n.role || n.sub;
  var line = lineOf(n);
  var level = !!(n.kids && n.kids.length);
  /* an extra opens its link in a new tab; until the link is in it says "Coming soon" and is not a button at all */
  var soon = n.extra && !ready(n.url);
  var inside = (
    <>
      {(pic || !ICONS_PARKED) && (
        <span className={'hc-icon' + (pic ? ' pic' : '')} aria-hidden="true">
          {pic
            ? (bracketed(pic) ? <span className="hc-ph"><span className="ph">{pic}</span></span> : <img src={pic} alt="" />)
            : /* Scott's drawing when it is in; until then a placeholder icon (icons.js) */
              (icon && !bracketed(icon) ? <img src={icon} alt="" /> : <PlaceholderIcon id={n.alias || n.id} />)}
        </span>
      )}
      <span className="hc-words">
        {tag && <span className="hc-tag">{tag}</span>}
        <span className="hc-title">{n.label}</span>
        {(!small || n.extra) && <span className="hc-line"><Ph text={line} /></span>}
        {soon && <span className="hc-soon">Coming soon</span>}
      </span>
      {!soon && <span className="hc-go" aria-hidden="true">{n.extra ? '↗' : level ? '↘' : '→'}</span>}
    </>
  );
  return (
    <li className={'hub-card' + (small ? ' small' : ' big') + (soon ? ' soon' : '') + (pic ? ' has-pic' : (ICONS_PARKED ? ' no-icon' : '')) + ' in-' + (n.hub ? n.hub.id : n.id)} style={{ '--i':i, '--shape':SHAPES[i % SHAPES.length] }}>
      {soon
        ? <div className="hc-box">{inside}</div>
        : n.extra
          ? <a className="hc-box" href={n.url} target="_blank" rel="noopener noreferrer" aria-label={n.label + ', opens in a new tab'}>{inside}</a>
          : <button type="button" className="hc-box" onClick={function(){ onOpen(n); }} aria-label={n.label + (tag ? ', ' + tag : '') + (level ? ', go deeper' : ', open page')}>{inside}</button>}
    </li>
  );
}

export default function HubPage({ node, active, reduce, onOpen }){
  var ref = useRef(null);
  /* start below the bar of crumbs and the narrator line, whatever room they take */
  useLayoutEffect(function(){
    var el = ref.current; if (!el) return;
    function fit(){
      var c = document.querySelector('#crumbs'), stage = el.parentNode && el.parentNode.getBoundingClientRect();
      var below = c && !c.hidden ? c.getBoundingClientRect().bottom - (stage ? stage.top : 0) : 0;
      el.style.setProperty('--below', Math.max(64, Math.round(below + 6)) + 'px');
    }
    fit();
    var t = setTimeout(fit, 80);
    window.addEventListener('resize', fit);
    return function(){ clearTimeout(t); window.removeEventListener('resize', fit); };
  }, [node, active]);
  /* a new level starts at its top */
  useEffect(function(){ if (ref.current) ref.current.scrollTop = 0; }, [node]);

  if (!node) return <div id="hubPage" ref={ref} aria-hidden="true" />;
  var c = cardsOf(node);
  var moreName = (node.kids || []).filter(function(k){ return k.more; }).map(function(k){ return k.label; })[0] || 'Go deeper';
  return (
    <div id="hubPage" ref={ref} className={(active ? 'on' : '') + (reduce ? ' still' : '')} aria-hidden={!active} key={node.id}>
      <div className="hp-in">
        <h1 className="hp-title">{node.label}</h1>
        {/* the level's blurb (site-content.md). Without a narrator line of its own the bubble above already says the
            blurb, so it shows here only when the bubble says something else (Work) */}
        {node.blurb && node.says && !bracketed(node.blurb) && node.blurb !== node.says && <p className="hp-blurb">{node.blurb}</p>}
        {/* a level with `row` (SE|Design, Dec 11) shows all its pages, More's included, in one sideways row */}
        {node.row && <ClientRow cards={c.big.concat(c.small)} title={node.row} shapes={SHAPES} lineOf={lineOf} Ph={Ph} reduce={reduce} onOpen={onOpen} />}
        {!node.row && (
          <ul className={'hp-big' + (c.big.length === 1 ? ' one' : '')}>
            {c.big.map(function(n, i){ return <Card key={n.id} n={n} i={i} onOpen={onOpen} />; })}
          </ul>
        )}
        {/* a level can park its small row (Work, Dec 11: `deeperParked` in content.js); SMALL_ROWS_PARKED parks it
            on every hub page */}
        {c.small.length > 0 && !SMALL_ROWS_PARKED && !node.deeperParked && !node.row && (
          <section className="hp-small" aria-label={moreName}>
            <h2>{moreName}</h2>
            <ul>
              {c.small.map(function(n, i){ return <Card key={n.id} n={n} i={i + 1} small onOpen={onOpen} />; })}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
