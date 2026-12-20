import React, { useEffect, useRef, useState } from 'react';
import { INDEX, WORK_SCROLL, ROOT, hubName, BACK_HOME } from './content';
import { thumbOf, fullOnError } from './gallery';
import { slugOf, INDEX_PATH } from './routes';
import ProjectView, { picsOf } from './ProjectView';
import PictureViewer from './PictureViewer';
import { shown } from './placeholders';

/* "Just the work" (Nov 30): every project in one continuous scroll, each laid out as its project page
   (ProjectView.js), one after another. On a computer each project's words stay pinned beside its pictures and
   let go at its last picture; the next project's title then comes up as the break. On a phone it all stacks.

   Which projects, in what order: WORK_SCROLL in content.js (every page in INDEX.hubs, in the map's order).

   Each project keeps its own address while it is on screen: /the-work/<its name>, written into the address bar
   as you scroll (replacing, not adding to, the Back history). Opening that address lands on that project in the
   scroll. The address of the page itself is /the-work.

     at:          the project to open at (its id), from the address, or null for the top
     filter:      the filter to open with ('work', 'build', 'teach'), or null for all
     onClose:     back to the brain
     onGoToNode:  leave for a node (the "‹ Work" link, Go deeper)
     onAction:    the project's button (Work with me)
     siteTitle:   the site's name, for the tab title as the project changes */
/* The card grid (Dec 12, Scott: "Just the work scrolls too much and focuses on just Civilla work first"):
   one card per project with the Gallery's Work / Build / Teach filters. A card opens that project's page, and
   Next on the page carries on through the cards on show. Civilla's own pages stay inside Civilla's card.
   Which projects lead: INDEX.gridLead in content.js. false brings back the one long scroll (parked below) */
export var WORK_GRID = true;

var SUB_IDS = {};
WORK_SCROLL.forEach(function(n){ (n.subs || []).forEach(function(s){ SUB_IDS[s.id] = true; }); });
export var GRID = (function(){
  var top = WORK_SCROLL.filter(function(n){ return !SUB_IDS[n.id]; });
  var lead = (INDEX.gridLead || []).map(function(id){ return top.filter(function(n){ return n.id === id; })[0]; }).filter(Boolean);
  return lead.concat(top.filter(function(n){ return lead.indexOf(n) < 0; }));
})();
var GRID_HUBS = ROOT.kids.filter(function(h){ return INDEX.hubs.indexOf(h.id) >= 0 && GRID.some(function(n){ return n.hub && n.hub.id === h.id; }); });

/* a project's picture for its card: its lead picture, or its case study's hero */
export function leadOf(n){
  var p = n.page || {}, hero = p.study && p.study.hero && p.study.hero.src;
  /* a page with neither (UofM Flint lays its pictures out in a column) uses its hub card's picture */
  return p.image || hero || (n.card && n.card.image) || null;
}

export default function WorkScroll({ at, filter, reduce, onClose, onGoToNode, onAction, siteTitle }){
  var ref = useRef(null), currentRef = useRef(null);
  /* the picture viewer: which project, which picture, and the button that opened it */
  var [view, setView] = useState(null), openerRef = useRef(null);
  var projects = WORK_SCROLL;
  /* the grid's filter: a part of the brain's id, or null for all of them */
  var [hub, setHub] = useState(filter || null);
  var cards = hub ? GRID.filter(function(n){ return n.hub && n.hub.id === hub; }) : GRID;

  /* opening: focus the page's title, and go to the project asked for (or the top) */
  useEffect(function(){
    var el = ref.current; if (!el) return;
    var start = at && el.querySelector((WORK_GRID ? '#wg-' : '#w-') + at);
    el.scrollTop = 0;
    if (start && WORK_GRID){
      start.focus({ preventScroll:true });
      start.scrollIntoView({ block:'center' });
    } else if (start){
      /* by layout, not on screen, so the page's own slide-in does not throw it off */
      var y = 0; for (var e = start; e && e !== el; e = e.offsetParent) y += e.offsetTop;
      el.scrollTop = y;
      var h = start.querySelector('.pj-h'); if (h) h.focus({ preventScroll:true });
    } else {
      var t = el.querySelector('h1'); if (t) t.focus({ preventScroll:true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* as you scroll: the project whose section holds the line a third of the way down the screen is the one
     on screen. Its address goes in the bar, and its title arrives */
  useEffect(function(){
    var el = ref.current; if (!el || WORK_GRID) return;
    var sections = [].slice.call(el.querySelectorAll('.pj-in-scroll'));
    var frame = 0;
    function check(){
      frame = 0;
      var line = el.getBoundingClientRect().top + el.clientHeight / 3, cur = null;
      sections.forEach(function(s){
        var r = s.getBoundingClientRect();
        if (r.top <= line) cur = s;
        /* the title comes up as its project reaches the screen */
        if (r.top < el.getBoundingClientRect().top + el.clientHeight * .9) s.classList.add('arrived');
      });
      var slug = cur ? cur.id.slice(2) : null;
      if (slug === currentRef.current) return;
      currentRef.current = slug;
      var path = slug ? INDEX_PATH + '/' + slug : INDEX_PATH;
      if (window.location.pathname !== path) window.history.replaceState(window.history.state, '', path);
      var n = slug && projects.filter(function(x){ return slugOf(x) === slug; })[0];
      document.title = (n ? n.label + ' · ' : '') + INDEX.title + ' · ' + siteTitle;
    }
    function onScroll(){ if (!frame) frame = requestAnimationFrame(check); }
    check();
    el.addEventListener('scroll', onScroll, { passive:true });
    return function(){ el.removeEventListener('scroll', onScroll); if (frame) cancelAnimationFrame(frame); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function closePic(){
    setView(null);
    var from = openerRef.current; openerRef.current = null;
    if (from && document.contains(from)) from.focus({ preventScroll:true });
  }
  var viewPics = view ? picsOf(view.n) : null;

  return (
    <>
      <article className="sheet" id="workScroll" ref={ref} aria-labelledby="wsTitle">
        <div className="ws-head">
          <button className="chip-btn" type="button" onClick={onClose}>{BACK_HOME}</button>
          <h1 id="wsTitle" tabIndex={-1}>{INDEX.title}</h1>
          <p className="lede">{WORK_GRID ? INDEX.gridIntro : INDEX.intro}</p>
          {WORK_GRID && (
            <div className="filters" role="group" aria-label="Filter by part of the brain">
              <button type="button" className="chip-btn" aria-pressed={!hub} onClick={function(){ setHub(null); }}>All</button>
              {GRID_HUBS.map(function(h){
                return (
                  <button type="button" className={'chip-btn in-' + h.id} key={h.id} aria-pressed={hub === h.id} onClick={function(){ setHub(h.id); }}>
                    <i aria-hidden="true" />{h.label}
                  </button>
                );
              })}
            </div>
          )}
          {!WORK_GRID && <ol className="ws-list" aria-label="The projects">
            {projects.map(function(n){
              return (
                <li key={n.id}>
                  <a href={INDEX_PATH + '/' + slugOf(n)} onClick={function(e){
                    e.preventDefault();
                    var s = ref.current.querySelector('#w-' + slugOf(n));
                    if (s){ s.scrollIntoView({ behavior:reduce ? 'auto' : 'smooth' }); var h = s.querySelector('.pj-h'); if (h) h.focus({ preventScroll:true }); }
                  }}>{n.label}</a>
                </li>
              );
            })}
          </ol>}
        </div>
        {WORK_GRID && (
          <ul className="wg" aria-label={hub ? hubName(hub) + ' projects' : 'The projects'}>
            {cards.map(function(n, i){
              var src = leadOf(n), line = n.blurb || (n.page && n.page.lede) || '';
              /* where a hub card's picture is held when it fills this card (its `focus` in content.js) */
              var focus = n.card && n.card.image === src ? n.card.focus : null;
              if (!shown(line)) line = '';
              var seq = { pages:cards.map(function(c){ return { node:c, name:c.label }; }), soft:false };
              return (
                <li key={n.id} className={n.hub ? 'in-' + n.hub.id : ''}>
                  <button type="button" className="wg-card" id={'wg-' + slugOf(n)} onClick={function(){ onGoToNode(n, seq); }}>
                    <span className="wg-pic">
                      {src && <img src={thumbOf(src)} onError={fullOnError(src)} alt="" loading={i < 6 ? undefined : 'lazy'} style={focus ? { objectPosition:focus } : undefined} />}
                    </span>
                    <span className="wg-words">
                      {n.hub && <span className="wg-part"><i aria-hidden="true" />{n.hub.label}</span>}
                      <span className="wg-name">{n.label}</span>
                      {line && <span className="wg-line">{line}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {!WORK_GRID && projects.map(function(n){
          var pics = picsOf(n);
          return (
            <ProjectView key={n.id} n={n} H="h2" titleId={'ws-' + n.id} sectionId={'w-' + slugOf(n)} className="pj-in-scroll"
              pics={pics} onOpenPic={function(i, from){ openerRef.current = from; setView({ n:n, i:i }); }}
              onAction={onAction} onGoToNode={onGoToNode} reduce={reduce} />
          );
        })}
        <div className="ws-end">
          <button className="chip-btn solid" type="button" onClick={function(){ onAction({ go:'studio', start:'project' }); }}>Need something like this? Let’s talk.</button>
          <button className="chip-btn" type="button" onClick={function(){ ref.current.scrollTo({ top:0, behavior:reduce ? 'auto' : 'smooth' }); }}>Back to the top ↑</button>
        </div>
      </article>
      {view && viewPics[view.i] && (
        <PictureViewer pics={viewPics} index={view.i} onIndex={function(i){ setView({ n:view.n, i:i }); }} onClose={closePic} reduce={reduce} />
      )}
    </>
  );
}
