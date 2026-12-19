import React from 'react';
import { only, ROOT, FRONT_DOOR } from './content';
import { CHARACTER } from './character';

/* the top of the trail is Home while the front door is on (the brain map is parked behind it) */
function nameOf(n){ return n === ROOT && FRONT_DOOR ? 'Home' : n.label; }

/* Breadcrumb trail across the top: Back chip, then each level of the stack.
   On a narrow screen only the last two levels show, after a "…", so a deep trail stays on two lines
   (the dots on the right still reach every level). Under the trail sits the level's blurb, the one
   sentence from content.js, when it has been written. It stays there while a page is open over the
   level (the page covers it), so the map can measure the room it takes once and not again. */
/* Where Scott's line sits in a `rich` gravity point. true: his face sits bottom left by Open for work, and
   the line pops up beside it on arrival (CornerSays.js). false brings back the face and bubble under the trail.
   Moved Dec 12, Scott: "Im not a fan of the character with captions position", then picked "Face in the corner". */
export var SAYS_IN_CORNER = true;

var written = function(t){ return t && !/^\[.*\]$/.test(t) ? t : ''; };

/* the line Scott says on this level, or '' when the level is not in a `rich` gravity point (content.js).
   The level's own `says` wins; without one he says its blurb */
export function saysOf(done, stack){
  var here = stack[stack.length - 1];
  var hub = here && here.hub;
  if (!done || !hub || !hub.rich) return '';
  return written(here.says) || written(here.blurb);
}

export default function Crumbs({ done, stack, pageNode, onBack, onGoTo }){
  var here = stack[stack.length - 1];
  var blurb = done && here ? written(here.blurb) : '';
  /* in a gravity point marked `rich` (content.js), the line is said by Scott: a small head and a speech bubble */
  var hub = here && here.hub, rich = !!(done && hub && hub.rich);
  var says = rich && !SAYS_IN_CORNER ? saysOf(done, stack) : '';
  var hides = stack.length > 2;
  return (
    <nav id="crumbs" aria-label="Where you are" hidden={!done}>
      {done && (stack.length > 1 || pageNode) && (
        <button type="button" className="chip-btn" id="backBtn" style={{ textDecoration:'none' }} onClick={onBack}>← Back</button>
      )}
      {done && hides && <span className="more" aria-hidden="true">…</span>}
      {done && stack.map(function(n, i){
        var last = i === stack.length - 1 && !pageNode;
        /* far: more than one level above where you are */
        var far = i < stack.length - 2 ? ' far' : '';
        return (
          <React.Fragment key={n.id}>
            {i > 0 && <span className={'sep' + (i - 1 < stack.length - 2 ? ' far' : '')}>/</span>}
            {last
              ? <span className="crumb" aria-current="location">{nameOf(n)}</span>
              : (only(n)
                /* a level with one thing inside is never shown on its own: it is part of the trail, but not a stop */
                ? <span className={'crumb pass' + far}>{nameOf(n)}</span>
                : <button type="button" className={'crumb' + far} onClick={function(){ onGoTo(i + 1); }}>{nameOf(n)}</button>)}
          </React.Fragment>
        );
      })}
      {says
        ? (
          <div id="levelSays" className={'in-' + hub.id}>
            <span className="who" aria-hidden="true"><img src={CHARACTER.src} alt="" /></span>
            <p>{says}</p>
          </div>
        )
        /* with the line in the corner, a rich level shows nothing under the trail, so the title sits higher */
        : (blurb && !(rich && SAYS_IN_CORNER) && <p id="levelBlurb">{blurb}</p>)}
    </nav>
  );
}
