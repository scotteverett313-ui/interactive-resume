import React, { useEffect, useRef } from 'react';
import SERVICES from './services.json';
import { FRONT, BACK_HOME } from './content';
import { thumbOf, fullOnError } from './gallery';
import { CONTACT_EMAIL } from '../emailConfig';
import './services.css';
import { shown } from './placeholders';
import { CALL_URL, CALL_LABEL } from './start';

/* Services (Dec 19, Scott: "Need a service package landing page (including a downloadable pdf)"; he will add a page
   per service as the work comes in). Full screen under the one menu, at /services. Every word is in services.json;
   the PDF (public/se-design-services.pdf) is made from the same file by scripts/services-pdf.js, so the two match.

     onStart:  Start something, with { path, pick }
     onClose:  back home */
export default function ServicesPage({ reduce, onStart, onClose }){
  var ref = useRef(null);
  /* the heading takes focus on arrival, so a screen reader starts at the top */
  useEffect(function(){
    var h = ref.current && ref.current.querySelector('h1');
    if (h) h.focus({ preventScroll:true });
  }, []);

  /* with placeholders hidden (placeholders.js), a package shows only once its name, who it's for, price and timeline
     are written, and the PDF (made from the same words) only once every package is */
  var packs = SERVICES.packages.filter(function(p){ return [p.name, p.for, p.price, p.time].every(shown); });
  var pdfReady = packs.length === SERVICES.packages.length && shown(SERVICES.packagesNote);

  return (
    <article className="sheet" id="services" ref={ref} aria-labelledby="svcTitle">
      <div className="svc-in">
        <header className="svc-head">
          <button className="chip-btn" type="button" onClick={onClose}>{BACK_HOME}</button>
          <h1 id="svcTitle" tabIndex={-1}>{SERVICES.title}</h1>
          <p className="svc-lede">{SERVICES.lede}</p>
          {pdfReady && <a className="svc-btn cream" href={SERVICES.pdf.file} download>
            <span aria-hidden="true">↓</span> {SERVICES.pdf.label}
          </a>}
        </header>

        {packs.length > 0 && <section className="svc-sec" aria-labelledby="svcPackages">
          <h2 id="svcPackages" className="svc-h2">{SERVICES.packagesTitle}</h2>
          {shown(SERVICES.packagesNote) && <p className="svc-note">{SERVICES.packagesNote}</p>}
          <ul className="svc-packs">
            {packs.map(function(p, i){
              return (
                <li key={i} className={'svc-pack c-' + p.color + (p.featured ? ' featured' : '')}>
                  <div className="svc-pack-top">
                    <h3>{p.name}</h3>
                    <p className="svc-for">{p.for}</p>
                  </div>
                  <dl className="svc-facts">
                    <div><dt>Price</dt><dd>{p.price}</dd></div>
                    <div><dt>Timeline</dt><dd>{p.time}</dd></div>
                  </dl>
                  <ul className="svc-incl">
                    {p.includes.filter(shown).map(function(x, k){ return <li key={k}>{x}</li>; })}
                  </ul>
                  {p.page
                    ? <a className="svc-btn" href={p.page}>More about it →</a>
                    : <button type="button" className="svc-btn" onClick={function(){ onStart({ path:'project', pick:p.pick }); }}>Start with this</button>}
                </li>
              );
            })}
          </ul>
        </section>}

        <section className="svc-sec" aria-labelledby="svcAreas">
          <h2 id="svcAreas" className="svc-h2">{SERVICES.areasTitle}</h2>
          <ul className="svc-areas">
            {FRONT.make.tiles.map(function(t){
              return (
                <li key={t.name}>
                  <button type="button" className={'svc-area c-' + t.color} onClick={function(){ onStart({ path:'project', pick:t.pick }); }}>
                    <span className="svc-area-pic"><img src={thumbOf(t.image)} onError={fullOnError(t.image)} alt="" loading="lazy" /></span>
                    <span className="svc-area-name">{t.name}</span>
                    <span className="svc-area-desc">{t.desc}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="svc-sure" aria-labelledby="svcSure">
          <h2 id="svcSure" className="svc-h2">{SERVICES.notSure.title}</h2>
          <p>{SERVICES.notSure.line}</p>
          <div className="svc-sure-btns">
            <button type="button" className="svc-btn gold" onClick={function(){ onStart({ path:null }); }}>{SERVICES.notSure.button}</button>
            {CALL_URL && <a className="svc-btn" href={CALL_URL} target="_blank" rel="noopener noreferrer">{CALL_LABEL} ↗</a>}
            <a className="svc-btn" href={'mailto:' + CONTACT_EMAIL}>Email me</a>
          </div>
        </section>
      </div>
    </article>
  );
}
