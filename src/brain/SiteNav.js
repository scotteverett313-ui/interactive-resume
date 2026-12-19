import React, { useEffect, useState } from 'react';
import { STATUS } from './studio';
import { INDEX_PATH, ABOUT_PATH, SERVICES_PATH } from './routes';
import { START_PATH } from './start';
import './nav.css';
/* Scott's official logo, the horizontal one (Dec 19). It lives in public/brand/ so index.html can preload it from
   the first paint: the logo splash hands its SE off onto this image */
var seLogo = '/brand/se-logo-h.webp';

/* The one menu (Dec 18, Scott: "The menu should be Work, About, Can't stop thinking about, Start something";
   Dec 19: Can't stop thinking about is parked and Services takes its place).
   The same gold bar on Home (inside the front door, where it sticks to the top as you scroll) and over every
   other page (fixed along the top, with the page under it). On a phone the links fold into a Menu button.

     fixed:    true over a page; false inside the front door
     current:  which link is the page on screen ('work', 'about', 'services'), or null
     onHome, onWork, onAbout, onServices, onStart: where each one goes */
export var NAV_LINKS = [
  { id:'work', label:'Work', href:INDEX_PATH },
  { id:'about', label:'About', href:ABOUT_PATH },
  { id:'services', label:'Services', href:SERVICES_PATH }
];

/* a link inside the site: a real address for a new tab, handled here on a plain click */
function onPlainClick(fn){
  return function(e){
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); fn();
  };
}

export default function SiteNav({ fixed, current, onHome, onWork, onAbout, onServices, onStart }){
  var [open, setOpen] = useState(false);
  var ways = { work:onWork, about:onAbout, services:onServices };
  function pick(fn){ return function(){ setOpen(false); fn(); }; }
  /* the folded menu closes on Escape, ahead of anything else Escape does */
  useEffect(function(){
    if (!open) return undefined;
    function onKey(e){ if (e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); setOpen(false); } }
    window.addEventListener('keydown', onKey, true);
    return function(){ window.removeEventListener('keydown', onKey, true); };
  }, [open]);

  return (
    <header className={'site-nav' + (fixed ? ' fixed' : '')} id={fixed ? 'siteNav' : undefined}>
      <a className="sn-mark" href="/" onClick={onPlainClick(pick(onHome))}>
        <img src={seLogo} alt="SE|Design, home" width="473" height="96" />
      </a>
      {STATUS.open && <span className="sn-status"><i aria-hidden="true" />{STATUS.label}</span>}
      <button type="button" className="sn-burger" aria-expanded={open} aria-controls={fixed ? 'snLinksFixed' : 'snLinks'} onClick={function(){ setOpen(!open); }}>
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id={fixed ? 'snLinksFixed' : 'snLinks'} className={'sn-links' + (open ? ' open' : '')} aria-label="Main">
        {NAV_LINKS.map(function(l){
          return <a key={l.id} href={l.href} aria-current={current === l.id ? 'page' : undefined} onClick={onPlainClick(pick(ways[l.id]))}>{l.label}</a>;
        })}
        {/* on a phone the Start something button folds into the menu */}
        <a className="sn-links-start" href={START_PATH} onClick={onPlainClick(pick(onStart))}>Start something →</a>
      </nav>
      <button type="button" className="sn-start" onClick={pick(onStart)}>Start something</button>
    </header>
  );
}
