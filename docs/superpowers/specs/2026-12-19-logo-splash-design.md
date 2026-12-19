# Logo splash: design (Dec 19)

Short design. Scott approved it in chat ("go ahead with your splash design").

## Intent
A first-visit intro that introduces the new SE|Design logo before people meet Home. It also replaces the blank
white moment while the site loads.

## What a visitor sees
1. **From the first paint**, the screen is the menu-bar gold (#F2C031). This happens before the site's code has
   loaded.
2. **The entrance.** The S and the E slide in from opposite sides and lock together on the slash, with a small
   thump. DESIGN then rises in underneath. The stacked logo is the composition.
3. **The hold and exit.** After a short hold, the gold screen shrinks up into the menu bar. The SE scales down and
   lands exactly on the SE of the logo in the menu bar, and DESIGN fades out. The splash then fades away, and the
   bar's own "| DESIGN", Open for work and Menu appear around the SE. The Home hero is revealed under it.
4. **Length.** About 2 seconds in all.

## Rules
- It shows only on the first visit to Home (`/`) in a browser session. Arriving anywhere else counts as the visit,
  the same as the parked splash.
- `?splash=1` forces it and `?splash=0` skips it.
- Under reduced motion it never shows.
- A tap, key, scroll or swipe skips it: the entrance finishes at once and it goes straight to the exit.
- If the app never takes over (a script error, say), the gold screen fades by itself after about 6 seconds, so the
  page is never stuck behind it.
- It is decoration only (`aria-hidden`). The page title already names the site.
- No new packages. It uses GSAP, which the site already has.

## Approaches
- **A. Inline boot frame plus a React exit (picked).** The gold screen, the logo pieces and the entrance are inline
  in `public/index.html` (CSS keyframes, with the images as small data URIs). They play from the first paint, with
  no wait for the bundle. A small React piece takes the frame over once Home has mounted: it runs the hold and the
  exit with GSAP, measured against the real menu-bar logo. This is the only way to cover the blank load moment.
- **B. React-only splash, like the parked one.** This is simpler, but the white blank still shows until the
  bundle loads, and the "gold from the first moment" part is lost.
- **C. CSS-only, no React.** This can't measure where the menu-bar logo is, so the hand-off into the bar would be
  approximate.

## Build notes (builder's calls)
- **The logo pieces** are cut from Scott's stacked black logo file. The S and the E are split along the slash.
  DESIGN is a third piece.
- **The parked splash.** `Splash.js` (the name splash) stays parked and is not deleted.
- **The new splash** is `LogoSplash.js`, mounted by `BrainExperience.js` when the front door is on.
