import React, { useEffect, useRef, useState } from 'react';
import { thumbOf, fullOnError } from './gallery';

/* SE|Design's clients in one sideways row (Dec 11, Scott: "SE|Design Clients can side scroll through 4-5 Projects
   Picture reveals on hover and select"). A level shows this instead of its big and small cards when it has
   `row:'Clients'` in content.js; the row's heading is that word.

   Each client rests as a solid blob with its name. Its picture shows through the blob:
     with a mouse   on hover, and a click opens the page
     with a finger  on the first tap, and a second tap opens it
     with keys      when the card has focus; Enter opens it, the arrow keys move along the row
   The two round buttons under the row step through it too.
   With reduced motion the picture is simply there or not, and the row jumps instead of gliding.

     cards    the clients, in order (HubPage's cardsOf: the level's pages, then More's)
     title    the row's heading
     shapes   the blob shapes HubPage uses, so the row matches the cards elsewhere
     lineOf   HubPage's line under a card's title
     Ph       HubPage's [placeholder] text
     reduce   reduced motion
     onOpen   open a client's page */

function picOf(n){
  var p = n.page || {}, hero = p.study && p.study.hero && p.study.hero.src;
  return p.image || hero || null;
}

export default function ClientRow({ cards, title, shapes, lineOf, Ph, reduce, onOpen }){
  var railRef = useRef(null), touchRef = useRef(false);
  var [shown, setShown] = useState(null), [at, setAt] = useState(0), [end, setEnd] = useState(false);

  function items(){ var r = railRef.current; return r ? Array.prototype.slice.call(r.children) : []; }
  function step(){ var li = items(); return li.length > 1 ? li[1].offsetLeft - li[0].offsetLeft : 1; }
  function measure(){
    var r = railRef.current; if (!r) return;
    setAt(Math.round(r.scrollLeft / step()));
    setEnd(r.scrollLeft + r.clientWidth >= r.scrollWidth - 4);
  }
  function go(i){
    var r = railRef.current; if (!r) return;
    i = Math.max(0, Math.min(cards.length - 1, i));
    r.scrollTo({ left:i * step(), behavior:reduce ? 'auto' : 'smooth' });
  }
  useEffect(function(){
    measure();
    window.addEventListener('resize', measure);
    return function(){ window.removeEventListener('resize', measure); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cards.length]);

  /* the arrow keys move from card to card while one has focus */
  function onKey(e){
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var li = items(), i = li.indexOf(e.target.closest('li'));
    if (i < 0) return;
    e.preventDefault(); e.stopPropagation();
    var j = Math.max(0, Math.min(li.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1)));
    var b = li[j].querySelector('button');
    if (b){ b.focus({ preventScroll:true }); li[j].scrollIntoView({ behavior:reduce ? 'auto' : 'smooth', block:'nearest', inline:'nearest' }); }
  }

  return (
    <section className="hp-row" aria-label={title + ', ' + cards.length + ' projects'}>
      <h2>{title}</h2>
      <ul ref={railRef} className="cr-rail" onScroll={measure} onKeyDown={onKey}>
        {cards.map(function(n, i){
          var src = picOf(n), line = lineOf(n);
          return (
            <li key={n.id} className={'cr-item in-' + (n.hub ? n.hub.id : n.id) + (shown === n.id ? ' shown' : '') + (src ? '' : ' no-pic')} style={{ '--i':i, '--shape':shapes[i % shapes.length] }}>
              <button type="button" className="cr-card"
                onPointerDown={function(e){ touchRef.current = e.pointerType === 'touch' || e.pointerType === 'pen'; }}
                onClick={function(){
                  /* a finger's first tap shows the picture; the next one opens the page */
                  if (touchRef.current && shown !== n.id && src){ setShown(n.id); return; }
                  onOpen(n);
                }}
                aria-label={n.label + ', open page, ' + (i + 1) + ' of ' + cards.length}>
                {src && (
                  <span className="cr-pic" aria-hidden="true">
                    <img src={thumbOf(src)} onError={fullOnError(src)} alt="" loading={i < 4 ? undefined : 'lazy'} />
                  </span>
                )}
                <span className="cr-words">
                  <span className="cr-title">{n.label}</span>
                  <span className="cr-line"><Ph text={line} /></span>
                </span>
                <span className="cr-go" aria-hidden="true">→</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="cr-foot">
        <button type="button" className="chip-btn icon" aria-label="Previous client" disabled={at <= 0} onClick={function(){ go(at - 1); }}>←</button>
        <div className="cr-dots" aria-hidden="true">{cards.map(function(n, i){ return <i key={n.id} className={i === at ? 'on' : undefined} />; })}</div>
        <button type="button" className="chip-btn icon" aria-label="Next client" disabled={end} onClick={function(){ go(at + 1); }}>→</button>
      </div>
    </section>
  );
}
