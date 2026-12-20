/* ============================================================
   SEO (Dec 20, Scott: "Need a SEO pass on scotteverett.design").

   Every address gets its own tab title, description and canonical address, set here as the page changes
   (BrainExperience.js calls applySeo). Google reads these after the page draws. Link previews on social apps
   don't run the page, so they always get the site-wide card in public/index.html.

   The words come only from what is already on the site: a page's own lede and story, the Services line, the
   Start something choices, Just the work's line. Anything still in [brackets] is left out. Nothing is made up.
   ============================================================ */
import { INDEX } from './content';
import SERVICES from './services.json';
import { START } from './start';

export var SITE_URL = 'https://scotteverett.design';
/* the end of every tab title, and the whole title on Home */
export var SITE_NAME = 'Scott Everett · SE|Design';
var HOME_TITLE = 'Scott Everett · SE|Design · Designer in Detroit';
/* Home's description: the About page's first line and the Services line, as written */
export var HOME_DESC = "I'm a designer from Detroit. " + SERVICES.lede;

var MAX = 158, SHORT = 70;
/* drop any sentence still holding a [placeholder] (cutting out only the brackets leaves half a sentence), tidy the spaces */
function clean(s){
  if (typeof s !== 'string') return '';
  s = s.replace(/\s+/g, ' ').trim();
  var parts = s.match(/[^.!?]+([.!?]+|$)/g) || [];
  return parts.filter(function(p){ return p.indexOf('[') < 0 && p.indexOf(']') < 0; }).join(' ').replace(/\s+/g, ' ').trim();
}
/* whole sentences only, up to about 158 characters */
function fit(s){
  s = clean(s); if (s.length <= MAX) return s;
  var parts = s.match(/[^.!?]+[.!?]+(\s|$)/g) || [s], out = '';
  for (var i = 0; i < parts.length; i++){
    if ((out + parts[i]).trim().length > MAX) break;
    out += parts[i];
  }
  out = out.trim();
  return out || s.slice(0, MAX - 1).replace(/\s+\S*$/, '') + '…';
}
function join(a, b){
  a = clean(a); b = clean(b);
  if (!a) return fit(b);
  if (!b) return fit(a);
  if (!/[.!?]$/.test(a)) a += '.';
  return fit(a + ' ' + b);
}

function descFor(view){
  var s = view.sheet;
  if (s && s.type === 'services') return fit(SERVICES.lede);
  if (s && s.type === 'index') return fit(INDEX.intro);
  if (s && s.type === 'start'){
    var ways = START.first.ways.map(function(w){ return w.label.toLowerCase(); });
    var list = ways.slice(0, -1).join(', ') + ' or ' + ways[ways.length - 1];
    return fit(START.first.title + ' ' + list.charAt(0).toUpperCase() + list.slice(1) + '. ' + START.time + '.');
  }
  var pg = view.pageNode && view.pageNode.page;
  var d = pg ? join(pg.lede, pg.story) : '';
  if (!d) return HOME_DESC;
  /* a page with only a line or two of its own also gets the Services line, so the description says what Scott does */
  return d.length < SHORT ? join(d, SERVICES.lede) : d;
}

function titleOf(name){ return name ? name + ' · ' + SITE_NAME : HOME_TITLE; }

function setMeta(sel, attr, key, value){
  var el = document.head.querySelector(sel);
  if (!el){ el = document.createElement(sel.indexOf('link') === 0 ? 'link' : 'meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute(sel.indexOf('link') === 0 ? 'href' : 'content', value);
}

/* name: the page's own name (null on Home), path: its address */
export function applySeo(view, name, path){
  /* /the-work/<project> is the same scroll at a different spot, so it points Google to /the-work */
  var at = path === '/' ? '/' : path.replace(/\/+$/, '').replace(/^\/the-work\/.+$/, '/the-work');
  var title = titleOf(name), desc = descFor(view), url = SITE_URL + at;
  document.title = title;
  setMeta('meta[name="description"]', 'name', 'description', desc);
  setMeta('link[rel="canonical"]', 'rel', 'canonical', url);
  setMeta('meta[property="og:title"]', 'property', 'og:title', title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', desc);
  setMeta('meta[property="og:url"]', 'property', 'og:url', url);
}
