import React, { useEffect, useRef, useState } from 'react';
import { studyPictures } from './gallery';
import { hubOrder, TEACH } from './content';
/* each picture's size, so its space is held before it loads (scripts/picsizes.js) */
import { PIC_SIZES } from './picsizes';
import { HIDE_PH, shown } from './placeholders';

export { hubOrder };

/* ---- the project page (Nov 30, after odama.io/work/karwa) ----
   Every page that lives under a gravity point is a project page: on a computer, two columns. On the left (about
   40%), the words, pinned while the pictures scroll past and let go after the last one: the way back to the
   gravity point, the title with an arrow to the live site, the details, an accordion (Overview, The challenge,
   What I did, Outcome), one button, and Prev / Next Project. On the right (about 60%), every picture, large and
   rounded, stacked. On a phone it all stacks: the words, the pictures, then Prev / Next.

   Where the words come from (see THE CASE STUDY LAYOUT in content.js):
     details    Client, Role, Timeline, Location: the brief's cards or the study's facts with those labels
                ("Year" counts as Timeline), or the page's own `details` { client, role, timeline, location }.
                Role falls back to the node's `role`. Anything missing shows in [brackets]. The pill is the first tag
   A page's `parts` { overview, challenge, did, outcome } are Scott's own words for each section (site-content.md)
   and win over everything below. Each is a line, or a list of lines and { list:[...] } bullets.
     Overview   who it was for: the study's intro, else the story, else the lede; then any other cards and facts
     The challenge  what they needed: the brief's question
     What I did the brief's approach and points, then the study's sections (their words; their pictures are on
                the right). With its own Overview, the study's opening paragraphs move here. A section marked
                parked:true does not show
     Outcome    what changed: the brief's impact
   `wayIn` is a line above the button (First Fire's "play.firstfire.world. [...]").
   The arrow next to the title opens the live site: the page's action, or the study's first ready link. The button
   is "Need something like this? Let's talk." (Work with me), except Wesson Art's, which visits Wessonart.com. */

export var bracketed = function(t){ return typeof t === 'string' && /^\[.*\]$/.test(t); };
var ready = function(url){ return !!url && !/\[/.test(url); };

/* the four details, and the cards and facts left over for the Overview */
function detailsOf(n){
  var p = n.page || {}, own = p.details || {}, rows = ((p.brief || {}).cards || []).concat((p.study || {}).facts || []);
  var used = {}, find = function(labels){
    for (var i = 0; i < rows.length; i++) if (labels.indexOf(String(rows[i][0]).toLowerCase()) >= 0){ used[i] = true; return rows[i][1]; }
    return null;
  };
  var d = [
    ['Client', own.client || find(['client'])],
    ['Role', own.role || find(['role']) || n.role || null],
    ['Timeline', own.timeline || find(['timeline', 'year'])],
    ['Location', own.location || find(['location'])]
  ].map(function(x){ return [x[0], x[1] || '[' + x[0] + ']']; }).filter(function(x){ return shown(x[1]); });
  /* the rest, once each (the brief's cards and the study's facts often say the same thing twice) */
  var seen = {}, rest = rows.filter(function(r, i){
    var k = String(r[0]).toLowerCase();
    if (used[i] || seen[k] || ['client', 'role', 'timeline', 'year', 'location'].indexOf(k) >= 0) return false;
    seen[k] = true; return shown(typeof r[1] === 'string' ? r[1] : (r[1] && r[1].text) || '');
  });
  return { rows:d, rest:rest };
}

/* the live site: the page's own link, or the study's first link that is ready */
function liveOf(n){
  var p = n.page || {}, st = p.study || {};
  if (p.action && ready(p.action.url)) return p.action;
  return (st.actions || []).filter(function(a){ return ready(a.url); })[0] || null;
}

var CHEVRON = (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
);
var ARROW_OUT = (
  <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M8 7h9v9" /></svg>
);

/* Every picture on a node's page, in the order the viewer steps through them: the large one, then the "More" strip.
   An entry in `more` is either a path, or { src, caption } when it has words of its own. */
export function picsOf(n){
  var p = n.page || {}, out = [];
  /* a case study's own pictures come first, in reading order */
  studyPictures(p.study).forEach(function(sp){ out.push({ src:sp.src, caption:sp.caption || n.label }); });
  var has = function(src){ return out.some(function(x){ return x.src === src; }); };
  /* a page with its own right column (UofM Flint): its pictures that are in, in the column's order */
  (p.column || []).forEach(function(c){ if (c.image && !bracketed(c.image) && !has(c.image)) out.push({ src:c.image, caption:c.caption || n.label }); });
  if (p.image && !has(p.image)) out.push({ src:p.image, caption:p.proof || n.label });
  (p.more || []).forEach(function(m){
    out.push(typeof m === 'string' ? { src:m, caption:n.label } : { src:m.src, caption:m.caption || n.label });
  });
  return out;
}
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

/* One block of a page's own right column (`column` in content.js; UofM Flint's, Dec 1):
     { image, ratio }          a picture at that shape ('1 / 1', '16 / 9', '4 / 5'), or stripes and its file name while
                               it is still in [brackets]
     { number:{ big, line, color } }   a panel built from text: the number huge, the line under it
     { quote:{ text, credit, color } } a panel built from text: the quote, then its credit
     { cards:[{ name, image, line }], guides }   course cards, two across; guides:true adds the Digital guides card
   Panel colors are 'teal' or 'salmon' (the palette's panel colors). */
function Block({ c, n, pics, onOpenPic }){
  if (c.image){
    var at = -1; pics.forEach(function(pc, i){ if (pc.src === c.image) at = i; });
    if (bracketed(c.image) || at < 0) return HIDE_PH ? null : <div className="pj-pic pj-slot" style={{ aspectRatio:c.ratio || '4 / 3' }}><span className="ph">{c.image}</span></div>;
    return (
      <figure className="pj-pic">
        <button type="button" aria-label={'View larger: ' + (c.caption || n.label) + ', picture ' + (at + 1) + ' of ' + pics.length}
          onClick={function(e){ onOpenPic(at, e.currentTarget); }}>
          <img src={c.image} alt="" loading="lazy" style={{ aspectRatio:c.ratio || undefined, objectFit:'cover' }}
            width={PIC_SIZES[c.image] ? PIC_SIZES[c.image][0] : undefined} height={PIC_SIZES[c.image] ? PIC_SIZES[c.image][1] : undefined} />
        </button>
        {c.caption && <figcaption>{c.caption}</figcaption>}
      </figure>
    );
  }
  if (c.number) return (
    <div className={'pj-pic pj-panel-txt pj-number is-' + (c.number.color || 'teal')}>
      <span className="pj-big" aria-hidden="true">{c.number.big}</span>
      <span className="pj-big-line"><span className="sr-only">{c.number.big} </span>{c.number.line}</span>
    </div>
  );
  /* a quote still in [brackets] (First Moves' quote from Marie) stays off the page while placeholders are hidden */
  if (c.quote && !(shown(c.quote.text) && shown(c.quote.credit))) return null;
  if (c.quote) return (
    <figure className={'pj-pic pj-panel-txt pj-quote is-' + (c.quote.color || 'salmon')}>
      <blockquote><p>“{c.quote.text}”</p></blockquote>
      <figcaption>{c.quote.credit}</figcaption>
    </figure>
  );
  if (c.cards){
    var g = TEACH.guides, guideReady = ready(g.url);
    return (
      <ul className="pj-pic pj-courses">
        {c.cards.map(function(cc){
          return (
            <li className="pj-course" key={cc.name}>
              <span className={'pj-course-pic' + (bracketed(cc.image) ? '' : ' has-img')}>{bracketed(cc.image) ? <span className="ph">{cc.image}</span>
                : <img src={cc.image} alt="" loading="lazy" width={PIC_SIZES[cc.image] ? PIC_SIZES[cc.image][0] : undefined} height={PIC_SIZES[cc.image] ? PIC_SIZES[cc.image][1] : undefined} />}</span>
              <b>{cc.name}</b>
              <span>{cc.line}</span>
            </li>
          );
        })}
        {c.guides && (guideReady || !HIDE_PH) && (
          <li className={'pj-course pj-course-guides' + (guideReady ? '' : ' soon')} key="guides">
            {guideReady
              ? <a href={g.url} target="_blank" rel="noopener noreferrer"><GuideInside g={g} /><em>Open ↗</em></a>
              : <div><GuideInside g={g} /><em>Coming soon</em></div>}
          </li>
        )}
      </ul>
    );
  }
  return null;
}
function GuideInside({ g }){
  return (
    <>
      <span className={'pj-course-pic' + (bracketed(g.image) ? '' : ' has-img')}>{bracketed(g.image) ? <span className="ph">{g.image}</span> : <img src={g.image} alt="" loading="lazy" />}</span>
      <b>{g.label}</b>
      <span><Ph text={g.line} /></span>
    </>
  );
}

/* One project, laid out as above. Used by the project page (NodePage.js), one at a time, and by Just the work
   (WorkScroll.js), every project one after another.

     n            the project's node
     title        the name to show (defaults to the node's label)
     H            the title's heading level, 'h1' on its own page, 'h2' inside Just the work
     titleId, titleRef   the title's id and ref (the project page moves focus to it)
     sectionId, className, rootRef   for Just the work: the section's id, an extra class, and a ref to it
     pics         the pictures, from picsOf(n); onOpenPic(i, button) opens one in the viewer
     turns        Prev / Next Project, or nothing
     onAction(action), onGoToNode(node)
     reduce       reduced motion: the pictures are simply there */
/* Keep a heading where it is on screen while the accordion opens and closes around it (Dec 20, Scott: "when
   accordions open can the screen stay at the first line"). Opening one section closes the one above it, which
   pulled the clicked heading up and made the visitor look for it again. For as long as the panels slide (.45s),
   whatever is scrolling is nudged by however far the heading has moved, so it stays put. A wheel, touch or key
   from the visitor hands the scrolling straight back to them. */
function scrollerOf(el){
  for (var p = el.parentElement; p; p = p.parentElement){
    var oy = getComputedStyle(p).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && p.scrollHeight > p.clientHeight) return p;
  }
  return document.scrollingElement || document.documentElement;
}
function holdInPlace(el, ms){
  var sc = scrollerOf(el), top = el.getBoundingClientRect().top, t0 = performance.now(), stop = false;
  function quit(){ stop = true; }
  var evs = ['wheel', 'touchstart', 'keydown'];
  evs.forEach(function(e){ window.addEventListener(e, quit, { passive:true, once:true }); });
  function step(now){
    if (stop) return;
    var d = el.getBoundingClientRect().top - top;
    if (Math.abs(d) > .5) sc.scrollTop += d;
    if (now - t0 < ms) requestAnimationFrame(step);
    else evs.forEach(function(e){ window.removeEventListener(e, quit); });
  }
  requestAnimationFrame(step);
}

export default function ProjectView({ n, title, H, titleId, titleRef, sectionId, className, rootRef, pics, onOpenPic, turns, onAction, onGoToNode, reduce }){
  H = H || 'h1';
  /* the accordion's and Go deeper's headings sit one level under the title */
  var Sub = H === 'h1' ? 'h2' : 'h3';
  /* the accordion: which section is open (one at a time, the first on arrival) */
  var [openSec, setOpenSec] = useState(0);
  var ownRef = useRef(null);
  rootRef = rootRef || ownRef;
  useEffect(function(){ setOpenSec(0); }, [n]);
  /* the pictures fade and rise in as they come into view (all at once with reduced motion) */
  useEffect(function(){
    var el = rootRef.current; if (!el) return;
    var all = el.querySelectorAll('.pj-pic');
    if (reduce || !('IntersectionObserver' in window)){ all.forEach(function(e){ e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin:'0px 0px -6% 0px', threshold:.08 });
    all.forEach(function(e){ io.observe(e); });
    return function(){ io.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, reduce]);

  var p = n.page || {}, hub = n.hub || n, subs = n.subs || [];
      var pst = p.study || {}, pbr = p.brief || {}, det = detailsOf(n), live = liveOf(n);
      /* with placeholders hidden, a line or list item holding one does not show (placeholders.js) */
      var liShown = function(li){ return shown(typeof li === 'string' ? li : li.join(' ')); };
      var blockShown = function(b){ return typeof b === 'string' ? shown(b) : !!(b && b.list && b.list.some(liShown)); };
      var textBlock = function(b, i){
        if (!blockShown(b)) return null;
        if (typeof b === 'string') return <p key={i}><Ph text={b} /></p>;
        if (b.list) return (
          <ul key={i}>{b.list.filter(liShown).map(function(li, j){
            return typeof li === 'string' ? <li key={j}><Ph text={li} /></li> : <li key={j}><b>{li[0]}</b> <Ph text={li[1]} /></li>;
          })}</ul>
        );
        return null;
      };
      /* the study's sections, words only, with fold:true sections showing only what is written */
      var secs = (pst.sections || []).map(function(sec, i){
        if (sec.parked) return null;
        var bd = (sec.body || []).filter(function(b){ return typeof b === 'string' || b.list; });
        if (sec.fold) bd = bd.map(function(b){
          if (typeof b === 'string') return /\[/.test(b) ? null : b;
          var l = b.list.filter(function(li){ return !/\[/.test(typeof li === 'string' ? li : li.join(' ')); }); return l.length ? { list:l } : null;
        }).filter(Boolean);
        if (!bd.length) return null;
        return <div className="pj-sec" key={'s' + i} id={sec.id ? 'sec-' + sec.id : undefined}>{sec.title && <h3>{sec.title}</h3>}{bd.map(textBlock)}</div>;
      }).filter(Boolean);
      /* the page's own `parts` (Scott's words for each section) win; without them, the brief and the study */
      var parts = p.parts || {};
      var many_ = function(v){ return v == null ? [] : (Array.isArray(v) ? v : [v]); };
      var overview = parts.overview ? many_(parts.overview) : (pst.intro && pst.intro.length ? pst.intro : [p.story || p.lede || '[Overview: who it was for]']);
      /* with its own Overview, a study's opening paragraphs lead What I did instead */
      var introToDid = parts.overview && pst.intro && pst.intro.length ? pst.intro : [];
      var accordion = [
        { key:'overview', title:'Overview', has:overview.some(blockShown) || det.rest.length > 0, body:<>
            {overview.map(textBlock)}
            {det.rest.length > 0 && (
              <dl className="pj-more">{det.rest.map(function(f){
                var v = f[1];
                return <div key={f[0]}><dt>{f[0]}</dt><dd>{v && v.url ? <a href={v.url} target="_blank" rel="noopener noreferrer">{v.text || v.url}</a> : <Ph text={v} />}</dd></div>;
              })}</dl>
            )}
          </> },
        { key:'challenge', title:'The challenge', has:many_(parts.challenge || pbr.question || '[The challenge: what they needed]').some(blockShown),
          body:<>{many_(parts.challenge || pbr.question || '[The challenge: what they needed]').map(textBlock)}</> },
        { key:'did', title:'What I did',
          has: secs.length > 0 || introToDid.some(blockShown) || (parts.did ? many_(parts.did).some(blockShown)
            : (shown(pbr.approach || '[What I did]') || (pbr.points || []).some(shown))),
          body: parts.did ? <>
            {many_(parts.did).map(textBlock)}
            {introToDid.map(function(t, i){ return textBlock(t, 'i' + i); })}
            {secs}
          </> : <>
            {pbr.approach ? shown(pbr.approach) && <p><Ph text={pbr.approach} /></p> : (!secs.length && !(pbr.points || []).length && shown('[What I did]') && <p><Ph text="[What I did]" /></p>)}
            {(pbr.points || []).some(shown) && <ul>{pbr.points.filter(shown).map(function(t, i){ return <li key={i}><Ph text={t} /></li>; })}</ul>}
            {introToDid.map(function(t, i){ return textBlock(t, 'i' + i); })}
            {secs}
          </> },
        { key:'outcome', title:'Outcome', has:many_(parts.outcome || pbr.impact || '[Outcome: what changed]').some(blockShown),
          body:<>{many_(parts.outcome || pbr.impact || '[Outcome: what changed]').map(textBlock)}</> }
      ];
      /* a page's own `accordion` [{ title, body:[lines and { list }] }] replaces the four sections (UofM Flint) */
      if (p.accordion) accordion = p.accordion.map(function(a, i){
        return { key:'a' + i, title:a.title, has:many_(a.body).some(blockShown), body:<>{many_(a.body).map(textBlock)}</> };
      });
      /* a section with nothing left to show (every line a hidden placeholder) does not show */
      accordion = accordion.filter(function(a){ return a.has !== false; });
      /* the right column: every picture, then any picture still to come */
      var slots = [];
      (pst.sections || []).forEach(function(sec){ (sec.body || []).forEach(function(b){ if (b && bracketed(b.image)) slots.push(b.image); }); });
      if (bracketed(pst.hero)) slots.unshift(pst.hero);
      if (HIDE_PH) slots = [];
      var visit = n.id === 'wesson' && live;
      var others = p.buttons ? [] : (pst.actions || []).concat(p.action ? [p.action] : []).filter(function(a){ return !(live && a.url === live.url) && !a.go && (!HIDE_PH || ready(a.url)); });
      /* a page's own buttons (UofM Flint): a link opens in a new tab, `go` opens a place on the site, and a link that is
         not in yet says "Coming soon" and does nothing */
      var button = function(b){
        if (b.go) return <button type="button" key={b.label} className="chip-btn solid" onClick={function(){ onAction(b); }}>{b.label}</button>;
        if (ready(b.url)) return <a key={b.label} className="chip-btn solid" href={b.url} target="_blank" rel="noopener noreferrer">{b.label} ↗</a>;
        return <span key={b.label} className="chip-btn pj-soon" aria-disabled="true">{b.label} <em>Coming soon</em></span>;
      };

  return (
    <div className={'page-proj in-' + hub.id + (className ? ' ' + className : '')} id={sectionId} ref={rootRef}>
      <div className="pj-info">
        <button type="button" className="pj-back" id={titleId === 'pTitle' ? 'pBack' : undefined} onClick={function(){ onGoToNode(hub); }}>
          <span aria-hidden="true">‹</span> {hub.label}
        </button>
        <div className="pj-title">
          <H id={titleId} tabIndex={-1} ref={titleRef} className="pj-h">{title || n.label}</H>
          {live && <a className="pj-live" href={live.url} target="_blank" rel="noopener noreferrer" aria-label={'Visit the live site: ' + live.label}>{ARROW_OUT}</a>}
        </div>
        <div className="pj-details">
          {det.rows.length > 0 && <dl>
            {det.rows.map(function(r){ return <div key={r[0]}><dt>{r[0]}:</dt><dd><Ph text={r[1]} /></dd></div>; })}
          </dl>}
          {p.tags && p.tags[0] && <span className="pj-pill">{p.tags[0]}</span>}
        </div>
        {accordion.length > 0 && <div className="pj-acc">
          {accordion.map(function(a, i){
            var on = openSec === i, id = 'pj-' + n.id + '-' + a.key;
            return (
              <div className={'pj-item' + (on ? ' open' : '')} key={a.key}>
                <Sub className="pj-acc-h">
                  <button type="button" aria-expanded={on} aria-controls={id} id={id + '-h'} onClick={function(e){ holdInPlace(e.currentTarget, reduce ? 80 : 560); setOpenSec(on ? -1 : i); }}>
                    <span>{a.title}</span>{CHEVRON}
                  </button>
                </Sub>
                <div className="pj-panel" id={id} role="region" aria-labelledby={id + '-h'} aria-hidden={!on}>
                  <div className="pj-panel-in" inert={on ? undefined : ''}>{a.body}</div>
                </div>
              </div>
            );
          })}
        </div>}
        <div className="pj-cta">
          {/* the way in, in Scott's words, when the page has one (First Fire, Dirt Rich) */}
          {p.wayIn && shown(p.wayIn) && <p className="pj-way"><Ph text={p.wayIn} /></p>}
          {p.buttons ? <div className="pj-buttons">{p.buttons.map(button)}</div> : visit
            ? <a className="chip-btn solid" href={live.url} target="_blank" rel="noopener noreferrer">Visit Wessonart.com ↗</a>
            : <button type="button" className="chip-btn solid" onClick={function(){ onAction({ go:'studio', start:'project' }); }}>Need something like this? Let’s talk.</button>}
          {others.length > 0 && (
            <div className="pj-links">
              {others.map(function(a){
                return ready(a.url)
                  ? <a key={a.label} href={a.url} target="_blank" rel="noopener noreferrer">{a.label} ↗</a>
                  : <span key={a.label} className="ph" title={a.url || ''}>{a.label} {a.url ? a.url : ''}</span>;
              })}
            </div>
          )}
        </div>
        {subs.length > 0 && (
          <div className="pj-deeper">
            <Sub className="pj-deeper-h">Go deeper</Sub>
            <div>{subs.map(function(x){ return <button type="button" key={x.id} onClick={function(){ onGoToNode(x); }}>{x.label} →</button>; })}</div>
          </div>
        )}
        {turns && <div className="pj-turn-wide">{turns}</div>}
      </div>
      <div className={'pj-pics' + (p.column ? ' pj-column' : '')}>
        {p.column && p.column.map(function(c, k){ return <Block key={k} c={c} n={n} pics={pics} onOpenPic={onOpenPic} />; })}
        {!p.column && pics.map(function(pc, i){
          var cap = pc.caption && pc.caption !== n.label ? pc.caption : null;
          return (
            <figure className="pj-pic" key={pc.src}>
              <button type="button" aria-label={'View larger: ' + (pc.caption || n.label) + ', picture ' + (i + 1) + ' of ' + pics.length}
                onClick={function(e){ onOpenPic(i, e.currentTarget); }}>
                <img src={pc.src} alt="" loading={i < 2 ? undefined : 'lazy'}
                  width={PIC_SIZES[pc.src] ? PIC_SIZES[pc.src][0] : undefined} height={PIC_SIZES[pc.src] ? PIC_SIZES[pc.src][1] : undefined} />
              </button>
              {cap && <figcaption>{cap}</figcaption>}
            </figure>
          );
        })}
        {!p.column && slots.map(function(t){ return <div className="pj-pic pj-slot" key={t}><span className="ph">{t}</span></div>; })}
        {!HIDE_PH && !p.column && !pics.length && !slots.length && <div className="pj-pic pj-slot"><span className="ph">[Images: the project's pictures]</span></div>}
      </div>
      {turns && <div className="pj-turn-narrow">{turns}</div>}
    </div>
  );
}
