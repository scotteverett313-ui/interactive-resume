import React, { useEffect, useMemo, useRef, useState } from 'react';
import Sheet from './Sheet';
import PictureViewer from './PictureViewer';
import { ROOT, GALLERY, TEACH } from './content';
import { picturesIn, thumbOf, fullOnError } from './gallery';
import { PIC_SIZES } from './picsizes';

/* Rows by part of the brain (Dec 12, Scott picked it): the whole-site Gallery shows Work, Teach and Build
   (and anything outside them) as colored sideways rows, pictures in their real shape and in color.
   Picking a part in the filters opens just that part as a full wall. Set false to bring back the one wall. */
var GALLERY_ROWS = false;   /* parked Dec 12: Scott found the rows too much */
var OTHER_ROW = 'Everything else';

/* The mosaic (Dec 12, Scott: "a mosaic style with way less images ... Add a few solid color blocks with simple
   text"). The whole-site Gallery shows one picture per page (its first), at most MOSAIC_MAX, with a few solid
   blocks mixed in. The filters still work; "See it as a list" still has everything. Set false for the rows or wall. */
var GALLERY_MOSAIC = true;
var MOSAIC_MAX = 12;
/* the blocks, all words already on the site: Teach's big number and quote (TEACH in content.js) and Build's blurb.
   `hub` ties a block to a part of the brain: it shows with All and with that part's filter. `at` is where it sits. */
var BUILD = ROOT.kids.filter(function(h){ return h.id === 'build'; })[0];
var BLOCKS = [
  TEACH.number && { id:'teach-number', hub:'teach', at:1, kind:'number', big:TEACH.number.big, line:TEACH.number.line, color:TEACH.number.color },
  BUILD && { id:'build-blurb', hub:'build', at:5, kind:'words', label:BUILD.label, line:BUILD.blurb.split(':')[0] + '.' },
  TEACH.quote && { id:'teach-quote', hub:'teach', at:9, kind:'quote', line:TEACH.quote.text, credit:TEACH.quote.credit, color:TEACH.quote.color }
].filter(Boolean);

/* one picture per page, in site order: the first one gathered for it. Extras with no page of their own sit out */
function onePerPage(list){
  var seen = {}, out = [];
  list.forEach(function(p){
    if (!p.page || seen[p.page.id]) return;
    seen[p.page.id] = true; out.push(p);
  });
  return out;
}
function shapeOf(src){
  var size = PIC_SIZES[src], r = size ? size[0] / size[1] : 1;
  return r > 1.25 ? 'wide' : r < .8 ? 'tall' : 'square';
}

/* Text in [brackets] is a placeholder: dashed-underlined, so it is obvious what is still blank. */
function Ph({ text }){
  return (
    <>
      {String(text).split(/(\[[^\]]*\])/).map(function(s, i){
        return /^\[.*\]$/.test(s) ? <span className="ph" key={i}>{s}</span> : s;
      })}
    </>
  );
}

/* one part of the brain as a sideways row. The arrow buttons step through it, the arrow keys move from
   picture to picture, and "See all" opens the part as a full wall (the same as its filter chip). */
function GalleryRow({ hubId, label, pics, start, total, reduce, onOpen, onAll }){
  var railRef = useRef(null), [atStart, setAtStart] = useState(true), [atEnd, setAtEnd] = useState(false);
  function measure(){
    var r = railRef.current; if (!r) return;
    setAtStart(r.scrollLeft <= 4);
    setAtEnd(r.scrollLeft + r.clientWidth >= r.scrollWidth - 4);
  }
  useEffect(function(){
    measure();
    window.addEventListener('resize', measure);
    return function(){ window.removeEventListener('resize', measure); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pics.length]);
  function page(dir){
    var r = railRef.current; if (!r) return;
    r.scrollBy({ left:dir * r.clientWidth * .8, behavior:reduce ? 'auto' : 'smooth' });
  }
  function onKey(e){
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var li = Array.prototype.slice.call(railRef.current.children), i = li.indexOf(e.target.closest('li'));
    if (i < 0) return;
    e.preventDefault(); e.stopPropagation();
    var j = Math.max(0, Math.min(li.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1)));
    var b = li[j].querySelector('button');
    if (b){ b.focus({ preventScroll:true }); li[j].scrollIntoView({ behavior:reduce ? 'auto' : 'smooth', block:'nearest', inline:'nearest' }); }
  }
  return (
    <section className={'gal-row' + (hubId ? ' in-' + hubId : ' no-hub')} aria-label={label + ', ' + pics.length + ' pictures'}>
      <div className="gal-head">
        <h2><i aria-hidden="true" />{label}<span className="gal-count">{pics.length}</span></h2>
        <div className="gal-nav">
          {onAll && <button type="button" className="text-link" onClick={onAll}>See all</button>}
          <button type="button" className="chip-btn icon" aria-label={'Back through ' + label} disabled={atStart} onClick={function(){ page(-1); }}>←</button>
          <button type="button" className="chip-btn icon" aria-label={'On through ' + label} disabled={atEnd} onClick={function(){ page(1); }}>→</button>
        </div>
      </div>
      <ul ref={railRef} className="gal-rail" onScroll={measure} onKeyDown={onKey}>
        {pics.map(function(pc, i){
          var size = PIC_SIZES[pc.src], ratio = size ? size[0] / size[1] : 1;
          return (
            <li key={pc.src} style={{ '--r':Math.max(.6, Math.min(1.8, ratio)) }}>
              <button type="button"
                aria-label={'View larger: ' + pc.caption + (pc.page ? ', from ' + pc.page.label : '') + ', picture ' + (start + i + 1) + ' of ' + total}
                onClick={function(e){ onOpen(start + i, e.currentTarget); }}>
                <span className="gal-pic"><img src={thumbOf(pc.src)} onError={fullOnError(pc.src)} alt="" loading={i < 5 ? undefined : 'lazy'} /></span>
                <span className="gal-cap" aria-hidden="true">{pc.page ? pc.page.label : pc.caption}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* the mosaic's order: the pictures, with each block slotted in at its `at` (or at the end if fewer pictures show) */
function mosaicItems(pics, blocks){
  var out = pics.map(function(p, i){ return { pic:p, index:i }; });
  blocks.slice().sort(function(a, b){ return a.at - b.at; }).forEach(function(b){
    out.splice(Math.min(b.at, out.length), 0, { block:b });
  });
  return out;
}

/* The Gallery: every picture on the site in one wall (see gallery.js for where they come from).

     node:  null for the whole site. Or the go:'gallery' leaf that opened it: then the wall is narrowed
            to the level that leaf sits in, and the title, words, and filter names come from the leaf.
     onGoToNode(node): leave the gallery and land on a picture's page
     onIndex():        the same work as a plain list (offered on the whole-site view)

   Filters: the three gravity points (whole-site view only), then the tags. Both narrow the wall together.
   Pressing a picture opens the viewer on the pictures showing, with a way through to the page it is from. */
export default function GalleryPage({ node, reduce, onClose, onGoToNode, onIndex }){
  var scope = node ? node.parent : null, words = node ? (node.page || {}) : null;
  var all = useMemo(function(){ return picturesIn(scope ? scope.id : null); }, [scope]);
  var [hub, setHub] = useState(null), [tag, setTag] = useState(null);
  var [view, setView] = useState(null), openerRef = useRef(null);
  /* a different gallery (the whole site, or another level's) starts unfiltered */
  useEffect(function(){ setHub(null); setTag(null); setView(null); }, [node]);

  var inHub = hub ? all.filter(function(p){ return p.hub && p.hub.id === hub; }) : all;
  /* the tags on offer: the leaf's own list first (so its filters show even before they have pictures),
     then any other tag that has a picture in view */
  var tags = (words && words.tags ? words.tags.slice() : []);
  inHub.forEach(function(p){ p.tags.forEach(function(t){ if (tags.indexOf(t) < 0) tags.push(t); }); });
  var activeTag = tag && tags.indexOf(tag) >= 0 ? tag : null;
  var tagged = activeTag ? inHub.filter(function(p){ return p.tags.indexOf(activeTag) >= 0; }) : inHub;
  /* rows: the whole-site view with no part picked. The pictures are put in row order so the viewer
     steps through them the way they are laid out */
  var rows = null, pics = tagged, blocks = null;
  if (GALLERY_MOSAIC && !scope){
    pics = onePerPage(tagged).slice(0, MOSAIC_MAX);
    blocks = activeTag ? [] : BLOCKS.filter(function(b){ return !hub || b.hub === hub; });
  }
  if (GALLERY_ROWS && !GALLERY_MOSAIC && !scope && !hub){
    rows = []; pics = [];
    var placed = {};
    /* the last row takes whatever no part above has taken */
    ROOT.kids.concat([null]).forEach(function(h){
      var mine = tagged.filter(function(p){ return h ? (p.hub && p.hub.id === h.id) : !placed[p.src]; });
      mine.forEach(function(p){ placed[p.src] = true; });
      if (!mine.length) return;
      rows.push({ hub:h, label:h ? h.label : OTHER_ROW, pics:mine, start:pics.length });
      pics = pics.concat(mine);
    });
  }

  function openPic(i, from){ openerRef.current = from; setView(i); }
  function closePic(){
    setView(null);
    var from = openerRef.current; openerRef.current = null;
    if (from && document.contains(from)) from.focus({ preventScroll:true });
  }
  var shown = view !== null && pics[view] ? pics.map(function(p){
    /* where the picture leads: its page, or for an extra the level it belongs to */
    var to = p.page || p.level || null;
    return { src:p.src, caption:p.caption, goLabel:to ? to.label : null, node:to };
  }) : null;

  return (
    <>
      <Sheet id="galleryPage" onClose={onClose}>
        <div className="sheet-head">
          {scope && <p className="kicker">{scope.label}</p>}
          <h1 tabIndex={-1}>{node ? node.label : GALLERY.title}</h1>
          {words
            ? <>
                {words.lede && <p className="lede"><Ph text={words.lede} /></p>}
                {words.story && <p><Ph text={words.story} /></p>}
              </>
            : <p className="lede">{GALLERY.intro}</p>}
          {!scope && onIndex && <p className="tag"><button type="button" className="text-link" onClick={onIndex}>See it as a list</button></p>}
        </div>
        <div className="gallery-tools">
          {!scope && (
            <div className="filters" role="group" aria-label="Filter by part of the brain">
              <button type="button" className="chip-btn" aria-pressed={!hub} onClick={function(){ setHub(null); }}>All</button>
              {ROOT.kids.map(function(h){
                return (
                  <button type="button" className={'chip-btn in-' + h.id} key={h.id} aria-pressed={hub === h.id} onClick={function(){ setHub(h.id); }}>
                    <i aria-hidden="true" />{h.label}
                  </button>
                );
              })}
            </div>
          )}
          {tags.length > 0 && (
            <div className="filters small" role="group" aria-label="Filter by kind of work">
              <button type="button" className="chip-btn" aria-pressed={!activeTag} onClick={function(){ setTag(null); }}>{scope ? 'All' : 'Any kind'}</button>
              {tags.map(function(t){
                return <button type="button" className="chip-btn" key={t} aria-pressed={activeTag === t} onClick={function(){ setTag(t); }}>{t}</button>;
              })}
            </div>
          )}
        </div>
        {blocks && pics.length
          ? (
            <div className="mosaic">
              {mosaicItems(pics, blocks).map(function(it){
                if (it.block){
                  var b = it.block;
                  return (
                    <div key={b.id} className={'mo-block mo-' + b.kind + (b.color ? ' is-' + b.color : ' in-' + b.hub)}>
                      {b.kind === 'number' && <><span className="mo-big" aria-hidden="true">{b.big}</span><span className="mo-line"><span className="sr-only">{b.big} </span>{b.line}</span></>}
                      {b.kind === 'words' && <><span className="mo-label">{b.label}</span><span className="mo-line">{b.line}</span></>}
                      {b.kind === 'quote' && <figure><blockquote><p>{b.line}</p></blockquote><figcaption>{b.credit}</figcaption></figure>}
                    </div>
                  );
                }
                var pc = it.pic, i = it.index;
                return (
                  <button type="button" key={pc.src} className={'mo-pic is-' + (i === 0 ? 'feature' : shapeOf(pc.src)) + (pc.hub ? ' in-' + pc.hub.id : '')}
                    aria-label={'View larger: ' + pc.caption + (pc.page ? ', from ' + pc.page.label : '') + ', picture ' + (i + 1) + ' of ' + pics.length}
                    onClick={function(e){ openPic(i, e.currentTarget); }}>
                    <img src={thumbOf(pc.src)} onError={fullOnError(pc.src)} alt="" loading={i < 6 ? undefined : 'lazy'} />
                    <span className="mo-cap" aria-hidden="true">{pc.page ? pc.page.label : pc.caption}</span>
                  </button>
                );
              })}
            </div>
          )
          : rows && rows.length
          ? (
            <div className="gal-rows">
              {rows.map(function(r){
                return <GalleryRow key={r.hub ? r.hub.id : 'other'} hubId={r.hub ? r.hub.id : null} label={r.label}
                  pics={r.pics} start={r.start} total={pics.length} reduce={reduce} onOpen={openPic}
                  onAll={r.hub ? function(){ setHub(r.hub.id); } : null} />;
              })}
            </div>
          )
          : pics.length
          ? (
            <div className={'wall' + (GALLERY_ROWS && !scope ? ' in-color' : '')}>
              {pics.map(function(pc, i){
                return (
                  <button type="button" key={pc.src} className={pc.hub ? 'in-' + pc.hub.id : undefined}
                    aria-label={'View larger: ' + pc.caption + (pc.page ? ', from ' + pc.page.label : '') + ', picture ' + (i + 1) + ' of ' + pics.length}
                    onClick={function(e){ openPic(i, e.currentTarget); }}>
                    <img src={thumbOf(pc.src)} onError={fullOnError(pc.src)} alt="" loading="lazy" />
                  </button>
                );
              })}
            </div>
          )
          : <p className="wall-empty"><span className="ph">{'[' + (activeTag || (hub ? ROOT.kids.filter(function(h){ return h.id === hub; })[0].label : 'Gallery')) + ' pictures go here]'}</span></p>}
      </Sheet>
      {shown && (
        <PictureViewer pics={shown} index={view} onIndex={setView} onClose={closePic} reduce={reduce}
          onGo={function(pic){ if (pic.node) onGoToNode(pic.node); }} />
      )}
    </>
  );
}
