import React from 'react';

/* Placeholder icons for the hub cards (Dec 1), until Scott's drawn icons arrive. Each one is a few strokes in the
   card's text color, on a 48 × 48 grid. A node's own `icon` (a path in public/) always wins over these, so a drawing
   replaces its placeholder with one line in content.js, and this file can stay as it is.

   Keyed by node id. A card with no placeholder here gets the plain one at the bottom (a dot in a ring). */
var P = {
  /* Civilla, design research: a magnifier over a conversation */
  civilla: <><circle cx="20" cy="20" r="12" /><path d="M29 29 L41 41" /><path d="M14 18 h12 M14 23 h8" /></>,
  /* Secretary of State: a columned building */
  sos: <><path d="M6 18 L24 7 L42 18 Z" /><path d="M11 22 v14 M19 22 v14 M29 22 v14 M37 22 v14" /><path d="M6 40 h36" /></>,
  /* Project Cohere: three people, joined */
  cohere: <><circle cx="24" cy="10" r="5" /><circle cx="10" cy="35" r="5" /><circle cx="38" cy="35" r="5" /><path d="M21 15 L13 30 M27 15 L35 30 M15 35 h18" /></>,
  /* MDHHS: a heart with a cross */
  mdhhs: <><path d="M24 41 C10 31 5 24 5 16 C5 10 10 6 15 6 C19 6 22 9 24 12 C26 9 29 6 33 6 C38 6 43 10 43 16 C43 24 38 31 24 41 Z" /><path d="M24 17 v12 M18 23 h12" /></>,
  /* SE|Design, community partnerships: two people side by side */
  sedesign: <><circle cx="16" cy="15" r="6" /><circle cx="32" cy="15" r="6" /><path d="M5 40 C5 30 10 25 16 25 C20 25 23 27 24 30 C25 27 28 25 32 25 C38 25 43 30 43 40" /></>,
  /* Miss G: a speech bubble */
  missg: <><path d="M7 10 h34 v22 H22 l-9 8 v-8 H7 Z" /><path d="M14 18 h20 M14 24 h13" /></>,
  /* Martez Hurd: a person */
  martez: <><circle cx="24" cy="15" r="8" /><path d="M8 42 C8 31 15 26 24 26 C33 26 40 31 40 42" /></>,
  /* Robear Detroit: a bear's face */
  robear: <><circle cx="12" cy="11" r="5" /><circle cx="36" cy="11" r="5" /><circle cx="24" cy="26" r="15" /><ellipse cx="24" cy="31" rx="6" ry="4.5" /><path d="M18 22 v1 M30 22 v1" /></>,
  /* Micro Money Management: a stack of coins */
  mmm: <><ellipse cx="22" cy="12" rx="13" ry="5" /><path d="M9 12 v8 c0 3 6 5 13 5 s13-2 13-5 v-8" /><path d="M9 20 v8 c0 3 6 5 13 5 s13-2 13-5 v-8" /><path d="M9 28 v8 c0 3 6 5 13 5 s13-2 13-5 v-8" /></>,
  /* KRW Branding: a tag */
  krw: <><path d="M6 8 h17 l19 19 -15 15 L8 23 Z" /><circle cx="15" cy="16" r="3" /></>,
  /* Wesson Art: a brush */
  wesson: <><path d="M40 6 L22 26" /><path d="M22 26 C16 24 11 28 11 33 C11 38 8 40 5 41 C14 44 25 40 26 31 Z" /></>,
  /* First Fire: a flame on logs */
  ff: <><path d="M24 6 C26 14 34 17 34 27 C34 33 30 37 24 37 C18 37 14 33 14 27 C14 21 19 19 20 13 C22 16 23 18 24 19 C24 14 23 10 24 6 Z" /><path d="M8 42 L40 36 M8 36 L40 42" /></>,
  /* Dirt Rich: a sprout from the soil */
  dirtrich: <><path d="M24 40 V20" /><path d="M24 26 C15 26 10 20 10 12 C18 12 24 17 24 26 Z" /><path d="M24 22 C24 14 30 9 38 9 C38 17 32 22 24 22 Z" /><path d="M8 41 h32" /></>,
  /* VaultMark: a shield with a check */
  vault: <><path d="M24 5 L40 11 V23 C40 33 33 40 24 43 C15 40 8 33 8 23 V11 Z" /><path d="M16 24 L22 30 L32 18" /></>,
  /* Community Websites: a browser window */
  communitysites: <><rect x="5" y="8" width="38" height="32" rx="3" /><path d="M5 16 h38" /><path d="M10 12 h1 M14 12 h1 M18 12 h1" /><path d="M11 24 h16 M11 30 h26 M11 35 h20" /></>,
  /* UofM Flint, teaching: an open book */
  umf: <><path d="M24 12 C19 8 12 8 5 10 V38 C12 36 19 36 24 40 C29 36 36 36 43 38 V10 C36 8 29 8 24 12 Z" /><path d="M24 12 V40" /></>
};
var PLAIN = <><circle cx="24" cy="24" r="15" /><circle cx="24" cy="24" r="3" /></>;

export function hasPlaceholderIcon(id){ return !!P[id]; }

export default function PlaceholderIcon({ id }){
  return (
    <svg className="ph-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false"
      fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      {P[id] || PLAIN}
    </svg>
  );
}
