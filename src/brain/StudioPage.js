import React, { useState } from 'react';
import Sheet from './Sheet';
import ContactForm from './ContactForm';
import { STUDIO as S, STATUS, BOOKING, SOCIALS } from './studio';
import waveArt from './art/scott-wave.webp';
import thumbsArt from './art/scott-thumbs-up.webp';
import heartArt from './art/scott-heart.webp';

/* the character beside the title (Dec 12): he waves when the page opens, then gives a
   thumbs-up for the first door and the heart for the second. Set false to park him. */
var STUDIO_CHARACTER = true;
var POSES = [
  { id:'wave', src:waveArt },
  { id:'thumbs', src:thumbsArt },
  { id:'heart', src:heartArt }
];

/* "Work with me": what I am open to, and one way to start talking. All of its words are in studio.js.
   Each way links into the brain, so the work itself does the showing. */
export default function StudioPage({ onClose, onGoToNode }){
  /* the door the visitor picked (site-content.md, Contact): the note below is then about that */
  var [door, setDoor] = useState(null);
  var pose = !door ? 'wave' : (door === S.doors[0] ? 'thumbs' : 'heart');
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
          <div className={'say-head' + (STUDIO_CHARACTER ? ' has-char' : '')}>
            <div className="say-words">
              <p className="kicker">Work with me{STATUS.open && <span className="status"><i className="open-dot" aria-hidden="true" />{STATUS.label}</span>}</p>
              <h1 tabIndex={-1}>{S.title}</h1>
            </div>
            {STUDIO_CHARACTER && (
              /* all three poses load up front so a swap never flickers; only one shows */
              <div className="studio-char" aria-hidden="true">
                {POSES.map(function(p){
                  return <img key={p.id} src={p.src} alt="" draggable="false" className={p.id === pose ? 'on' : ''} />;
                })}
              </div>
            )}
          </div>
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
