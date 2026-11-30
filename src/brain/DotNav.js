import React from 'react';
import { MAX_DEPTH, only } from './content';

/* Depth dots down the right edge: one for the intro, one for each level the map can go
   (the brain, a gravity point, and however many levels sit inside it), and one for a page.
   The current dot carries a tag; during the intro, ScrollTrigger writes the scroll percent
   straight into that tag through tagRef, so the scrub never re-renders React. */
/* the two intro steps (the Welcome, then the Question), then one per map level, then one for a page */
export var INTRO_STEPS = 2;
export var DOT_COUNT = MAX_DEPTH + INTRO_STEPS + 1;

export default function DotNav({ done, stack, pageNode, tagRef, onReplay, onQuestion, onGoTo, introStep }){
  var depth = !done ? (introStep || 0) : Math.min(DOT_COUNT - 1, (pageNode ? stack.length + 1 : stack.length) + 1);
  var tags = ['Intro', 'Question'].concat(stack.map(function(n){ return n.label; }));
  if (pageNode) tags[depth] = 'Page';
  var rows = [];
  for (var i = 0; i < DOT_COUNT; i++){
    (function(i){
      /* a level with one thing inside is passed through, so its dot is not a stop */
      var on = i === depth, reachable = done && i < depth && !(i > 1 && only(stack[i - 2]));
      rows.push(
        <div className="row" key={i}>
          {on && <span className="tag" id="dotTag" ref={tagRef}>{!done ? tags[i] : (tags[i] || '')}</span>}
          <button type="button"
            aria-label={i === 0 ? 'Replay intro' : i === 1 ? 'Back to the question' : 'Level ' + (i - 1) + (tags[i] ? ': ' + tags[i] : '')}
            className={on ? 'on' : undefined}
            aria-current={on ? 'step' : undefined}
            disabled={!reachable}
            onClick={function(){ if (i === 0) onReplay(); else if (i === 1) onQuestion(); else onGoTo(i - 1); }}>
            <i />
          </button>
        </div>
      );
    })(i);
  }
  return <div id="dots" aria-label="Depth">{rows}</div>;
}
