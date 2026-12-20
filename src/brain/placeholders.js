/* Placeholders (Dec 20, Scott: "Just hide placeholders"). Copy still to come is written in [square brackets]
   in content.js, services.json and the components. While HIDE_PH is true, any line, field, card or button whose
   words hold a [bracket] does not show, and a section left with nothing in it does not show either. Nothing is
   deleted: set HIDE_PH to false and every placeholder is back, so the gaps are easy to see while writing.
   The full list of what is still to fill is in the site content doc. */
export var HIDE_PH = true;

/* true when the words hold a placeholder, like "[Role]" or "A landing page and [brand work]." */
export function hasPh(s){ return typeof s === 'string' && /\[[^\]]*\]/.test(s); }

/* true when the words should show: always, or only when they hold no placeholder while HIDE_PH is on */
export function shown(s){ return !(HIDE_PH && hasPh(s)); }
