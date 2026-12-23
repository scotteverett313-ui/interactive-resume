# Inside Scott's Brain: status

As of Dec 17, 2026: a new direction, one site at scotteverett.design (see below and docs/one-site-plan.md); Phase 1, the front door, is in. Before that, Dec 1: the Teach pages (splash, hub page, UofM Flint); before that, spot colors off (blacks), placeholder icons, static behind the hub pages. Before that, Nov 30: the new direction. Parts 1, 2 and 3 done (Home's pictures are stand-ins); Part 4 done (hub pages show [Icon] placeholders until Scott's drawings arrive). Paste this into a new chat session to pick up where we left off.

## New direction (Dec 17)

- **One site at scotteverett.design, front door first.** The old Wix site led with a price menu, said "we", had about seven buttons and showed little work. The new site leads with the work, in Scott's own voice ("I"), with one button everywhere (Start something). Testimonials stay; price talk is saved for the call.
- **The whole plan:** `docs/one-site-plan.md`, six phases, one draft PR per phase into `brain`. Stop after each PR so Scott can check the Vercel preview; merge only on his word. Going live (Phase 6) waits for his yes.
- **The look:** gold, charcoal, cream and coral, with teal, blue and orange for tiles. Chunky 3px borders and solid shadows, pill buttons that press down. Headings in Archivo (wide, heavy, uppercase), text in Inter, hand notes in Caveat.
- **Phase 1, the front door (done, PR open):** `FrontDoor.js` and `front.css`, words in `FRONT` in `content.js`. `FRONT_DOOR = true` parks the splash, the brain zoom intro, the "What are you looking for?" bubble and the It All Connects map, not deleted (false brings them back). Sticky gold nav, the WHAT UP DOE hero with Scott waving and four stickers you can drag that also link, the ticker, What I make tiles, eight work cards pinned up, Teach and Build halves, Kind words, and the coral footer.
  - Start something opens Work with me until the Start something flow (Phase 2) is built. Each button already says which path and pick it wants.
  - The What I make pictures are stand-ins from the site (Miss G, Robear Detroit, Dirt Rich, Wesson Art, Civilla) until Scott picks.
  - Still to come from Scott: the hello line (`[One line hello]`), testimonials (`[Testimonial]` for now; never invent quotes), and his own doodles (the arrow and underline are stand-ins).
  - The menu's Replay intro reads "Home" while the intro is parked.
- **Every page in the new look (Dec 17, Scott's feedback on the PR #10 preview):** the hub pages, project pages, About, Can't Stop Thinking About, Just the work, the Gallery, Work with me and the menu keep their layouts and words, restyled with `restyle.css` (active while `FRONT_DOOR` is on, via the `.one-site` class) and the `front` palette in `palettes.js`. Work is orange, Teach blue, Build teal. The fabric, the static and the grain are off; light and dark mode wait (the one-site look has one palette). Just the work's cards are pinned up with tape, names handwritten. Since the map is parked, the trail and the back buttons say Home instead of Brain (`BACK_HOME` in `content.js`). `FRONT_DOOR` moved to `content.js` so every page can read it.
- **Preview v3 add-on (Dec 17):** saved in `docs/one-site-plan.md` ("Add-on from the site preview, version 3"); each part goes in its own phase.
  - Phase 1, built: the hero has a quieter cream "See the work" button beside Start something (it opens Just the work), and a speech bubble beside Scott (`FRONT.bubble`, stand-in lines) that shows one line every few seconds and opens Start something when tapped. It holds still while the pointer or keyboard is on it, and stays on the first line under reduced motion. Its class is `.fd-say` (`.fd-bubble` is Kind words).
  - Phase 2, to build with the flow: "Takes about 2 minutes", "Step X of N", the last screen's "How should I get back to you?" (Email, Phone call, Text) with a matching field, and the optional "How did you hear about me?". Both go in the email.
  - Phase 5, to build then: the doodle hunt behind `DOODLE_HUNT` (8 doodles as labelled buttons, a "Doodle hunt 0/8" counter bottom left, a thumbs-up toast at 8 with a line Scott writes).
- **Phase 2, Start something (Dec 17, in PR #10 at Scott's word):** `StartFlow.js` and `start.css`, every word in `start.js`. One question per screen, full screen over any page, at `/start`.
  - First screen "What brings you here?" (with "Takes about 2 minutes"): A project, Partner or collab, Teaching or a workshop, Just saying hi. Each path has its own questions, then "How should I get back to you?" (name; Email, Phone call or Text with the matching field; the optional "How did you hear about me?"), then a review with Edit on every answer. Every screen shows "Step X of N" and a progress bar.
  - Buttons open it on a path: the What I make tiles open the project path with their pick chosen, Book a workshop the teaching path, Build with me the partner path, Just say hi the hi path, a project page's "Need something like this?" the project path. Every other Start something, the status button and the menu's Contact (now "Start something") open it at the first question.
  - Sends through Web3Forms. The key is read from `REACT_APP_WEB3FORMS_KEY` when the site builds (set by hand in Vercel; never in the code). The subject names the path ("New project: Website, nonprofit"). With no key, or if sending fails, it says so and offers a plain email that already holds the answers. A hidden box catches bots.
  - Scott on the side panel: waves at the first question, thumbs-up for a project or teaching, heart for partner, coffee for hi, thumbs-up on send. The panel takes the path's color (project coral, partner teal, teaching blue, hi aqua). Confetti on send, none under reduced motion. On a phone he sits in a band along the top.
  - Closing part way keeps the answers for the visit; Start something with no path picks up where they left off. Escape closes it. While it (or any page) is open, the front door behind is out of reach for the keyboard.
  - `/work-with-me` and `/contact` land on `/start`; vercel.json and moved.js send the old contact addresses there too. `START_FLOW` in `start.js` parks the old Work with me page (`StudioPage.js`) and its EmailJS form (`ContactForm.js`), not deleted (false brings them back).
  - The free 45-minute call link waits until Scott gives a working one. The line under each choice is stand-in copy in `start.js`.
- **Old pages parked, one menu (Dec 18, Scott's feedback on the PR #10 preview):** `OLD_PARKED` in `content.js` (on with `FRONT_DOOR`) parks the hub pages with the blob cards (Work, Teach, Build and the hubs under them) and the Gallery. Nothing is deleted; false brings them back.
  - One menu everywhere, `SiteNav.js` and `nav.css`: the SE|DESIGN mark (home), the status pill, Work, About, Can't stop thinking about, and Start something. On a phone the links fold into a Menu button. It replaces the front door's own nav and the old white menu, the trail and the dots on inner pages; on an inner page it sits fixed along the top.
  - Work opens Just the work. Old hub addresses land there filtered: `/work` and anything under it to Work, `/teach` to Teach, `/build` to Build, `/gallery` to All. A project page under a hub keeps its own address. The Build heading on Home opens Just the work on Build, and the Teach heading opens the UofM Flint page.
  - Checked on a local build: every link on Home, Just the work, About, Can't Stop Thinking About and all 13 project pages lands on a live page or the Start something flow, never a parked page.
- **Buttons, What I make and the bubble (Dec 18, Scott's feedback):** one button size everywhere (54px tall, 17px type, the same shadow); on Home the old big size is gone. On a phone every button runs the full width of the screen, all the same width (sections keep 16px sides). The action buttons on inner pages ("Need something like this?", Visit, a page's own buttons, Back to the top) match Home's; the small pills (Back home, the filters) stay small.
  - What I make: on a phone each tile is one row, picture on the left, so no name breaks ("Illustration" was splitting). In between, three then two centered; wide, five across. Names keep two lines' room, so the pictures line up.
  - The hero bubble's tail is a comic tail from its bottom edge pointing down toward Scott's face, joined to the outline (was a small notch lost against his hair).
- **Launch round (Dec 19, Scott's edit list):**
  - *Can't stop thinking about* is parked too (`CURIO_PARKED` in `content.js`, on with `FRONT_DOOR`): its addresses land on About, the cup sticker goes to About, and no page links to it. Nothing is deleted.
  - *Services* is in the menu (Work, About, Services, Start something) at `/services`: three packages in [brackets] until Scott fills them in (`src/brain/services.json`), the What I make areas, and a download of the packages as a PDF (`public/se-design-services.pdf`). After editing services.json, make the PDF again with `NODE_PATH=$(npm root -g) node scripts/services-pdf.js` (it uses Playwright from the machine, not a site dependency). A package can get its own page later (`page` in services.json).
  - *Home hero:* bigger stickers, kept off the title; "start here" sits centered over the Start button with a new looped arrow; the first screen ends on the ticker strip, straight across (a tilt was tried and dropped) with a round "scroll down" sticker that spins and takes you to What I make. The Open for work dot pulses (none under reduced motion).
  - *Home sections:* each What I make tile has a short description (Scott's own words from the old landing page form); Build shows its line from the map; Teach has the UofM Flint logo in a circle beside its title (`FRONT.teach.logo`, `public/proof/teach/uofm-flint-logo.webp`, Dec 20; a labeled box shows if the logo is ever set back to null); Kind words have comic tails and fuller [bracketed] stand-ins. Sections rise in as they scroll up (Teach from the left, Build from the right).
  - *Everywhere:* a masking-tape picture (`art/tape.webp`) holds up the work cards instead of the flat rectangle; a fine paper grain lies over the whole site; one type scale (`--t-h1`, `--t-h2`, `--t-lede` in `restyle.css`) for titles across Home, pages, Services and Start; Start's choices stack on tablets.
  - *About:* the photo's crop centers on Scott's face (`focus` on the page), and a labeled spot waits for the new photo.
  - *Stickers:* padded copies of the character pictures (`*-pad.webp`) so none touch the edge of their file and get cut off.
  - *Logo:* Scott's official SE|Design logo replaces the typed mark in the menu bar (`art/se-logo-h.webp`), signs off the Home footer (`art/se-logo-stacked.webp`), and is the favicon and phone home-screen icon (`public/favicon.ico`, `apple-touch-icon.png`).
  - *About (Dec 20):* Scott's drawn headshot on the Teach blue leads the About page (`public/proof/about/scott-drawn.webp`, square, cropped from the top); his photo moved into About me, filling the old [new photo] stand-in.
  - *Drawn poses (Dec 20):* Scott's drawn wave, thumbs-up and heart replace the clay ones (home hero, Start something, the parked studio sheet), cut out of their cream background with `scripts/character-cutout.py` (Pillow and numpy only). Same file names in `src/brain/art`, so nothing else changed; the clay versions are parked in `src/brain/art/clay-parked/`. *Drawn coffee (Dec 20):* the sitting coffee pose is now Scott's drawing too (the home footer and Start something), cut out the same way; the clay one is parked with the others. Still clay: the front pose, the Teach pictures and the hero stickers. *Hero bust (Dec 20):* the home hero shows Scott as a bust (head, chest and waving hand, `src/brain/art/scott-bust.webp`, cropped from the drawn wave), as tall as the room between the title and the buttons, its flat bottom on the hello row. On phones the stage stretches so he stays on the hello row, and the speech bubble is placed just under the title. The big title's top size went from 190px to 150px so WHAT UP DOE stays on one line on wide screens.
  - *Laptop and tablet hero (Dec 20):* the hero stickers' size follows the screen's height too (17svh), the papers sticker sits a little lower (.68) and sticker labels stay on one line, so the stickers no longer run into each other on short laptop screens (1280×720, 1366×768). The bust is never wider than about 45% of the screen (56% on an upright tablet) and always sits on the hello row; the title's 10.2vw keeps WHAT UP DOE on one line on tablets.
  - *Placeholders hidden (Dec 20, Scott: "Just hide placeholders"):* anything still in [brackets] is left off the page instead of showing. `HIDE_PH` in `src/brain/placeholders.js` (true) does it; nothing is deleted, and the words stay in `content.js`, `services.json` and the content doc. Hidden for now: the Home hello line and Kind words, project detail rows, accordion sections, picture slots and captions that are still stand-ins, not-ready links, a work card line, and the Services packages with their PDF button. A section with nothing real left in it is skipped whole. Set `HIDE_PH` to false to bring every placeholder back; fill a line with real words and it shows on its own.
  - *Scott's Dec 20 round:* About no longer shows his photo in About me (parked in `content.js`, the drawn headshot still leads the page). On laptops and desktops the hero bust is taller and starts higher, his cap tucked over the bottom of WHAT UP DOE (`--lift` in `front.css`, in title heights); phones and upright tablets are limited by the screen's width, so they stay as they were. On project pages, opening an accordion section no longer jumps: while the panels slide, the clicked heading is held where it was (`holdInPlace` in `ProjectView.js`; a wheel, touch or key hands scrolling back at once). In Start something, Scott stands the full height of the side panel (was at most 560px), and the phone band is taller with him head to waist.
  - *Drawn Teach pictures (Dec 20, Scott: "I have 2 teach images"):* Scott at the whiteboard (`public/proof/teach/teach-whiteboard-drawn.webp`) replaces the clay whiteboard on Home's Teach half (cropped from the top so his cap shows), the UofM Flint card and the top of the UofM Flint page; Scott walking students through a storyboard (`teach-storyboard.webp`, square) replaces the clay critique picture on the UofM Flint page. The clay files stay in `public/proof/teach/`, parked. Still clay there: `teach-sketching.webp`. The UofM Flint card in Just the work had no picture (its page lays pictures out in a column, with no lead picture); `leadOf` in `WorkScroll.js` now falls back to a node's hub card picture, held where the card's `focus` says (UofM Flint: from the top, so Scott's cap shows on phones).
  - *No more "Scott's Brain" on the site (Dec 20, Scott: "Need to remove all mention of Scotts brain and replace"):* since the SEO pass, tab titles end "Scott Everett · SE|Design" and nothing a visitor sees says Scott's Brain. The last trace, the filter buttons' screen-reader label "Filter by part of the brain" (Just the work and the parked Gallery), is now "Filter the work". Still in parked parts only (not on the site): "← Back to brain" (`BACK_HOME` when `FRONT_DOOR` is false), the brain map's labels, "Back to the brain" on the parked hub pages, and This Site's "This site: the brain map". The splash's saved flag `brain-splash-seen` is internal and kept, so returning visitors don't see the splash again. A Google result or link preview that still says "Inside Scott's Brain" is an old cached copy; it updates when they fetch the site again (Search Console's URL inspection, Request indexing, speeds it up).
  - *SEO pass (Dec 20, Scott: "Need a SEO pass on scotteverett.design"):* every address gets its own tab title ("Civilla · Scott Everett · SE|Design"; Home is "Scott Everett · SE|Design · Designer in Detroit"), description and canonical address, set as the page changes (`src/brain/seo.js`, called from `BrainExperience.js`; `nameFor` in `routes.js`). Descriptions use only words already on the site: a page's lede and story, the Services line, Just the work's line, the Start something choices. A sentence still holding a [placeholder] is left out, and a page with only a short line also gets the Services line. `/the-work/<project>` points to `/the-work`. Home's WHAT UP DOE is the page's one h1 (with a hidden line, "I'm Scott Everett, a designer from Detroit."); under an open page it becomes a plain div, so each page has one h1. `public/index.html` has the new description, link preview tags (`public/og-image.jpg`, 1200×630) and structured data (Scott, SE|Design, the site; LinkedIn and Instagram from the footer). `public/robots.txt` and `public/sitemap.xml` are new; `scripts/sitemap.js` remakes the sitemap from a local build (run it when pages are added or parked). Link previews on social apps always show the site-wide card, since they don't run the page.
  - *Home flow (Dec 20, Scott: "Can the work page scroll horizontally though the work then back vertically when visitors scroll down the home page. I need more interaction between the home page sections"; design in `docs/superpowers/specs/2026-12-20-home-flow-design.md`):* when The work reaches the menu bar it holds, and scrolling down slides the 8 cards right to left. The browser holds it (`.fd-work-in` is position:sticky inside a section made taller by the row's travel, `--run`); GSAP ScrollTrigger on Home's own scroller (`#frontDoor`) only drives the slide. A ScrollTrigger pin shook on phones (Scott: "shakes up and down like an earthquake"), so it isn't used; Scott's thumbs-up and See all the work wait at the end, then the page carries on down. Works on phones too (a swipe down drives it); tabbing to a card off to the side scrolls to it. What I make's background starts in the hero's gold and turns cream as it comes up, the work's goes cream to white, and the ticker speeds up while scrolling and runs backward while scrolling up. The coffee in the footer pops in. Scott's heart beside Build with me is parked (`BUILD_HEART` in `FrontDoor.js`; Scott: "Dont like the little character on the build section"). Under reduced motion none of it runs: the cards stay in their grid (`.fd-run-on` is only set by the effect in `FrontDoor.js`).
  - *Logo splash:* the first visit to Home in a browser session opens on the menu-bar gold. The S and the E slide together on the slash and DESIGN rises under them; then the gold shrinks into the bar and the SE lands on the bar's own SE (about 2s). The first frame is in `public/index.html`, so it paints before the app loads; `LogoSplash.js` does the hand-off. A tap, key or scroll skips it; it never shows with reduced motion or on a deep link; `?splash=1` / `?splash=0` force or skip it; if the app never takes over, it clears itself after 6s. Pieces: `scripts/splash-pieces.py`. Checks: `scripts/splash-checks/`. The older name splash (`Splash.js`) stays parked.

- **First Moves page (Dec 21, Scott: "Can we preemptively create a page for the site about the project"; PR `first-moves`, not merged):** a project page in SE|Design's client row for the First Moves baby flash cards Scott designed for Marie Leznicki's brand, Mindstead (Mar to May 2026). It waits on Marie's OK to post about the cards (Scott asked her Dec 21) and Scott's go. Words come from Scott's message and his project emails; the right column (`column`) has the box front, a 58 number panel, one card from each of the six parts, and Belly Reach front and back, all cut from the final print PDFs (`public/proof/first-moves/`). Two [placeholders] stay hidden until filled: a before and after picture (an AI image next to the finished vector), and Marie's quote (never write one for her). A quote block whose text or credit is still in [brackets] is now hidden like other placeholders (`Block` in `ProjectView.js`). The arrow by the title opens the Amazon listing.

## The project

- **What:** Scott Everett's portfolio, shaped like his brain. A clay 3D character greets you, scrolling opens his head, and the work sits on a map of three gravity points: Work, Teach and Build.
- **Repo:** `scotteverett313-ui/interactive-resume`, branch **`brain`**.
- **Live site:** `main` is the current live resume. It has not been touched and must not be until Scott says to launch.
- **Preview:** every push to `brain` builds a Vercel preview. It sits behind Vercel's login until Deployment Protection is turned off.
- **Stack:** Create React App (react-scripts 5), React 18, react-router-dom 7, GSAP 3.14 with ScrollTrigger, EmailJS.

## Ground rules

- Work only on `brain`. Never touch `main`.
- No new dependencies without asking first.
- Keep: Escape goes up a level, keyboard focus on every node. (Skip intro and Replay intro are parked with the intro behind `FRONT_DOOR`; the menu's Replay intro reads "Home" while the front door is on.)
- Reduced motion skips the intro and the splash and stills the motion.
- Mobile: 100dvh full height, portrait crop on the character, touch drag works, no sideways scroll.
- The animation loop writes to SVG attributes through refs, not React state.
- Type (Dec 17): big headings in Archivo (width 125, weight 900, uppercase), text in Inter, hand notes in Caveat. This replaces Bricolage Grotesque for headings, page by page as each phase restyles it; pages not restyled yet keep Bricolage Grotesque for now.
- Placeholders in [brackets] stay. Never invent facts; draft lines for Scott to approve.
- Nothing gets deleted: pages that leave the site are parked (`parked: true`), not removed.
- Commit at each checkpoint with a clear message and push, so Scott can check the preview on his phone.
- Build check: `CI=true npx react-scripts build` (lint warnings count as errors).

## The focus pass (done)

The site went from about 45 pages and three ways to browse to a small site where every page that shows is finished. Six steps, one commit each:

| Step | What | Commit |
|---|---|---|
| 1 | Parking: `parked: true` takes a node off the site without deleting it | `00ed6871` |
| 2 | The new tree: Work, Teach, Build, plus About and Can't Stop Thinking About as single pages | `bb131f08` |
| 3 | The More door: one small blob per hub, showing only finished pages | `07bbdea7` |
| 4 | Fewer doors: menu, front door, stickers, Just the work, featured | `4cf3b069` |
| 5 | Redirects for all 56 moved or parked addresses | `77cc5a43` |
| 6 | Checks at three sizes (and a pager fix for 320px phones), docs brought up to date | (this commit) |

## Just the work: a card grid with filters (Dec 12)

- Scott: "Just the work page scrolls too much and focuses on just Civilla work first, needs a solution." He picked a card grid with filters.
- `WORK_GRID` in `WorkScroll.js`: one card per project (picture, part of the brain, name, one line) with the Gallery's All / Work / Build / Teach filters. A card opens the project's page, and Next carries on through the cards on show.
- Civilla's own pages (Secretary of State, Project Cohere) stay inside Civilla's card. Which projects lead: `INDEX.gridLead` in `content.js` (Robear Detroit, First Fire, Wesson Art, Civilla for now); the rest follow the map's order.
- The one long scroll is parked behind `WORK_GRID = false`, not deleted. Addresses stay: `/the-work/<project>` lands on that project's card.

## Dark mode button parked (Dec 12)

- Scott: "Remove the Darkmode button." The round button in the bottom-right corner is parked (`THEME_TOGGLE_PARKED` in `ThemeToggle.js`).
- Light and dark mode both stay. The site still follows the visitor's device, a choice made before is still remembered, and `?theme=light` or `?theme=dark` still works.

## Gallery: a mosaic with fewer pictures (Dec 12)

- Scott on the rows: "The gallery is honstey just too much. Can just get a mosaic style with way less images. I like the filters. Add a few solid color blocks with simple text (similar to the teach page with "7course")."
- The whole-site Gallery is now a mosaic: one picture per page (its first), at most 12 (`MOSAIC_MAX`), packed tight. The first picture is big; wide ones span two columns and tall ones two rows. Each shows its page's name on hover (always on touch screens).
- Three solid blocks sit in the mosaic, all with words already on the site: Teach's "7 courses designed and taught" (teal), Build's "Things I make on my own time." (Build's color), and Teach's quote (salmon). They show with All and with their own part's filter, and hide while a tag is picked.
- The filters work as before. "See it as a list" still has everything, and a level's own gallery keeps its wall.
- The rows from earlier today are parked (`GALLERY_ROWS = false`). `GALLERY_MOSAIC = false` turns the mosaic off. The blocks are `BLOCKS` in `GalleryPage.js`.

## Gallery: rows by part of the brain (Dec 12, parked the same day)

- Scott: "Gallery page needs a layout update feels disconnected." He picked rows by part of the brain.
- The whole-site Gallery now shows Work, Teach and Build as colored rows that scroll sideways, each in its hub color with a count. Pictures outside those three sit in a last row, "Everything else".
- Pictures keep their real shape (sizes from `picsizes.js`), stay in color, and carry their page's name under them. Pressing one opens the viewer, which steps through in row order.
- Each row has back and on arrows and "See all", which opens that part as a full wall (the same as its filter chip). The arrow keys move picture to picture. On a phone the rows swipe and the arrow buttons hide.
- The tag chips still narrow every row. A level's own gallery keeps the single wall.
- To park the rows, set `GALLERY_ROWS = false` in `GalleryPage.js`.

## Work with me: the character reacts to your pick (Dec 12)

- Scott stands beside the title on Work with me. He waves when the page opens.
- Picking "I have a project." switches him to the thumbs-up. Picking "I'm a creative, let's link." switches him to the heart.
- On a phone he sits smaller, above the title.
- The poses are `src/brain/art/scott-wave.webp`, `scott-thumbs-up.webp` and `scott-heart.webp`, cropped from the 1800px Global poses to one shared box so they line up.
- All three load up front and stack, so a swap never flickers. The swap is a short pop, off under reduced motion. He is decorative (aria-hidden).
- To park him, set `STUDIO_CHARACTER = false` in `StudioPage.js`.

## Blob cards: icons parked (Dec 12)
Scott: "Remove icon on blobs."
- The hub page blob cards (Work, Teach, Build and the levels inside) no longer show the round icon. A card with its own picture (Teach) keeps it.
- Big blobs without an icon are a little shorter, so the title doesn't sit under empty space.
- Parked, not deleted: `ICONS_PARKED` in HubPage.js. false brings the icons back. icons.js stays.

## Scott's line moves to the bottom left corner (Dec 12)
Scott: "Im not a fan of the character with captions position. Needs a better solution." He picked "Face in the corner".
- On a `rich` level (Work, Build), the face and speech bubble no longer sit under the breadcrumbs. Nothing sits under the trail there now, so the title is higher.
- His face sits bottom left, beside Open for work (CornerSays.js, inside #siteBar). Arriving on a level, the line pops up over the face for 5 seconds, then tucks away. Tapping the face, hovering it, or tabbing to it shows the line again.
- Opening and closing a page over the level does not repeat the line; a new level does.
- With the face there, Just the work shortens to "The work →" at 400px and under, so both chips fit.
- Parked, not deleted: `SAYS_IN_CORNER` in Crumbs.js. false brings back the face and bubble under the trail.

## SE|Design: clients in a sideways row (Dec 11)

Scott, Dec 9: "SE|design "Clients" can side Scroll through 4-5 Projects Picture reveals on hover and select", picked on Dec 11, then "Show all 5 now". Built on the `clients-side-scroll` branch for review; `brain` and `main` untouched until he says merge.

- **One row:** the SE|Design page is one sideways row under the heading "Clients" instead of big cards with KRW in a small "More" row below. `row:'Clients'` on the `sedesign` node in content.js; `ClientRow.js`, read by HubPage.js; "SE|Design's clients in one sideways row" in brain.css. Take `row` off to get the old cards back.
- **Order:** Miss G, Martez Hurd, Robear Detroit, Micro Money Management, then KRW Branding (the tree's order, More last).
- **Picture reveal:** each client rests as a solid blob in Work's black with its name and line. With a mouse the picture opens out through the blob on hover and a click opens the page; with a finger the first tap shows the picture and a second opens it; with the keyboard focus shows it, Enter opens it and the arrow keys move along the row. The name moves onto a paper label while the picture shows. Two round buttons and dots under the row step through it. Reduced motion: no glide, no reveal animation.
- **All 5 show:** Miss G and Martez Hurd still have [brackets] in their words, so the waiting rule would hold them back. `shown:true` on each lets them show now, brackets and all (dashed underline). Take it off to hold one back again. They also show on Just the work and the Work list now, since those follow the same rule.
- Not checked here: the build (no packages installed in this session); the Vercel preview build is the check.

## Go deeper rows parked on every hub page (Dec 11)

Scott, Dec 11: "I want remove all go deeper under the blogs on all pages" (blobs). On the `clients-side-scroll` branch with the client row.

- No hub page shows the small row under its big cards now: Build's Go deeper (VaultMark) and Teach's small card (Digital guides) are gone, as Work's already was. Parked, not deleted: `SMALL_ROWS_PARKED = true` in HubPage.js; false brings them back.
- VaultMark still has its page and address, and shows in Just the work. Digital guides was "Coming soon"; UofM Flint's page keeps its own guides button.
- Civilla's project page keeps its own Go deeper list (Scott, Dec 11: "Selection throught the civilla work is fine").

## Work: Go deeper row parked (Dec 11)

Scott, Dec 9: "remove go deeper in the Work section", picked on Dec 11. Built on the `remove-go-deeper` branch for review; `brain` and `main` untouched until he says merge.

- The Work hub page no longer shows the small "Go deeper" row under its cards (Civilla's Secretary of State, Project Cohere and MDHHS). It is parked, not deleted: `deeperParked:true` on the `work` node in content.js, read in HubPage.js. Set it to false to bring the row back.
- Those three pages still exist at their addresses, and Civilla's own project page still lists them under its own "Go deeper" (ProjectView.js). Teach and Build keep their small rows.
- Not checked here: the build (no packages installed in this session); the Vercel preview build is the check.

## It all connects: tidied map and picture reveal (Dec 9)

Scott, Dec 9: "New layout for the It all connects page Picture reveals on hover and select", then picked "Tidied map" from three layouts. Built on the `connects-tidied-map` branch for review; `brain` and `main` untouched until he says merge.

- **Tidied map (Home.js `layout`):** on a wide screen, Work and Build sit across the top and Teach is centered under them, in an even triangle sized and centered in the room left by the title, menu, depth dots and bottom bar (`ROOM`). The small holes sit in two columns down the outer edges, spread evenly between the rows. Each small hole's faint line goes to its nearest big hole. `settle` is still there as the safety net for odd sizes. Phones keep the one-column stack.
- **Picture reveal:** each hole rests covered (`.hole-cover`, a solid blob in its hub's black, `--spark` for the small ones). Hover or keyboard focus lifts the cover and the picture fades in. On a phone the first tap shows the picture and a second tap opens it. The pressed hole stays uncovered while it grows.
- **Names inside:** a big hole's name sits inside the blob, cream on black, and moves onto a cream label once the picture shows. Its card line stays under it. Small holes keep their name and line under them.
- **Teach line and Garden:** on this branch the Teach hole already reads "Seven courses at UofM Flint, and guides you can use." and Garden has no hole yet (its page waits), so neither needed a change here. Scott's screenshot showed them differently.
- **Toward the Figma mockup (Scott, Dec 9: "The screen shot is a simpler/ruff version made in figma. I have new images in the "Global" in images folder that can be used."):** on a computer (at least 900 by 560) Scott sits at the lower left with his coffee (`art/scott-sitting-coffee.webp`, the sitting pose "Scott-Character-2" from the Global images folder, cropped and resized to 900px tall), and the holes take the room to his right. The small things are stickers instead of holes (`STICKERS` in Home.js): Can't Stop Thinking About wears the cup, Gallery the papers, and Garden will wear the flowers once its page is ready. A sticker opens on the first press; it has no picture to reveal and no hole to grow. Phones keep the one-column stack, with stickers and no Scott. The mockup's second "Garden" label on the computer sticker was not copied.
- Not checked here: the build (no packages installed in this session); the Vercel preview build is the check.

## Smoother flow (Dec 9)

Scott, Dec 9: "the whole flow should be smoother", then "All of it, go" on the three fixes below. Built on the `flow-smoother` branch for review; `brain` and `main` untouched until he says merge.

- **Shorter scroll:** `#intro` is 320vh (was 500vh), so the front door takes about three screens instead of five.
- **No back and forth:** the camera's pull back out from the Question now runs under the cut on the forehead (`Q_OUT` and a 1.3s ease), so the head opens straight from the close-up instead of after its own pull-out beat.
- **Faster picks:** the Question comes in sooner and holds less (`Q` 2.6, `Q_IN` .35, `Q_OUT` 2.1; was 3.8, .7, 3). The splash holds 1.3s (was 1.7s).
- **Plays through sooner:** letting go of the scroll plays the rest through once the lid starts to lift (label `open`), not only once the brain is out (`zoom`). The snap takes 1.2s to 4s to get there (was .8s to 2.2s), so it does not rush.
- Not checked here: the build and the three sizes (no packages installed in this session); the Vercel preview build is the check.

## Teach (Dec 1)

Scott's Teach brief: a splash for Teach, a Teach hub page, and the UofM Flint page in the two-column layout. Placeholder pictures until Scott's files arrive.

- **Where it lives:** `TEACH` in content.js (the splash, the Digital guides, the seven courses, the number panel, the quote); the `teach` and `umf` nodes use it. New: `HubSplash.js`; the hub page, project page and palette grew a little (below).
- **Splash** (`HubSplash.js`): arriving in Teach, "Teach" and its blurb fill the screen for 1.5s, then slide away up. A press or any key sends it sooner. Once per visit: into UofM Flint and back out does not show it again; Home and back does. Not over the site's own splash or the intro. Reduced motion: none. Any gravity point gets one by adding `splash:{ title, line }`.
- **Teach hub page:** one big card, UofM Flint (its picture and "I teach the way I learned, by making."), and one small, Digital guides (its picture, "[What they are, in a few words]"). A level's `extras` are cards for things off the site; a level with extras is a hub page even with one page in it (`only()` in content.js), so Teach no longer passes straight through to UofM Flint. Until `TEACH.guides.url` is a real link the guides card says "Coming soon" and is not a link or button at all. A node's `card` { image, line } puts a picture in its card instead of the icon.
- **Background:** the brief says "on the fabric background"; the Teach hub page has the still static, like Work's and Build's, since Scott's Dec 1 call put the static on that level. [Scott: say if Teach should keep the neural fabric instead]
- **UofM Flint page:** `page.details`, `page.accordion` (Overview open on arrival; The courses, the seven names and lines; How I teach; What students made), `page.buttons` ("Get the digital guides", Coming soon until the link is in; "Book a workshop or talk", Work with me), `page.column` (the right column in the brief's order: whiteboard square, the 7 panel on teal, courses 1 to 4, critique 16:9, courses 5 to 7 and the Digital guides card, the quote on salmon, sketching square, guides cover 4:5). The arrow by the title is the Digital guides link, hidden until it is in. Course cards are two across on every screen.
- **Colors:** the brief asks for teal and salmon panels. Those are the old spot colors, which Scott took off on Dec 1, so they are their own pair in palettes.js (`panels`), used only here, dark type on both in either mode. [Scott: keep teal and salmon here, or make them blacks like the rest]
- **Prev / Next:** Teach has one project, so UofM Flint's Prev / Next step through every project in Just the work's order (a gravity point with one project does this now).
- **Pictures** (Dec 1, from Scott's Drive, made into WebP with a .thumb copy in `public/proof/teach/`): teach-whiteboard (the user journey map; also the UofM Flint card on the hub and, as a stand-in, Teach's hole on Home), teach-critique (the design review), teach-sketching (the teaching workspace), and the seven clay objects: lightbulb notes (Design Thinking), map (Info + Experience Design), phone (App Design), comic strip (Storytelling), camera (Digital Media), button (Interaction Design I + II), browser (Web Design). Still to come: teach-guides-cover (it shows stripes and its file name until it is in; put the file in public/proof/teach/, set its path in `TEACH.guides` and the `umf` column, run `node scripts/picsizes.js`). No captions: Scott has not written any for these.
- **Still in [brackets]:** Role [title], Timeline [years], the How I teach lines, What students made, the Digital guides line and link. The quote and credit (`TEACH.quote`) are Scott's own line until a student quote replaces it.
- **Kept, not used:** UofM Flint's older fields (story, list, the study's longer course lines, links) stay in content.js; the brief's fields win over them.
- Checks: `teach.js` (desktop light and dark, tablet, phone light and dark, 320px, reduced motion: the splash and its timing, the hub cards, Coming soon not clickable, every left-column part, the column order and picture shapes, two across, Prev / Next, keyboard on the cards and the accordion, Book a workshop, Escape back up with no splash, no sideways scroll).

## Blacks, icons and static (Dec 1)

Scott, Dec 1: "Remove the spot colors and use variations of the black. Make some placeholder icons where needed, and on the background of the 4th level a dark static instead of the neurons, so it blends better into the next level, which is more static."

- **Spot colors off.** The hub colors and the sticker color are now blacks (`palettes.js`). Light mode: Work the ink, Teach a deeper black, Build a slate, all with cream type. Dark mode: Work and Build lifted from the ground, Teach deeper than it, so each still shows. The spot colors are parked under `spot` in each palette; `SPOT_COLORS = true` brings them back. The "Open for work" dot is ink. Small swatch dots carry a thin ink ring, so a black swatch still shows on the dark ground. Go deeper cards are a light wash of their black.
- **Placeholder icons** (`icons.js`): a simple line icon on every hub card (magnifier for Civilla, building for Secretary of State, people for Cohere and SE|Design, brush for Wesson Art, bear for Robear, coins for Micro Money Management, flame for First Fire, sprout for Dirt Rich, shield for VaultMark, and ones for the waiting pages). A node's own `icon` still wins, so Scott's drawings replace them with one line each. [Scott: your drawn icons]
- **The static** (`Static.js`): the 4th dot on the depth bar (Intro, Question, Brain, then Work / Teach / Build) is the hub page. There, and on a level inside one (SE|Design), the neural fabric fades out and a still static of ink specks fades in; the fabric's loops pause while it is hidden. Drawn once as a small tile, so it costs nothing while it shows. Its numbers are `STATIC` (strength light .42, dark .3). Home and the front door keep the fabric.
- Checks: `blacks.js` (desktop and phone, light and dark: the fabric on Home, the static on hub pages, an icon on every card, no errors), plus hubs, home, question, proj, workscroll, words, tree.

## Scott's words (Nov 30)

`docs/site-content.md` is Scott's site content, and the words on every page come from it. Lines in [brackets] there are still to come and stay as placeholders on the site.

Where each part of it lives:
- Welcome: "What Up Doe" and the line under it (`TITLES.home`); the map title "It All Connects" (`TITLES.map`).
- Question #1: the line under each button (`TITLES.question.ways`).
- Home: each hole's card line (`HOME`, `line`).
- Work, Teach, Build: their blurbs (`blurb`). On a hub page the blurb shows under the title when the narrator bubble says something else (Work); Build's bubble says its blurb.
- Project pages: a page's `parts` { overview, challenge, did, outcome } are Scott's words for the accordion (Who it was for / Overview, What they needed / The challenge, What I did, What changed / Outcome / Highlights); `details` { client, role, timeline, location }; `wayIn` (First Fire, Dirt Rich) shows above the button; the Subtitle is the `lede`.
  - Secretary of State and Project Cohere: every field, including Client Civilla, Role Design Researcher + UX/UI, Timeline 3 mo, Location Detroit.
  - Civilla: the Description is the Overview and the Highlights the Outcome; role "Design Researcher + UxUi Designer". The old Overview words (`introParked`) and the "What I did" list the Highlights replace are parked.
  - Wesson Art: the Description, and the Highlights as the Outcome.
  - First Fire, Dirt Rich: who it was for, what they needed, what I did, what changed, the way in. Their longer stories still follow under What I did.
  - VaultMark: the Subtitle and the Description.
  - Robear Detroit, Micro Money Management, Miss G (waiting), Martez Hurd (waiting): their words, mostly [brackets] still.
- UofM Flint: "designed and taught seven courses"; the Digital guides line and link are [brackets].
- About: the Description (as the story and "About me"), Skills without the draft note, "Download resume".
- Work with me: the two doors (`STUDIO.doors` in studio.js). Picking a door names the note below it. The three earlier ways are parked.
- Gallery and Just the work: their intros.

Settled by the doc: the splash is the name only; Contact has two doors; Home's holes carry card lines instead of narrator lines.

Picture sizes: `src/brain/picsizes.js` holds every picture's width and height (made by `node scripts/picsizes.js`; run it again after adding pictures). The project pages use them to hold each picture's space before it loads. Without them, a jump into Just the work (a link to `/the-work/robear-detroit`) landed thousands of pixels off as pictures above loaded in.

Not changed: Micro Money Management's tags (the doc has "[ ]"; the old tags stay so the Gallery's filters keep working), the picture captions (the doc asks for "[Image: caption]" per picture; the current captions stay until Scott writes his), the trials.

## The new direction (Nov 30)

Scott's brief, in four parts. **Stop after each part, show Scott on phone and desktop, and wait for his OK before the next.** Anything missing goes in [brackets].

| Part | What | Status |
|---|---|---|
| 1 | Tree and front door: the new tree, the splash name only, the Welcome hold and the Question beat | Done (this commit), waiting on Scott's OK |
| 2 | The fabric background | Done (this commit): the study's "neural" drawing, ported exactly |
| 3 | Home: holes in the fabric | Done (this commit), with stand-in pictures until Scott's featured images arrive |
| 4 | Hubs, project pages, Just the work | Done: project pages, Just the work, and hub pages (with [Icon] placeholders until Scott's drawings arrive). Trials: Scott says keep them as they are for now |

### Narrative map

- **Splash:** "Scott Everett" only. [Scott: confirm dropping OMNI DESIGNER and the logo]
- **Welcome:** the character, the "What Up Doe" bubble, and the line "I'm Scott Everett, Omni Designer. I design, build, and teach in Detroit." Keep Open for work, Just the work, the bolt, the ear, light/dark, the depth bar, and the scroll hint.
- **Question:** scroll zooms in on the head, cropped off the bottom right corner. The speech bubble grows and asks "What are you looking for?" with WORK / BUILD / TEACH buttons. Picking one goes straight to that hub page. Scrolling on zooms back out.
- **Head opens:** the existing intro sequence, ending on Home.
- **Home:** the fabric background with image holes.
- **Hubs:** Work, Teach, Build pages of big blob cards.
- **Projects:** two-column case study pages.
- **Just the work:** every project in one continuous scroll.

### Site tree

- **Work**
  - Civilla (Design Researcher). Go deeper: Secretary of State, Project Cohere, MDHHS.
  - SE|Design (Community Partnerships): Miss G, Martez Hurd, Robear Detroit, Micro Money Management. More: KRW Branding.
  - Wesson Art (button to Wessonart.com).
- **Teach:** UofM Flint (seven courses, a line each; Digital guides button [link TBD]). Since Dec 1 a hub page with a splash; see "Teach (Dec 1)".
- **Build:** First Fire, Dirt Rich. Go deeper: VaultMark, Community Websites [Scott: what goes in it].
- **Connections** (small holes on Home): Garden (gallery), Podcasts (list with cover images), Can't Stop Thinking About (blog style), Gallery.
- **Menu:** Work (Just the work), About, Gallery, Contact.
- **Contact:** [Scott: two doors (a project / a creative who wants to link) or three (a project / an ongoing partner from $299 / teaching)].
- **Parked, not deleted:** iRule, the Miss G door in Build, the map stickers.

### Part 1, tree and front door (done)

- Apply the tree; new pages Garden, Podcasts, Community Websites; redirects.
- Splash: name only.
- The Welcome hold and the Question beat before the head opens. Every beat stays on scrub (scrolling back plays it in reverse). Skip and Replay keep working. Reduced motion skips straight to Home.
- The Question buttons are real buttons with keyboard focus; the depth bar shows a step for the Question.

What was built:
- **Tree:** KRW is "KRW Branding" under SE|Design › More. iRule is parked. Build has a new **Go deeper** level holding VaultMark and Community Websites (waiting); while only VaultMark is ready, Go deeper passes straight through to it and shows its picture. Build's Miss G door is parked.
- **New pages:** Garden (`/garden`) and Podcasts (`/podcasts`) are outside pages like About; both wait until written and pictured (their addresses land on Home meanwhile). Community Websites waits at `/build/go-deeper/community-websites`.
- **Redirects:** 72 old addresses in `moved.js`, 83 rules in `vercel.json` (with the Wix ones). VaultMark moved to `/build/go-deeper/vaultmark`.
- **Splash:** the name only. `TITLES.splash.sub` and the logo are kept in code, not shown.
- **Question:** `TITLES.question` in content.js (the line and the three buttons). In the intro timeline (Intro.js) the beat sits in front of the head opening: the scroll hint goes, the welcome bubble and the stickers fade as the camera pushes in on the head (`CAM` scale 1.9, cropped off the bottom right), the Question pops in, holds, and goes as the camera pulls back out. `#intro` is 500vh tall (was 360vh) to make room.
- **Depth bar:** a second dot, "Question", between Intro and the map. During the intro it lights while the Question is up; once the intro is done, pressing it replays the intro and scrolls to the Question.
- **Teach** has one thing inside, so TEACH goes straight to the UofM Flint page.
- **Map stickers** are parked (`MAP_STICKERS_PARKED` in content.js). The five clay things still float in the coffee.

### Part 2, the fabric background (done)

Scott's brief (second version, Nov 30), which replaced the first one below where they differ:
- Pattern: neural. Grainy strands between cells, darker hubs where they meet. Seed 7.
- Drawn in the ink color on the page background; follows light and dark, so it redraws on a theme change.
- Strength 65: the whole layer at 0.65 opacity.
- Focus: draw once, make one blurred copy (7px). The blurred copy goes 0 → 0.92 → 0 on a 12.4s loop.
- Pulse: the whole layer scales 1 → 1.021 → 1 on an 8.8s loop.
- Nothing redraws while it plays; only on a resize of more than 80px wide or a theme change. Reduced motion: the sharp pattern, still.
- Behind the front door, the map and the hub levels, fixed. Keep it under the map's faint constellation lines, or replace them: show Scott both and ask.
- Phones: draw at half size and scale up.

What was built:
- `src/brain/fabricDraw.js` is the study's "neural" drawing, ported as is. The one change: the study keeps the cells in an object keyed "i,j"; here they are in an array. Checked byte for byte against the study's own code at four sizes: identical output, about 3× faster.
- `src/brain/fabric.worker.js` runs the drawing off the page's main thread (a browser Web Worker, no new dependency). Before: a 0.4s stall on a phone, 0.7s on a laptop, 1.3s on a big screen. After: no long tasks from it at all.
- `src/brain/Fabric.js` holds `FABRIC` (every number) and puts it on the stage, as in the study: the layer 8% bigger than the screen at up to 1.5 device pixels, worked out at half size and scaled up smoothly (on a phone also capped at 180,000 worked-out pixels), a blurred copy baked with a 7px blur, and a soft vignette toward the edges.
- Motion, as in the study: the blurred copy fades in over the sharp one 0 → 0.92 (holding from 45% to 55% of the loop) → 0 over 12.4s; the layer scales 1 → 1.021 → 1 over 8.8s. CSS opacity and transform only, so nothing redraws while it plays. It fades in once drawn.
- Redraws on a theme change (new ink) or a resize of more than 80px wide. Reduced motion: the sharp copy, still.
- The map no longer paints its own ground, so the fabric shows through. The character is hidden once the intro is done.
- Type that sits on the fabric (names and tags under the blobs, the breadcrumbs, the map title, "Pick one", the legend) has a thin halo in the ground color, so strands never run through it.
- Checks (`fabric.js`, `fabtime.js`): desktop, tablet, phone, 320px; light and dark; the theme flip redraws in the new ink; a 40px resize does not redraw, 180px does; reduced motion is still and sharp; the map's frame time with the fabric 18.8ms against 24ms without (no drop).
- Scott's calls (Nov 30): the map's constellation lines are dropped (`FABRIC.constellations = false`; the code stays, parked), and light mode is at Strength 45, dark stays at 65 (`FABRIC.strength`).

First version of the brief:

- Port the "neural" pattern from the reference file. Scott's settings: Focus 6, Pulse 3, Speed 7, Strength 65. That is: 7px blur; the blurred copy fades 0→0.92→0 on a 12.4s loop; the layer scales 1→1.021→1 on an 8.8s loop.
- Build it as a stencil (mask) over a solid color layer. Color: [Ink / Aqua / Salmon / Heat / Rust / Shift / follows the hub: Work aqua, Build salmon, Teach heat, Home ink]. Fade between colors over ~1.4s.
- Fixed behind Home and the hubs. Draws once; redraws only on a real resize (more than 80px) or a theme change. Reduced motion: still.
- If Strength 65 is heavy on cream, show a lighter light-mode version.

### Part 3, Home: holes in the fabric (done)

Scott OK'd Part 1 on Nov 30 and asked for Part 3.

What was built (`src/brain/Home.js`, "Home" in brain.css, `HOME` in content.js):
- The top of the brain is now Home: the map's own top-level blobs step aside and the holes show instead. Home sits inside the map layer, so the intro brings it in with the map, and the holes open as the brain arrives. The levels inside Work, Teach and Build are still the map, until the hub pages (Part 4) are built.
- Big holes: Work, Teach, Build, joined by hand-drawn lines, each with its name and narrator line (the gravity point's `says`). Work's is written; Teach's and Build's show [Narrator line: …] until written.
- Small holes: Can't Stop Thinking About and Gallery, linked by faint dotted lines. Garden and Podcasts have holes in `HOME` but stay hidden until their pages are ready (the show rule).
- Each hole is a window: the picture sits larger than the hole (1.8×), with a shadow falling inward from the edge, and a strip of the fabric itself over the rim (lined up with the fabric behind).
- Scroll: the picture drifts slower than the page. Mouse (computers only): the picture shifts against the cursor and the hole stretches toward it.
- Press: the hole moves to the middle and grows past the screen's edges, everything else fades, then its page opens (Work and Build their levels, Teach its one page, Can't Stop Thinking About its page, Gallery the gallery).
- Phones (narrow or short screens): one column, scrolls, parallax on scroll, no mouse effect; the hand-drawn lines go around the left margin so they never cross a name.
- Wide screens: the holes start from a loose triangle and nudge apart until no hole or label overlaps another or the controls.
- Reduced motion: no drift, no stretch, no grow; a press opens at once.
- Keyboard: each hole is a button (name and what it does), with a focus ring around the hole.
- Frame rate: with the cursor moving over the holes, 24ms a frame against 23ms without Home. (A fabric pattern or mask on the rims cost 60 to 70ms; a plain ring clip is what made it cheap.)
- Frame rate, the fabric on Home (measured in a browser with no graphics chip, so pessimistic): Home itself adds under 1ms a frame. The fabric's Pulse (the layer scaling 1 → 1.021) costs about 5 to 7ms a frame there: 24ms with it, 16.7ms (full speed) without, the Focus fade costing almost nothing. On the old map this was hidden because its blobs made the baseline as slow. Phones and computers scale a layer on their graphics chip, so it should not show there, but it has not been checked on a real device. [Scott: check Home on your phone; if it stutters, the Pulse is the first thing to calm (FABRIC.pulse)]
- Pictures are stand-ins from the site: Work the AADL Bicentennial illustration (Wesson Art), Build First Fire's camp at night, Can't Stop Thinking About the coffee from the head, Gallery its first picture, Teach a [bracketed] placeholder. [Scott: send your featured images; each is one line in `HOME`.]
- Checks: `home.js` (desktop light and dark, tablet, phone light and dark, 320px, reduced motion), `homefps.js` (frame rate).

Scott's brief:


- Blob-shaped holes cut into the fabric, with an inner shadow and the fabric over the rim.
- Each hole shows a featured image larger than the hole.
- Parallax: the image drifts slower than the page on scroll. Mouse: the image shifts against the cursor, and the hole stretches toward the cursor (goo).
- Big holes Work, Teach, Build, joined by hand-drawn lines. Small holes Garden, Podcasts, Can't Stop Thinking About, Gallery, linked by faint lines.
- Click: the hole grows to fill the screen and opens the page.
- Keep the narrator line per hub.
- Phones: holes stack and still parallax on scroll; no mouse effect.

### Part 4, hubs, project pages, Just the work

**Project pages (done).** Built from Scott's odama.io/work/karwa screenshots (Nov 30). Every page under a gravity point uses it (About, Can't Stop Thinking About, Garden, Podcasts and the resume keep their own layouts):
- Computer: two columns, the words about 40% on the left, pinned while the pictures scroll, letting go at the end, and scrolling on their own when taller than the screen. Pictures about 60% on the right, large, rounded, small gaps, fading and rising in as they arrive; each opens the viewer.
- Left column: "‹ Work" (the gravity point), the title with an arrow to the live site (hidden when there is none), Client / Role / Timeline / Location with the first tag as a pill, the accordion, the button, any other links, "Go deeper" (Civilla's pages), then Prev Project / Next Project.
- Accordion: one open at a time, Overview open on arrival, smooth open and close, the chevron flips, `aria-expanded`, closed sections cannot be tabbed into. Overview = the study's intro, else the story, else the lede, then the other cards and facts. The challenge = the brief's question. What I did = the approach, the points, then the study's sections (words only). Outcome = the impact.
- Details come from the brief's cards and the study's facts with those labels ("Year" counts as Timeline), or a page's own `details: { client, role, timeline, location }`. Missing ones show in [brackets].
- The button: "Need something like this? Let's talk." opens Work with me. Wesson Art's is "Visit Wessonart.com".
- Prev / Next Project: the gravity point's order (each page, then the pages under it). Opened from Just the work, they follow that list. The arrow keys and a swipe still turn the page.
- Phone: stacked. The words, the pictures full width, then Prev / Next.
- Captions show wherever a picture has its own (Civilla and Wesson Art all do).
- Checks (`proj.js`, `justwork.js`): desktop, tablet, phone, 320px; light and dark; reduced motion; keyboard on the accordion; pinning; Prev / Next; the viewer; the back link.
- The old stacked case study layout stays in NodePage.js (unused by hub pages now).

**Hub pages (done, icons to come).** Inside Work, Teach and Build (and a level inside one, like SE|Design), a page of big blob cards (`HubPage.js`, "a hub page" in brain.css) instead of the map:
- One big blob card per thing inside, in the gravity point's color, with a drawn edge and a hard shadow: the icon, the tag (Design Researcher, Community Partnerships), the title, and a quick description (a page's lede, or a level's narrator line or blurb). A page card opens its project page; a level card opens that level's hub page.
- Smaller cards below under "Go deeper": the pages in a `more` level (Build's Go deeper: VaultMark) and the pages under a page (Civilla's: Secretary of State, Project Cohere).
- Work: Civilla, SE|Design, Wesson Art; Go deeper: Secretary of State, Project Cohere. SE|Design: Robear Detroit, Micro Money Management. Build: First Fire, Dirt Rich; Go deeper: VaultMark. Teach (Dec 1): UofM Flint; small: Digital guides (Coming soon).
- The bar of crumbs and the narrator line stay at the top; the cards scroll below it (a soft fade at the top edge), never under it.
- Icons: a node's `icon` (a path in public/). Until Scott's drawings arrive each shows [Icon: name] in a dashed circle.
- `HUB_PAGES = false` in content.js brings the map's levels back; they are parked behind the hub pages, not deleted. A Work trial switched on (A1, A2, A3) still shows instead of the hub page.
- Phones: one column; tablets and computers: as many across as fit.
- Checks (`hubs.js`): desktop light and dark, tablet, phone, 320px, reduced motion, keyboard, Escape back up, from Home's Work hole, with trial A1 on.

**Just the work (done).** Every project in one continuous scroll (`WorkScroll.js`), each laid out by the same `ProjectView.js` as its project page. On a computer each project's words stay pinned beside its pictures and let go at its last one; the next title rises in as the break. A numbered list at the top jumps to each project. The address bar follows the scroll, `/the-work/<project>`, replacing rather than adding history; opening that address lands on the project in the scroll; an unknown one lands on `/the-work`. Which projects: `INDEX.hubs` (work, build, teach), in the map's order (`WORK_SCROLL`). The old five tiles (`IndexPage.js`, `INDEX.picks`) are parked. Checks: `workscroll.js` (desktop, tablet, phone, 320px, light and dark, reduced motion).

**Trials (A1, A2, A3):** Scott, Nov 30: no parts kept yet; leave the switches as they are. Since the hub pages, a trial is on only when the address asks for one (`?try=a2`); a trial remembered from an earlier visit was hiding Scott's hub page, so remembering is off (`REMEMBER` in tries.js) and old saved choices are cleared.

**Waiting from Scott for project pages:** Client, Timeline and Location for most projects (they show as [Client], [Timeline], [Location]); Wesson Art's Role. Scott will fill these in himself.


- **Hub pages:** one big blob card per item (Scott's drawn icon, the title, a quick description); go-deeper items sit smaller below.
- **Project pages** (match odama), desktop two columns:
  - Left ~40%: info, pinned while the images scroll; lets go after the last image; scrolls on its own if taller than the screen.
  - Right ~60%: images stacked, large, rounded corners, small gaps.
- **Left column, top to bottom:**
  1. Back link "< Work" (the hub it came from).
  2. Title, large, with an arrow icon that opens the live link (hidden if there is no link).
  3. Details grid, label above value: Client / Role / Timeline / Location, plus a tag pill.
  4. Accordion, one open at a time, the first open on arrival: Overview, The challenge, What I did, Outcome (mapped from the five-part fields). Smooth open and close, chevron flips, aria-expanded.
  5. One button "Need something like this? Let's talk." to Contact (Wesson Art: "Visit Wessonart.com").
  6. Prev Project / Next Project, underlined, in the hub's order.
- **Images:** Civilla and Wesson Art get captions; the rest are optional. Images fade and rise into view; tapping one opens the viewer.
- **Mobile:** stacked: info first, images full width, then Prev / Next.
- **Just the work:** the same layout, every project in one continuous scroll; the next title arrives as the break; each project keeps its own address.
- **Trials:** keep the parts that fit, remove switches and the rest. Ask Scott before removing.

### Checks, every part

Phone, tablet, desktop; light and dark; reduced motion; keyboard; the frame rate holds with the fabric; redirects; build; commit; push; update this file.

## The map

(Nov 28. Where it differs from the new direction above, the new direction wins.)

Scott's site map (Nov 28, 2026), the source of truth for the tree in `src/brain/content.js`. Copied here because
code sessions cannot open Google Docs.

```
Work
  Civilla (role: Design Researcher)
    go deeper: Secretary of State, Project Cohere, MDHHS
  SE|Design (subtitle: Community Partnerships)  <- new group inside Work
    Miss G, Martez Hurd, Robear Detroit, Micro Money Management
    More: KRW, iRule
  Wesson Art (CTA to Wessonart.com)
Teach
  UofM Flint (seven courses, a line each; CTA: Digital guides [link TBD])
Build
  First Fire, Dirt Rich, VaultMark, Miss G
  (no More door in Build)
Can't Stop Thinking About (one page, unchanged)
Menu: Work (Just the work), About, Gallery, Contact

Parked (keep in the file, off the site):
  This Site (remove it from Build's featured and from Just the work)
  What I Do and Case Studies levels
  Resume, Interactive Resume, Background levels
  Curriculum level and the seven course pages
  Sketchbook, KRW Site, Notes
  Unemployment Insurance Agency and Probation pages
```

**The show rule.** A page shows once it has at least one picture and no [brackets] in its lede or story. Scott's
call (Nov 28): the rule holds for the new pages (Miss G, Martez Hurd, MDHHS, marked `waits: true`) and for every
page under a More; pages that were already live (Robear Detroit, Micro Money Management, Secretary of State,
Project Cohere, UofM Flint) show as they are until their lines are written. A level with nothing ready (SE|Design's
More today) does not show.

**What shows today** (Nov 28):

| Hub | Showing | Waiting (in the file, off the site) |
|---|---|---|
| Work › Civilla | Civilla; go deeper: Secretary of State, Project Cohere | MDHHS (lede, story) |
| Work › SE\|Design | Robear Detroit, Micro Money Management | Miss G (lede, story), Martez Hurd (lede, story); More: KRW (lede, story), iRule (a picture) |
| Work | Wesson Art | |
| Teach | UofM Flint (Digital guides button shows as not ready until its link is in) | |
| Build | First Fire (featured), Dirt Rich, VaultMark | Miss G (the same page as SE\|Design's) |

**Miss G in two places.** One page can only have one address, so Miss G's home is SE|Design
(`/work/se-design/miss-g`), and Build carries a second door to the same page (`alias: 'missg'`, at `/build/miss-g`).
The door waits and shows with the page. Opened from Build, the page's breadcrumb reads Build › Miss G, and its
Next/Previous step through Build's pages. If that ever feels confusing, drop one of the two.

## The site now

**Splash** (first visit per session): "Scott Everett" only (the title and the logo are off until Scott confirms). `?splash=1` shows it again.

**Front door:**
- The character with the "What up doe." speech bubble.
- The bolt sticker opens Can't Stop Thinking About; the Spotify sound doodles open the playlist.
- The bottom row: "Open for work" (Work with me), "Just the work", and light/dark.

**Menu:** Work (Just the work), About, Gallery, Contact (Work with me), Skip intro / Replay intro. Notes is parked (`NOTES_PARKED` in routes.js); its posts stay in `notes.js`.

**Intro:** the Welcome holds; the camera pushes in on the head and the Question asks "What are you looking for?" (WORK / BUILD / TEACH go straight to that hub); the camera pulls back; then the forehead line, the top of the head lifts, coffee fills the head with five clay things bobbing in it (not buttons), the brain rises out and grows into the map.

**The map:**

| Gravity point | Blobs |
|---|---|
| Work | Civilla (featured; Secretary of State, Project Cohere under it), SE\|Design (Robear Detroit, Micro Money Management; its More is hidden, nothing ready), Wesson Art. |
| Teach | A hub page (Dec 1): UofM Flint, and the Digital guides card (Coming soon). |
| Build | First Fire (featured), Dirt Rich, Go deeper (VaultMark; Community Websites waits). Build's Miss G door is parked. |

- **Pictures:** every project is a picture blob. More is the small blob.
- **Depth:** the map is never more than two levels below a gravity point.
- **Stickers:** parked (Nov 30). They were five clay stickers on the top level opening Can't Stop Thinking About at its sections; `MAP_STICKERS_PARKED = false` in content.js brings them back.

**Pages:**

- **Civilla** (`/work/civilla`) is one case study. Secretary of State, Project Cohere and MDHHS (waiting) live under it at `/work/civilla/…` and show as cards. UIA and Probation are folded in as sections.
- **About** (`/about`): Where it started, CCS, SACI, Skills, My stack, the resume download, and Scott's photo.
- **Can't Stop Thinking About** (`/orbit`): one section per curiosity.
- **Just the work** (`/the-work`): every project in one continuous scroll, Work, Build, then Teach in the map's order (10 projects). Each has its own address while on screen, `/the-work/<project>`.
- **Folded sections** (`fold: true`) show only written lines; bracketed lines wait in content.js.

## Where things live

| What | File |
|---|---|
| The tree, every page's words, parking, More, FOLDED, gallery extras, Just the work, map stickers | `src/brain/content.js` |
| Old addresses and where they go now | `src/brain/moved.js` (app) and `vercel.json` (live site) |
| Addresses and how they parse | `src/brain/routes.js` |
| Character, coffee and floating things' layout | `src/brain/character.js` |
| Scroll intro | `src/brain/Intro.js` |
| Map engine (blobs, layout, stickers) | `src/brain/BrainMap.js` |
| Pages (case study layout, folded sections, sub-page cards) | `src/brain/NodePage.js` |
| App shell: routes, menu, sheets, bottom bar | `src/brain/BrainExperience.js`, `src/brain/Menu.js` |
| Splash | `src/brain/Splash.js` |
| Styles | `src/brain/brain.css` |
| Status, booking, socials | `src/brain/studio.js` |
| Art | `src/brain/art/` (character, brain frames, coffee and stickers) |
| Project pictures (WebP, each with a `.thumb.webp`) | `public/proof/` |
| How to edit everything | `README.md`, "How to edit the brain" |

## Waiting on Scott

Each of these makes a page appear, or makes a waiting section show, without any code:

**Waiting pages** (each appears once it has a picture and its lede and story are written):
- **MDHHS** (Civilla): a lede and story.
- **Miss G** (SE|Design): a lede and story.
- **Martez Hurd** (SE|Design): a lede and story.
- **KRW Branding** (SE|Design › More): a lede and story.
- **Community Websites** (Build › Go deeper): what goes in it.
- **Garden** (`/garden`): a lede, the story, and garden photos.
- **Podcasts** (`/podcasts`): a lede and cover art for each show.
- iRule is parked (not waiting).
- **UofM Flint:** the Digital guides link.


**Copy on pages that show:**
- **Robear Detroit:** its question, approach and impact, and the story's bracketed parts.
- **Micro Money Management:** its question, approach and impact, the year, the lede and the story.
- **Secretary of State and Project Cohere:** the lede and story.

**Folded sections waiting to be written:**
- **Civilla:** MDHHS, UIA and Probation text (MDHHS and UIA show their pictures meanwhile).
- **About:** "About me", the SACI story, and the Skills intro.
- **Can't Stop Thinking About:** Science, Books, Technology, and the Podcasts lede.

**Missing pictures:** Dirt Rich seed scanner and pixel-art icons, the VaultMark diagrams.

**Links:** Discord, the Dirt Rich app URL.

**Decisions (new direction):**
- Home: the featured image for each hole (stand-ins now).
- Hub pages: Scott's drawn icons (one per card: Civilla, SE|Design, Wesson Art, Secretary of State, Project Cohere, Robear Detroit, Micro Money Management, First Fire, Dirt Rich, VaultMark).
- The fabric color (Part 2).
- Re-attach the odama.io/work/karwa screenshots, and the drawn icons and featured images (they did not arrive).

**Decisions:** check two picture captions that were guesses, "A branch office waiting room" and "Carved marble, Italy".

**Launch:**
- Turn off Vercel Deployment Protection.
- Give the go-ahead to merge `brain` into `main`.
- Then flip the redirects in `vercel.json` to `permanent: true`.

## Testing

- **Setup:** Playwright against `npx serve -s build -l 4173`, at desktop (1280×800), iPhone 13 and 320×568.
- **Scripts:** the test scripts live only in the session scratchpad. A new session would need to rewrite them.
- **What the step 6 run covered:**
  - intro and Replay routes
  - no overlaps on any map level
  - the menu
  - Just the work tiles and Next
  - every picture loading
  - the tree and its addresses
  - the fewer-doors changes
  - the More rule
  - sticker overlaps
  - all 56 old addresses
  - the splash

## Environment notes

- **Cloud environment:** "Scott Everett sites". Its allowed hosts include `scotteverett.design`, four reference sites, and Higgsfield's upload host (`upload.higgsfield.ai`) and image host (`d8j0ntlcm91z4.cloudfront.net`).
- **Higgsfield:** 1 credit left on the free plan. Its GPT Image model needs a paid plan; Nano Banana works.
- **Commit messages end with:** a `Co-Authored-By` line and a `Claude-Session` link.
- **Content source of truth:** Scott's Google Doc *Inside Scott's Brain: Site Content*.
- **Images:** the Drive folder `1Ad1MjCEgQug_OYVyUIoH49aLzNy--V7u`.
