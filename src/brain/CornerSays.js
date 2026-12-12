import React, { useEffect, useRef, useState } from 'react';
import { CHARACTER } from './character';

/* Scott's face, bottom left beside Open for work, on the levels of a `rich` gravity point (content.js).
   Arriving on a level, his line pops up over the face for a few seconds, then tucks away. A tap on the
   face (or hover, or keyboard focus) brings it back. It replaces the face and bubble that sat under the
   breadcrumbs (Crumbs.js, SAYS_IN_CORNER), so the page title sits near the top again.
   Dec 12, Scott: "Face in the corner". */
var STAY = 5000;   /* how long the line stays up on arrival, in ms */

export default function CornerSays({ says, levelId, hubId }){
  var [open, setOpen] = useState(false);
  var timer = useRef(0);

  function later(ms){
    clearTimeout(timer.current);
    timer.current = setTimeout(function(){ setOpen(false); }, ms);
  }

  /* a new level: say its line, then tuck it away. Opening and closing a page over the level does not repeat it */
  useEffect(function(){
    if (!says) { setOpen(false); return undefined; }
    setOpen(true);
    clearTimeout(timer.current);
    var id = setTimeout(function(){ setOpen(false); }, STAY);
    timer.current = id;
    return function(){ clearTimeout(id); };
  }, [levelId, says]);

  if (!says) return null;
  return (
    <div id="cornerSays" className={'in-' + hubId + (open ? ' open' : '')}>
      <button type="button" className="who" aria-expanded={open} aria-controls="cornerSaysLine"
        aria-label="What Scott says about this page"
        onClick={function(){
          if (open) { clearTimeout(timer.current); setOpen(false); }
          else { setOpen(true); later(STAY + 1000); }
        }}>
        <img src={CHARACTER.src} alt="" />
      </button>
      <p id="cornerSaysLine">{says}</p>
    </div>
  );
}
