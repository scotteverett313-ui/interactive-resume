# Logo Splash Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show a first-visit gold splash on Home. The SE logo assembles, then the splash hands off into the menu bar.

**Architecture:** The splash has two parts.
- **The boot frame** lives in `public/index.html`. It holds the markup, the CSS keyframes, the logo pieces as data
  URIs and an inline script that decides whether to show it. It plays the entrance from the first paint.
- **`src/brain/LogoSplash.js`** takes over the frame once Home mounts. It runs the hold, the exit into the bar and
  the skip, with GSAP.

They share one contract: the global `window.__seBoot = { t0 }`, the element `#seBoot` and the class
`html.se-booting`.

**Tech Stack:** CRA (react-scripts 5), React 18, GSAP (already installed), Python PIL for the image cuts, and Playwright for checks.

**Spec:** `docs/superpowers/specs/2026-12-19-logo-splash-design.md`

## Global Constraints
- No new dependencies.
- The gold is `#F2C031` and the logo colour is `#28282A`.
- The splash shows only on Home (`/`), once per browser session. The session-storage key is `brain-splash-seen`,
  the same key the parked splash uses.
- `?splash=1` forces it and `?splash=0` skips it. Reduced motion means never.
- The whole run is about 2 seconds: the entrance ends at about 1.1s, the hold ends at about 1.4s and the exit ends
  at about 2.0s, followed by a 0.15s fade.
- Fallback: if the app doesn't take over, the frame hides itself after 6s.
- The splash is `aria-hidden`. The parked `Splash.js` is not touched.
- Build check: `DISABLE_ESLINT_PLUGIN=true CI=true npx react-scripts build`.

## Review Focus
- **A deep link** (for example `/about`) as the first visit: no splash. A later visit to Home in the same session
  also shows no splash.
- **The bundle is slow or broken:** the gold frame still goes away by itself after 6s.
- **A tap or scroll during the entrance:** it skips to the exit within about 0.6s, and the page doesn't jump or
  scroll underneath.
- **A phone at 320px:** the logo fits on screen, and the SE lands on the bar's smaller (24px) logo.
- **The page under the splash:** it can't scroll while the splash is up, and it scrolls normally afterwards.

---

### Task 1: Boot frame (pieces + markup + entrance + decide script)

**Files:**
- Create: `scripts/splash-pieces.py`. It cuts the S, the E and DESIGN from the stacked black logo, saves them
  under `public/brand/` and prints the data URIs.
- Modify: `public/index.html`
- Test: `/tmp/claude-0/s/489112739878/scratchpad/v2/boot.js` (Playwright)

**Interfaces:**
- **Produces:**
  - `window.__seBoot = { t0:number }`. It is set only when the frame shows.
  - The class `se-booting` on `<html>`.
  - The markup `#seBoot > .seb-panel > .seb-logo > (.seb-se > img.seb-s, img.seb-e) + .seb-dz > img.seb-d`.
  - The class `se-boot-held` on `<html>`. The app adds it to cancel the 6s fallback.
  - The class `se-boot-skip`. It jumps the CSS entrance to its end.

- [ ] **Step 1: Write the check `boot.js`.** It serves the build on port 4173 and checks four things:
  - `/?splash=1` with every `/static/js/*` request blocked: `#seBoot` is visible at 200ms, the three images have
    loaded (`naturalWidth > 0`), and at 7000ms `#seBoot` is not visible.
  - `/about`: `#seBoot` is never visible.
  - With `reducedMotion:'reduce'`, `/`: not visible.
  - A second load of `/` in the same context: not visible.
- [ ] **Step 2: Run it.** Expected: FAIL, because there is no `#seBoot` yet.
- [ ] **Step 3: Cut the pieces.** The source is `62cfaee5-image.png`, the stacked black logo.
  - **SE rows:** the bounding box down to the gap above DESIGN.
  - **DESIGN rows:** below that gap.
  - **The S/E split** follows the E's left edge, a straight line in the trimmed SE crop from about (497,15) at the
    top to about (386,548) at the bottom. Measure it again from the alpha. Everything left of the line goes to the
    S, everything right of it to the E, and both keep the full SE canvas so they line up when stacked.
  - Save at 2× of the 340px display width as WebP, quality 90.
- [ ] **Step 4: Add the boot frame to `index.html`.**
  - **The inline script** runs before `#root`. It mirrors `wantSplash` in `Splash.js`. When the frame shows, it
    adds `se-booting` to `<html>` and sets `__seBoot`. When the path isn't `/`, it sets the key.
  - **The CSS:**
    - `#seBoot` is `display:none` unless `html.se-booting`, and then `position:fixed; inset:0; z-index:2147483000`
      on gold.
    - The `.seb-logo` width is `min(340px, 72vw)`.
    - The S comes in from `translateX(-60vw)` and the E from `translateX(60vw)` over 0–0.75s with an overshoot
      ease, then a lock thump of `scale(1.04→1)` on `.seb-se` over 0.75–0.9s.
    - DESIGN rises from `translateY(110%)` inside the `overflow:hidden` `.seb-dz` over 0.8–1.1s.
    - The fallback animation fades `#seBoot` to `visibility:hidden` after a 6s delay, and is removed under
      `html.se-boot-held`.
    - `html.se-booting` sets `overflow:hidden` on the body.
    - `.se-boot-skip` sets `animation-delay:-2s` on the pieces.
- [ ] **Step 5: Build and run `boot.js`.** Expected: all four checks PASS.
- [ ] **Step 6: Commit** the script, `public/brand/*`, `public/index.html` and the check.

### Task 2: LogoSplash takeover, exit into the bar, skip

**Files:**
- Create: `src/brain/LogoSplash.js`
- Modify: `src/brain/BrainExperience.js`. Mount `<LogoSplash />` once when `FRONT_DOOR`.
- Test: `/tmp/claude-0/s/489112739878/scratchpad/v2/boot2.js`

**Interfaces:**
- **Consumes:** everything Task 1 produces.
- **Produces:** `export default function LogoSplash()`. It has no props, renders `null` and drives `#seBoot`.

- [ ] **Step 1: Write the check `boot2.js`.** It runs at 1440×900 and 390×844 on `/?splash=1`:
  - **The SE lands on the bar's SE.** Sample `.seb-se` every 50ms. Its last rect before removal is within 3px of
    the nav SE box: the left edge of the `.sn-mark img` rect plus 0.31 of its width, and the top plus 0.045 to
    0.955 of its height.
  - **The splash goes away.** `#seBoot` is removed from the DOM by 2600ms.
  - **Scrolling is restored.** `document.scrollingElement.scrollTop` is 0 while the splash is up, and scrolling
    works after it.
  - **Skip works.** On a new page, a click at 300ms means `#seBoot` is removed by 1100ms.
- [ ] **Step 2: Run it.** Expected: FAIL, because the frame never leaves and the fallback hides it at 6s.
- [ ] **Step 3: Implement `LogoSplash`.**
  - **On mount:** if `!window.__seBoot`, return. Otherwise add `se-boot-held`.
  - **The wait:** wait until `max(0, 1400 - (performance.now() - t0))`.
  - **The exit timeline**, 0.6s with `power3.inOut`:
    - The panel's `clip-path` goes from `inset(0 0 0 0)` to `inset(0 0 calc(100% - var(--nav-h)) 0)`. Read the
      nav height from the `.site-nav` rect.
    - `.seb-se` gets an x/y/scale tween from its rect to the nav SE box.
    - `.seb-dz` goes to `opacity:0`.
  - **The finish:** fade `#seBoot` out over 0.15s, remove it, remove `se-booting` and delete `__seBoot`.
  - **The skip:** pointerdown, keydown, wheel or touchmove adds `se-boot-skip` and starts the exit now.
  - **If `.sn-mark img` is missing:** just fade the frame out.
  - **On unmount:** kill the timeline.
- [ ] **Step 4: Build, then run `boot2.js` and `boot.js`.** Expected: PASS. Also save frame screenshots at 0.4,
  1.0, 1.6 and 2.0s at 390 and 1440 and look at them.
- [ ] **Step 5: Run a regression check.** `sw2.js` and `crawl.js` give "bad 0" and no redirects.
- [ ] **Step 6: Commit.**

### Task 3: Ship

- [ ] Add a `docs/status.md` bullet under the Dec 19 launch round.
- [ ] Push to `one-site-front-door`, wait for the Vercel status to report success, and check
  `/?splash=1` on the preview.
