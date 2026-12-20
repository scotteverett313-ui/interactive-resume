import React, { useEffect, useMemo, useRef, useState } from 'react';
import { START, WEB3FORMS_KEY, WEB3FORMS_URL, CALL_URL, CALL_LABEL } from './start';
import { CONTACT_EMAIL } from '../emailConfig';
import waveArt from './art/scott-wave-pad.webp';
import thumbsArt from './art/scott-thumbs-up-pad.webp';
import heartArt from './art/scott-heart-pad.webp';
import coffeeArt from './art/scott-sitting-coffee-pad.webp';
import './start.css';

/* Start something (docs/one-site-plan.md, Phase 2): one question per screen, full screen over any page.
   The words are START in start.js.

     path:     open on a path ('project', 'partner', 'teaching', 'hi'), skipping "What brings you here?"
     pick:     with a project, the kind of work already picked (a What I make tile)
     reduce:   reduced motion: no confetti, no pose pop
     onClose:  back to where they were

   Scott's character reacts on the side panel, which takes each path's color. Closing it part way keeps the
   answers for this visit: Start something with no path picks up where they left off. */
var POSES = { wave:waveArt, thumbs:thumbsArt, heart:heartArt, coffee:coffeeArt };
var C = START.contact;

/* the answers so far, kept while the visitor is on the site */
var draft = null;
function blank(){ return { what:[], who:'', about:'', do:'', mind:'', link:'', kind:'', when:'', note:'', name:'', way:C.ways[0], email:'', phone:'', heard:'', botcheck:false }; }
/* how to reach them carries over into a fresh start */
function carry(a){ var b = blank(); ['name', 'way', 'email', 'phone', 'heard'].forEach(function(k){ b[k] = a[k]; }); return b; }

/* the screens a path walks through: the first question, the path's own, how to get back to you, the review */
function screensOf(path){
  var qs = path ? START.paths[path].questions : START.paths.project.questions;
  return ['first'].concat(qs.map(function(q){ return q.id; }), ['contact', 'review']);
}
function questionOf(path, id){ return path ? START.paths[path].questions.filter(function(q){ return q.id === id; })[0] : null; }

var EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function phoneOk(v){ var d = (v.match(/\d/g) || []).length; return d >= 7 && d <= 15 && !/[^\d\s()+.-]/.test(v); }
function linkOk(v){ return !v.trim() || (/\S\.\S/.test(v) && !/\s/.test(v.trim())); }
function hasAnswer(q, v){ return q.kind === 'multi' ? v && v.length > 0 : !!(v && String(v).trim()); }

/* what each screen still needs, as { field: message } */
function problemsOf(path, id, a){
  var p = {};
  if (id === 'first'){ if (!path) p.first = START.required; return p; }
  if (id === 'contact'){
    if (!a.name.trim()) p.name = START.required;
    if (a.way === 'Email' && !EMAIL_OK.test(a.email.trim())) p.reach = a.email.trim() ? C.badEmail : START.required;
    if (a.way !== 'Email' && !phoneOk(a.phone)) p.reach = a.phone.trim() ? C.badPhone : START.required;
    return p;
  }
  if (id === 'review') return p;
  var q = questionOf(path, id);
  if (q.kind === 'link' && !linkOk(a[id])) p[id] = 'That link doesn’t look right yet.';
  else if (!q.optional && !hasAnswer(q, a[id])) p[id] = START.required;
  return p;
}

/* the answers as label and value pairs: for the review, the email and the fallback mail */
function linesOf(path, a){
  var lines = [{ id:'first', label:START.review.path, value:START.paths[path].name }];
  START.paths[path].questions.forEach(function(q){
    var v = q.kind === 'multi' ? (a[q.id] || []).join(', ') : (a[q.id] || '').trim();
    if (v || !q.optional) lines.push({ id:q.id, label:q.title, value:v });
  });
  lines.push({ id:'contact', label:START.review.name, value:a.name.trim() });
  lines.push({ id:'contact', label:START.review.getBack, value:a.way + ': ' + (a.way === 'Email' ? a.email.trim() : a.phone.trim()) });
  if (a.heard) lines.push({ id:'contact', label:START.review.heard, value:a.heard });
  return lines;
}

/* a plain email holding the answers, for when the form can't send */
function mailtoOf(path, a){
  var body = linesOf(path, a).map(function(l){ return l.label + '\n' + l.value; }).join('\n\n');
  return 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(START.subject(path, a)) + '&body=' + encodeURIComponent(body);
}

/* a burst of paper from the top when it sends (never under reduced motion) */
var CONFETTI_COLORS = ['#F2C031', '#F95738', '#0066FF', '#087E8B', '#4FBBBC', '#F7770D', '#28282A'];
function Confetti(){
  var bits = useMemo(function(){
    var out = [];
    for (var i = 0; i < 70; i++) out.push({
      left: Math.random() * 100, drift: (Math.random() - .5) * 160, spin: (Math.random() - .5) * 900,
      delay: Math.random() * .35, time: 1.6 + Math.random() * 1.2, color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      w: 7 + Math.random() * 7, h: 10 + Math.random() * 10
    });
    return out;
  }, []);
  return (
    <div className="sf-confetti" aria-hidden="true">
      {bits.map(function(b, i){
        return <i key={i} style={{ left:b.left + '%', width:b.w, height:b.h, background:b.color,
          '--drift':b.drift + 'px', '--spin':b.spin + 'deg', animationDelay:b.delay + 's', animationDuration:b.time + 's' }} />;
      })}
    </div>
  );
}

export default function StartFlow({ path:openPath, pick, reduce, onClose }){
  /* a fresh start on the path a button asked for, or pick up where this visit left off */
  var start = useMemo(function(){
    if (openPath && START.paths[openPath]){
      var a = draft ? carry(draft.a) : blank();
      if (openPath === 'project' && pick) a.what = [pick];
      return { path:openPath, a:a, at:1, skipped:true };
    }
    if (draft && !draft.sent) return draft;
    return { path:null, a:draft ? carry(draft.a) : blank(), at:0, skipped:false };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  var [path, setPath] = useState(start.path);
  var [a, setA] = useState(start.a);
  var [at, setAt] = useState(start.at);
  /* where this visit started, for the "Takes about 2 minutes" line */
  var firstAt = start.skipped ? 1 : 0;
  var [shown, setShown] = useState({}); /* the problems on this screen, once Next has been pressed */
  var [editing, setEditing] = useState(false); /* came here from the review's Edit: Next goes back to it */
  var [status, setStatus] = useState('form'); /* form, sending, sent, error, nokey */
  var rootRef = useRef(null), headRef = useRef(null);

  var screens = screensOf(path), id = screens[at];
  var color = path ? START.paths[path].color : 'gold';
  var pose = status === 'sent' ? 'thumbs' : (path && id !== 'first' ? START.paths[path].pose : 'wave');

  /* keep the answers for this visit */
  var live = useRef(null); live.current = { path:path, a:a, at:at, sent:status === 'sent' };
  useEffect(function(){ return function(){ draft = live.current; }; }, []);

  /* each new screen: to the top, and the focus where it is read out. A screen that is one box to type in puts the
     cursor in the box (the question is its label); any other screen focuses the question */
  useEffect(function(){
    if (rootRef.current) rootRef.current.scrollTop = 0;
    var box = status === 'form' && rootRef.current && rootRef.current.querySelector('.sf-fields.one input, .sf-fields.one textarea');
    if (box) box.focus({ preventScroll:true });
    else if (headRef.current) headRef.current.focus({ preventScroll:true });
  }, [at, path, status]);

  function set(k, v){ setA(function(o){ var n = Object.assign({}, o); n[k] = v; return n; }); }
  function go(to){ setShown({}); setAt(to); }
  function next(e, answers){
    if (e) e.preventDefault();
    var now = answers || a;
    var p = problemsOf(path, id, now);
    if (Object.keys(p).length){
      setShown(p);
      /* the first thing that needs fixing gets the focus */
      setTimeout(function(){
        var bad = rootRef.current && rootRef.current.querySelector('[aria-invalid="true"], [data-bad]');
        if (bad) bad.focus();
      }, 0);
      return;
    }
    if (editing){ setEditing(false); go(screens.length - 1); return; }
    go(Math.min(at + 1, screens.length - 1));
  }
  function back(){ if (at > 0) go(at - 1); }
  function pickPath(p){
    setShown({});
    /* the same path again from the review's Edit: straight back to the review */
    if (p === path && editing){ setEditing(false); setAt(screens.length - 1); return; }
    if (p !== path){ setPath(p); setEditing(false); }
    setAt(1);
  }
  /* one choice: show it picked, then move on */
  function pickOne(k, v){
    var n = Object.assign({}, a); n[k] = v; setA(n);
    setTimeout(function(){ next(null, n); }, reduce ? 0 : 160);
  }
  function toggle(k, v){
    var cur = a[k] || [];
    set(k, cur.indexOf(v) >= 0 ? cur.filter(function(x){ return x !== v; }) : cur.concat(v));
  }
  function edit(to){ setEditing(true); go(screens.indexOf(to)); }

  function send(){
    if (status === 'sending') return;
    if (a.botcheck) return;
    if (!WEB3FORMS_KEY){ setStatus('nokey'); return; }
    setStatus('sending');
    var data = { access_key:WEB3FORMS_KEY, subject:START.subject(path, a), from_name:a.name.trim() + ' (Start something)', botcheck:false };
    linesOf(path, a).forEach(function(l){ data[l.label] = l.value; });
    data.Name = a.name.trim();
    if (a.way === 'Email') data.email = a.email.trim(); else data.Phone = a.phone.trim();
    fetch(WEB3FORMS_URL, { method:'POST', headers:{ 'Content-Type':'application/json', Accept:'application/json' }, body:JSON.stringify(data) })
      .then(function(r){ return r.json(); })
      .then(function(j){ setStatus(j && j.success ? 'sent' : 'error'); }, function(){ setStatus('error'); });
  }
  function again(){
    var b = carry(a);
    draft = null;
    setA(b); setPath(null); setEditing(false); setShown({}); setStatus('form'); setAt(0);
  }

  /* the step count: before a path is picked it counts the longest way */
  var stepLine = START.step(at + 1, screens.length);
  var err = function(k){ return shown[k] ? <p className="sf-err" id={'sfErr-' + k}>{shown[k]}</p> : null; };
  var bad = function(k){ return shown[k] ? { 'aria-invalid':'true', 'aria-describedby':'sfErr-' + k } : {}; };

  function body(){
    if (id === 'first'){
      return (
        <div className="sf-ways" role="group" aria-labelledby="sfTitle" {...(shown.first ? { 'aria-describedby':'sfErr-first' } : {})}>
          {START.first.ways.map(function(w, i){
            return (
              <button type="button" key={w.id} className={'sf-way c-' + START.paths[w.id].color} aria-pressed={path === w.id}
                {...(shown.first && i === 0 ? { 'data-bad':'' } : {})}
                onClick={function(){ pickPath(w.id); }}>
                <b>{w.label}</b><span>{w.line}</span><i aria-hidden="true">→</i>
              </button>
            );
          })}
          {err('first')}
        </div>
      );
    }
    if (id === 'contact') return (
      <div className="sf-fields">
        <label className="sf-field">{C.name}
          <input type="text" autoComplete="name" value={a.name} onChange={function(e){ set('name', e.target.value); }} {...bad('name')} />
        </label>
        {err('name')}
        <div className="sf-chips" role="group" aria-label={C.title}>
          {C.ways.map(function(w){
            return <button type="button" key={w} className="sf-chip" aria-pressed={a.way === w} onClick={function(){ set('way', w); setShown({}); }}>{w}</button>;
          })}
        </div>
        {a.way === 'Email'
          ? <label className="sf-field">{C.email}
              <input type="email" autoComplete="email" inputMode="email" value={a.email} onChange={function(e){ set('email', e.target.value); }} {...bad('reach')} />
            </label>
          : <label className="sf-field">{C.phone}
              <input type="tel" autoComplete="tel" inputMode="tel" value={a.phone} onChange={function(e){ set('phone', e.target.value); }} {...bad('reach')} />
            </label>}
        {err('reach')}
        <div className="sf-heard">
          <p id="sfHeard">{C.heard} <span className="sf-opt">{START.optional}</span></p>
          <div className="sf-chips small" role="group" aria-labelledby="sfHeard">
            {C.heardFrom.map(function(h){
              return <button type="button" key={h} className="sf-chip" aria-pressed={a.heard === h} onClick={function(){ set('heard', a.heard === h ? '' : h); }}>{h}</button>;
            })}
          </div>
        </div>
        {/* a box only a bot would tick */}
        <input type="checkbox" className="sf-bot" tabIndex={-1} aria-hidden="true" autoComplete="off" checked={a.botcheck} onChange={function(e){ set('botcheck', e.target.checked); }} />
      </div>
    );
    if (id === 'review') return (
      <dl className="sf-review">
        {linesOf(path, a).map(function(l, i){
          return (
            <div key={i}>
              <dt>{l.label}</dt>
              <dd><span>{l.value}</span>
                <button type="button" className="sf-edit" onClick={function(){ edit(l.id); }} aria-label={START.review.edit + ': ' + l.label}>{START.review.edit}</button>
              </dd>
            </div>
          );
        })}
      </dl>
    );
    var q = questionOf(path, id);
    if (q.kind === 'pick' || q.kind === 'multi') return (
      <div className="sf-chips big" role="group" aria-labelledby="sfTitle" {...(shown[id] ? { 'aria-describedby':'sfErr-' + id } : {})}>
        {q.options.map(function(o, i){
          var on = q.kind === 'multi' ? (a[id] || []).indexOf(o) >= 0 : a[id] === o;
          return <button type="button" key={o} className="sf-chip" aria-pressed={on} {...(shown[id] && i === 0 ? { 'data-bad':'' } : {})}
            onClick={function(){ if (q.kind === 'multi') toggle(id, o); else pickOne(id, o); }}>{q.kind === 'multi' && <i aria-hidden="true">{on ? '✓' : '+'}</i>}{o}</button>;
        })}
        {err(id)}
      </div>
    );
    var input = q.kind === 'long'
      ? <textarea rows="5" value={a[id]} onChange={function(e){ set(id, e.target.value); }} aria-labelledby="sfTitle" {...bad(id)} />
      : <input type={q.kind === 'link' ? 'url' : 'text'} inputMode={q.kind === 'link' ? 'url' : undefined} value={a[id]}
          onChange={function(e){ set(id, e.target.value); }} aria-labelledby="sfTitle" {...bad(id)} />;
    return <div className="sf-fields one">{input}{err(id)}</div>;
  }

  var title = id === 'first' ? START.first.title : id === 'contact' ? C.title : id === 'review' ? START.review.title : questionOf(path, id).title;
  var q = path && questionOf(path, id);
  var hint = q ? q.hint : null;

  return (
    <article id="startFlow" className={'sf c-' + color} ref={rootRef} aria-label="Start something">
      <aside className="sf-side" aria-hidden="true">
        {Object.keys(POSES).map(function(k){
          return <img key={k} src={POSES[k]} alt="" draggable="false" className={'sf-pose p-' + k + (k === pose ? ' on' : '') + (reduce ? ' still' : '')} />;
        })}
      </aside>

      <div className="sf-main">
        <div className="sf-top">
          {status === 'form' || status === 'sending' ? <p className="sf-step">{stepLine}</p> : <span />}
          <button type="button" className="sf-close" onClick={onClose}>{START.close} <span aria-hidden="true">✕</span></button>
        </div>
        {(status === 'form' || status === 'sending') && (
          <div className="sf-bar" aria-hidden="true"><i style={{ width:((at + 1) / screens.length * 100) + '%' }} /></div>
        )}

        {status === 'sent' ? (
          <div className="sf-screen sf-done">
            <h1 id="sfTitle" ref={headRef} tabIndex={-1}>{START.thanks.title(a.name.trim().split(/\s+/)[0])}</h1>
            <p className="sf-hint">{START.thanks.line(a.way)}</p>
            <div className="sf-nav">
              {CALL_URL && <a className="sf-btn coral" href={CALL_URL} target="_blank" rel="noopener noreferrer">{CALL_LABEL} ↗</a>}
              <button type="button" className={'sf-btn' + (CALL_URL ? '' : ' coral')} onClick={onClose}>{START.thanks.home}</button>
              <button type="button" className="sf-btn" onClick={again}>{START.thanks.again}</button>
            </div>
          </div>
        ) : (
          <form className="sf-screen" onSubmit={id === 'review' ? function(e){ e.preventDefault(); send(); } : next} noValidate>
            {at === firstAt && <p className="sf-time">{START.time}</p>}
            <h1 id="sfTitle" ref={headRef} tabIndex={-1}>{title}</h1>
            {(hint || (q && q.optional)) && <p className="sf-hint">{hint}{q && q.optional && <span className="sf-opt">{START.optional}</span>}</p>}
            {body()}
            {(status === 'error' || status === 'nokey') && (
              <div className="sf-fail" role="alert">
                <p>{status === 'nokey' ? START.failed.noKey : START.failed.error}</p>
                <a className="sf-btn" href={mailtoOf(path, a)}>{START.failed.mail}</a>
                <p className="sf-hint">{START.failed.mailNote}</p>
              </div>
            )}
            <div className="sf-nav">
              {at > 0 ? <button type="button" className="sf-btn ghost" onClick={back}>{START.back}</button> : <span />}
              {id === 'review'
                ? <button type="submit" className="sf-btn coral" disabled={status === 'sending'}>{status === 'sending' ? START.review.sending : START.review.send}</button>
                : (id !== 'first' || path) && <button type="submit" className="sf-btn coral">{START.next}</button>}
            </div>
            <p className="sr-only" role="status" aria-live="polite">{status === 'sending' ? START.review.sending : ''}</p>
          </form>
        )}

        {status !== 'sent' && <p className="sf-mail">{START.orEmail} <a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a></p>}
      </div>
      {status === 'sent' && !reduce && <Confetti />}
    </article>
  );
}
