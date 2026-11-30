import React, { useState } from 'react';
import Sheet from './Sheet';
import ContactForm from './ContactForm';
import { STUDIO as S, STATUS, BOOKING, SOCIALS } from './studio';

/* "Work with me": what I am open to, and one way to start talking. All of its words are in studio.js.
   Each way links into the brain, so the work itself does the showing. */
export default function StudioPage({ onClose, onGoToNode }){
  /* the door the visitor picked (site-content.md, Contact): the note below is then about that */
  var [door, setDoor] = useState(null);
  function pick(d){
    setDoor(d);
    var form = document.querySelector('#studioPage #contact'), box = form && form.querySelector('textarea');
    if (form) form.scrollIntoView({ behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'start' });
    if (box) setTimeout(function(){ box.focus({ preventScroll:true }); }, 450);
  }
  return (
    <Sheet id="studioPage" onClose={onClose}>
      <div className="work">
        <div className="work-say">
          <p className="kicker">Work with me{STATUS.open && <span className="status"><i className="open-dot" aria-hidden="true" />{STATUS.label}</span>}</p>
          <h1 tabIndex={-1}>{S.title}</h1>
          {S.intro && <p className="lede">{S.intro}</p>}
          {/* the doors. (S.ways, the three ways this page offered before, are parked in studio.js) */}
          <ul className="ways doors">
            {S.doors.map(function(d, i){
              var on = door === d;
              return (
                <li key={d.name} className={(i ? 'in-build' : 'in-work') + (on ? ' picked' : '')}>
                  <button type="button" aria-pressed={on} onClick={function(){ pick(d); }}>
                    <i aria-hidden="true" />
                    <span><b>{d.name}</b><span className="t">{d.text}</span></span>
                    <span className="go" aria-hidden="true">{on ? 'Picked ✓' : '→'}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="talk" id="contact">
          <a className="chip-btn solid" href={BOOKING} target="_blank" rel="noopener noreferrer">{S.call}</a>
          <p className="tag">{S.callNote}</p>
          <h2>{door ? door.name : S.write}</h2>
          <ContactForm subject={'Work with me' + (door ? ': ' + door.name : '')} />
        </div>
      </div>

      <footer className="sheet-foot">
        {SOCIALS.map(function(s){ return <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>; })}
      </footer>
    </Sheet>
  );
}
