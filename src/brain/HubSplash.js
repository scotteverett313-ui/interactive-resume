import React, { useEffect, useRef, useState } from 'react';

/* A gravity point's opening title (Dec 1, Teach brief): arriving in a gravity point that has a `splash` { title, line }
   (Teach), its name and line fill the screen for about HOLD milliseconds, then slide away up and the hub page is
   there. A press or any key sends it away sooner. It shows once per visit to the gravity point: going into a page and
   back out does not show it again; leaving for Home and coming back does. Reduced motion: no splash.

     hub      the gravity point whose hub page is up (stack[1]), or null
     active   the hub page is what shows (no page or sheet over it); the splash starts only then
     blocked  something else is on screen first (the site's own splash, the intro) */
export var HOLD = 1500, SLIDE = 600;

export default function HubSplash({ hub, active, blocked, reduce }){
  var [shown, setShown] = useState(null);
  var [leaving, setLeaving] = useState(false);
  var prevRef = useRef(null);
  var id = hub && !blocked ? hub.id : null;

  useEffect(function(){
    if (id === prevRef.current) return;
    prevRef.current = id;
    if (!id){ setShown(null); return; }
    if (!hub.splash || reduce || !active) return;
    setShown(hub.splash); setLeaving(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(function(){
    if (!shown) return;
    var t1 = setTimeout(function(){ setLeaving(true); }, HOLD);
    var t2 = setTimeout(function(){ setShown(null); }, HOLD + SLIDE);
    function early(){ setLeaving(true); clearTimeout(t1); clearTimeout(t2); t2 = setTimeout(function(){ setShown(null); }, SLIDE); }
    window.addEventListener('keydown', early);
    return function(){ clearTimeout(t1); clearTimeout(t2); window.removeEventListener('keydown', early); };
  }, [shown]);

  if (!shown) return null;
  return (
    <div id="hubSplash" className={leaving ? 'leaving' : undefined} aria-hidden="true"
      style={{ '--slide':SLIDE + 'ms' }} onClick={function(){ setLeaving(true); setTimeout(function(){ setShown(null); }, SLIDE); }}>
      <div className="hs-in">
        <p className="hs-title">{shown.title}</p>
        {shown.line && <p className="hs-line">{shown.line}</p>}
      </div>
    </div>
  );
}
