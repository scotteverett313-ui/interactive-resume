import { ROOT, CURIO_ROOT, OUTSIDE, BYID, PARKED_PATHS, HELD_PATHS, WORK_SCROLL, INDEX, OLD_PARKED, CURIO_PARKED, ABOUT, only } from './content';
import { NOTE_BY_SLUG } from './notes';
import { MOVED } from './moved';
import { START_FLOW, START_PATH } from './start';

/* ============================================================
   Addresses. Every place in the brain has its own link:

     /                              the opening screen, then the map
     /work                          a gravity point's level
     /work/what-i-do/se-design      a level deeper (levels nest as far as the tree does)
     /work/what-i-do/se-design/case-studies/robear-detroit    a page
     /work/resume/resume-pdf        the resume, shown on screen with a download button
     /about                         the About page (from the Menu)
     /garden, /podcasts             pages outside the gravity points (OUTSIDE in content.js), each at its `path`
     /work/civilla/secretary-of-state   a page that lives under a page (`subs` in content.js)
     /orbit                         the "Can't stop thinking about" page
     /orbit/gardening               a curiosity's page
     /start                         Start something (start.js): one question per screen
     /services                      Services: the packages, with a PDF to download (ServicesPage.js)
     /work-with-me, /contact        land on /start while START_FLOW is on; /work-with-me is the parked services page
     /gallery                       every picture on the site
     /the-work                      every project in one continuous scroll ("Just the work")
     /the-work/<project>            the same, at that project (the bar follows the scroll)
     /work/what-i-do/se-design/gallery   the gallery, narrowed to SE|Design
     /notes  and  /notes/<slug>     the notes list, and one note

   A node's part of the address is made from its label ("Case studies"
   gives "case-studies"). To pin it so it survives a rename, give the node a
   `slug` in content.js.
   ============================================================ */

export const STUDIO_PATH = '/work-with-me';
export const NOTES_PATH = '/notes';
/* Notes is off the site until it has posts to read; set this to false to bring it back */
export const NOTES_PARKED = true;
export const ORBIT_PATH = '/orbit';
export const GALLERY_PATH = '/gallery';
export const INDEX_PATH = '/the-work';
export const ABOUT_PATH = '/about';
export const SERVICES_PATH = '/services';

/* a node's ancestors from the brain down to the node itself: [ROOT, ..., node] */
export function lineOf(node){
  var line = [];
  for (var x = node; x; x = x.parent) line.unshift(x);
  return line;
}

/* A level with one thing inside is never shown on its own (see `only` in content.js). Given where someone is
   trying to stand, this returns where they actually end up:
     - a stack ending on such a level carries on into the one level inside it, or
     - if the one thing inside is a page, that page opens and the stack backs out to the last real level
   A page that is already open keeps the same rule: the stack under it never ends on a pass-through level. */
export function settle(stack, pageNode){
  stack = stack.slice();
  for (;;){
    var kid = only(stack[stack.length - 1]);
    if (!kid || !(kid.kids && kid.kids.length)) break;
    stack.push(kid);
  }
  var last = only(stack[stack.length - 1]);
  if (last && !pageNode && !last.go) pageNode = last;
  if (pageNode || last) while (stack.length > 1 && only(stack[stack.length - 1])) stack.pop();
  return { stack:stack, pageNode:pageNode || null, go:last && last.go ? last : null };
}

export function slugify(s){
  return s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
export function slugOf(node){ return node.slug || slugify(node.label); }

/* The address for what is on screen.
   view: { stack, pageNode, sheet }  sheet is null, { type:'studio' } or { type:'notes', slug } */
export function pathFor(view){
  var sheet = view.sheet, pageNode = view.pageNode;
  if (sheet && sheet.type === 'start') return START_PATH;
  if (sheet && sheet.type === 'services') return SERVICES_PATH;
  if (sheet && sheet.type === 'studio') return START_FLOW ? START_PATH : STUDIO_PATH;
  if (sheet && sheet.type === 'notes') return sheet.slug ? NOTES_PATH + '/' + sheet.slug : NOTES_PATH;
  /* the gallery narrowed to a level lives at the address of the node that opens it */
  if (sheet && sheet.type === 'index') return sheet.at ? INDEX_PATH + '/' + sheet.at : INDEX_PATH;
  if (sheet && sheet.type === 'gallery') return sheet.node ? '/' + lineOf(sheet.node).slice(1).map(slugOf).join('/') : GALLERY_PATH;
  if (pageNode && pageNode.outside) return pageNode.path;
  if (pageNode && pageNode.curio) return pageNode === CURIO_ROOT ? ORBIT_PATH : ORBIT_PATH + '/' + slugOf(pageNode);
  /* a page's address is its own place in the tree, whatever level is showing behind it */
  if (pageNode) return '/' + lineOf(pageNode).slice(1).map(slugOf).join('/');
  return '/' + view.stack.slice(1).map(slugOf).join('/');
}

/* The old design's level pages and the Gallery, while they are parked (OLD_PARKED in content.js): where a way to
   one lands instead. Just the work, narrowed to the part of the site it was in (Work, Teach or Build) */
export function hubFilterOf(node){
  var h = node && node.hub;
  return h && INDEX.hubs.indexOf(h.id) >= 0 ? h.id : null;
}
export function workSheetFor(node){ return { type:'index', at:null, filter:hubFilterOf(node) }; }
/* What a view becomes with the old pages parked: a level or the Gallery turns into Just the work (found:false, so the
   address bar shows /the-work), and a page or a full-screen page opens over Home, with no level behind it */
export function parkOld(v){
  /* Can't Stop Thinking About, while it is parked: its addresses land on About */
  if (CURIO_PARKED && v.pageNode && (v.pageNode === CURIO_ROOT || v.pageNode.curio)) return { stack:[ROOT], pageNode:ABOUT, sheet:null, found:false };
  if (!OLD_PARKED) return v;
  if (v.sheet && v.sheet.type === 'gallery') return { stack:[ROOT], pageNode:null, sheet:workSheetFor(v.sheet.node), found:false };
  if (v.sheet || v.pageNode) return Object.assign({}, v, { stack:[ROOT] });
  if (v.stack.length > 1) return { stack:[ROOT], pageNode:null, sheet:workSheetFor(v.stack[v.stack.length - 1]), found:false };
  return v;
}

/* What an address shows. Anything it does not recognise comes back as the top of the brain with found:false. */
export function parsePath(pathname){ return parkOld(parseAddress(pathname)); }
function parseAddress(pathname){
  var home = { stack:[ROOT], pageNode:null, sheet:null, found:true };
  var parts = pathname.split('/').filter(Boolean).map(function(p){ return decodeURIComponent(p).toLowerCase(); });
  if (!parts.length) return home;
  /* an address from before the focus pass (moved.js): show where it lives now; found:false puts the new address in the bar */
  var moved = MOVED['/' + parts.join('/')];
  if (moved){ var there = parsePath(moved); there.found = false; return there; }
  var first = '/' + parts[0];
  /* Start something. The old ways in (Work with me, Contact) land on it, with /start put in the bar */
  if (first === START_PATH && parts.length === 1) return { stack:[ROOT], pageNode:null, sheet:START_FLOW ? { type:'start' } : { type:'studio' }, found:true };
  if (first === SERVICES_PATH && parts.length === 1) return { stack:[ROOT], pageNode:null, sheet:{ type:'services' }, found:true };
  if (START_FLOW && (first === STUDIO_PATH || first === '/contact') && parts.length === 1) return { stack:[ROOT], pageNode:null, sheet:{ type:'start' }, found:false };
  if (first === STUDIO_PATH && parts.length === 1) return { stack:[ROOT], pageNode:null, sheet:{ type:'studio' }, found:true };
  /* Just the work, at one of its projects: /the-work/<the project's name> */
  if (first === INDEX_PATH){
    if (parts.length === 1) return { stack:[ROOT], pageNode:null, sheet:{ type:'index', at:null }, found:true };
    var inScroll = parts.length === 2 && WORK_SCROLL.some(function(n){ return slugOf(n) === parts[1]; });
    return { stack:[ROOT], pageNode:null, sheet:{ type:'index', at:inScroll ? parts[1] : null }, found:inScroll };
  }
  /* a page outside the gravity points (About, Garden, Podcasts); one still waiting lands on the front door */
  var outside = OUTSIDE.filter(function(n){ return n.path === first; })[0];
  if (outside) return { stack:[ROOT], pageNode:outside, sheet:null, found:parts.length === 1 };
  if (Object.keys(HELD_PATHS).some(function(id){ return HELD_PATHS[id] === first; })) return { stack:[ROOT], pageNode:null, sheet:null, found:false };
  if (first === GALLERY_PATH) return { stack:[ROOT], pageNode:null, sheet:{ type:'gallery', node:null }, found:parts.length === 1 };
  /* Notes is parked for now (notes.js keeps every post): its addresses land on the front door */
  if (first === NOTES_PATH && NOTES_PARKED) return { stack:[ROOT], pageNode:null, sheet:null, found:false };
  if (first === NOTES_PATH){
    if (parts.length === 1) return { stack:[ROOT], pageNode:null, sheet:{ type:'notes', slug:null }, found:true };
    if (parts.length === 2 && NOTE_BY_SLUG[parts[1]]) return { stack:[ROOT], pageNode:null, sheet:{ type:'notes', slug:parts[1] }, found:true };
    return { stack:[ROOT], pageNode:null, sheet:{ type:'notes', slug:null }, found:false };
  }
  if (first === ORBIT_PATH){
    if (parts.length === 1) return { stack:[ROOT], pageNode:CURIO_ROOT, sheet:null, found:true };
    var c = CURIO_ROOT.kids.filter(function(k){ return slugOf(k) === parts[1]; })[0];
    return c && parts.length === 2 ? { stack:[ROOT], pageNode:c, sheet:null, found:true } : { stack:[ROOT], pageNode:CURIO_ROOT, sheet:null, found:false };
  }
  /* a parked page (or anything under it): it has no address now, so it lands on its gravity point */
  var parkedHub = PARKED_PATHS['/' + parts.join('/')];
  if (parkedHub && BYID[parkedHub]) return land([ROOT, BYID[parkedHub]], null, false);
  /* walk down the tree one part at a time */
  function kidCalled(node, slug){
    var kids = node.kids || [];
    for (var k = 0; k < kids.length; k++) if (slugOf(kids[k]) === slug) return kids[k];
    return null;
  }
  /* where the walk ended, with single-item levels passed through */
  function land(stack, pageNode, found){
    var at = settle(stack, pageNode);
    return { stack:at.stack, pageNode:at.pageNode, sheet:at.go ? sheetFor(at.go) : null, found:found };
  }
  var stack = [ROOT], node = ROOT;
  for (var i = 0; i < parts.length; i++){
    var next = kidCalled(node, parts[i]);
    if (!next) return land(stack, null, false);
    if (next.go) return { stack:settle(stack, next).stack, pageNode:null, sheet:sheetFor(next), found:true };
    if (next.kids && next.kids.length){ stack.push(next); node = next; }
    else {
      /* a page can hold pages of its own (subs): /work/civilla/secretary-of-state */
      var sub = i < parts.length - 1 ? kidCalled({ kids:next.subs }, parts[i + 1]) : null;
      if (sub) return land(stack, sub, i + 1 === parts.length - 1);
      return land(stack, next, i === parts.length - 1);
    }
  }
  return land(stack, null, true);
}

/* The full-screen page a `go` leaf opens: Start something (Work with me while it is parked), or the gallery narrowed to the level the leaf sits in. */
export function sheetFor(node){
  if (node.go === 'gallery') return OLD_PARKED ? workSheetFor(node) : { type:'gallery', node:node };
  return START_FLOW ? { type:'start', path:node.start || null } : { type:'studio' };
}

/* The browser tab's text for what is on screen. */
export function titleFor(view, site){
  var name = nameFor(view);
  return name ? name + ' · ' + site : site;
}
/* the page's own name for its tab title (null on Home) */
export function nameFor(view){
  var name = null;
  if (view.sheet && view.sheet.type === 'index') name = 'Just the work';
  else if (view.sheet && view.sheet.type === 'gallery') name = 'Gallery';
  else if (view.sheet && view.sheet.type === 'start') name = 'Start something';
  else if (view.sheet && view.sheet.type === 'services') name = 'Services';
  else if (view.sheet) name = view.sheet.type === 'studio' ? 'Work with me' : (view.sheet.slug && NOTE_BY_SLUG[view.sheet.slug] ? NOTE_BY_SLUG[view.sheet.slug].title : 'Notes');
  else if (view.pageNode) name = view.pageNode.label;
  else if (view.stack.length > 1) name = view.stack[view.stack.length - 1].label;
  return name;
}
