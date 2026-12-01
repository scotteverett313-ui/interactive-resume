# Scott Everett - Interactive Resume

A bold, animated React-based interactive resume showcasing my work as a Sr. UX/UI Designer & Educator.

On the `brain` branch the home page is **Inside Scott's Brain**: scroll opens an
illustrated bust, the brain lifts out and zooms, and the map inside holds
everything I learn, teach, and am improving. The classic resume still lives at
`/resume`.

## Features

- **Bold Yellow/Black Branding** - Matches your personal brand identity
- **Scroll Animations** - Smooth, engaging animations as users scroll
- **Interactive Timeline** - Visual career history with hover effects
- **Filterable Project Gallery** - Filter projects by category
- **Skills Display** - Organized skill categories with hover interactions
- **Contact Form** - Ready for backend integration
- **Fully Responsive** - Works on all devices

## Getting Started

### Prerequisites

You'll need Node.js installed on your computer. Download it from:
https://nodejs.org/ (LTS version recommended)

### Installation

1. Open Terminal and navigate to this folder:
   ```bash
   cd "/Users/scotteverett/Library/CloudStorage/GoogleDrive-scotteverett313@gmail.com/My Drive/SE Design | House/Claude Code/interactive-resume"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Open your browser to `http://localhost:3000`

## Customization

### Adding Your Photo

Replace the placeholder in `src/components/Hero.js` and `src/components/About.js` with your actual image:

```jsx
<img src="/path/to/your-photo.jpg" alt="Scott Everett" className="hero-img" />
```

### Updating Social Links

Edit the `socialLinks` array in `src/components/Footer.js` with your actual URLs.

### Contact Form Integration

The contact form currently logs to console. To make it functional:
1. Use a service like Formspree, EmailJS, or Netlify Forms
2. Or connect to your own backend API

## How to edit the brain

Everything the brain says lives in one file: `src/brain/content.js`. You do
not need to touch any component to change the content.

### The shape of a node

```js
{ id:'sketch', label:'Sketchbook', page:{
    lede:'Let loose.',
    story:'Random thoughts and drawings, shapes and wireframes.',
    list:['One thing', 'Another thing'],
    proof:'[Photos of sketchbook spreads]',
    tags:['Illustration','Process'],
    links:[{ to:'samples', why:'Where the pieces start.' }] } }
```

- `id` must be unique across the file. It is what links point at.
- A node with `kids: [ ... ]` goes deeper (a black blob). A node without
  `kids` is a leaf and opens a page (a white blob).
- A node with `kids` can have a `blurb`: one sentence shown under the
  breadcrumbs inside that level. A blurb still in `[brackets]` is not shown.
- Every field inside `page` is optional. Anything missing shows a placeholder.
- Text in `[square brackets]` is a placeholder and renders dashed-underlined.
  Brackets can sit inside a sentence; only that part is marked.
- `tags` are the disciplines and skills a page shows, drawn as small chips
  under its one-liner.
- A leaf written as `{ id, label, go:'studio' }` has no page: pressing it
  opens the Work with me page. `go:'gallery'` opens the Gallery.
- `links` become the **Connects to** buttons on the page. They can jump
  anywhere in the brain, up or down any branch. Links are one-way; add the
  reverse on the other node if you want it both ways.
- A page can hold pages of its own in `subs: [ ... ]`. Civilla does:
  Secretary of State and Project Cohere live under it, at
  `/work/civilla/secretary-of-state` and `/work/civilla/project-cohere`, and
  show on the Civilla page as a card each ("Inside Civilla"). On the map,
  Civilla is still a page blob.
- A case study's `study.sections` can be marked `fold: true`. Those are words
  folded in from pages that were parked (MDHHS on the Civilla page, the
  courses on the Teach page, the old Background pages on About). A folded
  section shows only what is written: any line or list item still in
  `[brackets]` waits in `content.js`, and a section with nothing written and
  no pictures does not show at all.
- A link to a page that was folded into another (`FOLDED` in `content.js`,
  for example `c2` → the Teach page) lands on the page it was folded into.

### The shape of the site

Scott's site map is the source of truth; it is written out in `docs/status.md`
under "The map".

- **Work:** Civilla (role: Design Researcher; go deeper: Secretary of State,
  Project Cohere, MDHHS), SE|Design (Community Partnerships: Miss G, Martez
  Hurd, Robear Detroit, Micro Money Management, and More: KRW, iRule), and
  Wesson Art.
- **Teach:** one page, UofM Flint, with the seven courses a line each and a
  Digital guides button. Since Dec 1 Teach is a hub page (UofM Flint, and the Digital
  guides card), with a splash; the page's words, courses and right column are `TEACH` in `content.js`.
- **Build:** First Fire, Dirt Rich, VaultMark, and Miss G (no More).
- **About** (`/about`, `ABOUT` in `content.js`) and **Can't Stop Thinking
  About** (`/orbit`, `CURIO_ROOT`) are single pages outside the three
  gravity points.
- Everything else is parked, kept whole in `content.js`.

### Addresses

Every place in the brain has its own link, so anything can be shared, bookmarked,
or found by a search engine. Arriving on any link but the front door skips the
intro and lands straight on that place. The Back and Forward buttons work.

| Address | What it shows |
|---|---|
| `/` | The opening screen, then the map |
| `/work`, `/build/more` | A level of the map (never more than two below a gravity point) |
| `/work/robear-detroit`, `/build/first-fire` | A page |
| `/work/civilla/secretary-of-state` | A page that lives under a page |
| `/teach/uofm-flint` | The Teach page (`/teach` opens it) |
| `/about` | About, with the resume download |
| `/orbit` | Can't Stop Thinking About |
| `/work-with-me` | Work with me (Contact in the menu) |
| `/gallery` | Every picture on the site |
| `/the-work` | Just the work: six projects as tiles |
| `/notes`, `/notes/<slug>` | The list of notes, and one note |
| `/resume` | The classic resume |

A node's part of the address comes from its label ("Robear Detroit" becomes
`robear-detroit`).
Renaming a node changes its address. To pin it, give the node a `slug` in
`content.js`. The rules are in `src/brain/routes.js`.

### Work with me

One short page at `/work-with-me`: a headline, three ways to work with me, a
button to book a call, and a message form. Its words, the booking link, and the
social links are in `src/brain/studio.js`. Each of the three ways names a node
in `content.js` with `see`, and links to that place in the brain. The layout is
`src/brain/StudioPage.js`. The form sends through EmailJS using the settings in
`src/emailConfig.js`, the same ones the resume's form uses.

A node's page can link to it with `action: { label: '...', go: 'studio' }`.
A page button can also leave the site: `action: { label: '...', url:
'https://...' }` opens that address in a new tab.

### The menu and the bar along the bottom

The Menu button sits in the top-right corner of the opening screen and the
map. It opens a small card with Work (Just the work), About, Gallery and
Contact (Work with me), then Skip intro (while the intro is on screen) or Replay intro (after
it). On the opening screen the card opens in place of the "What up doe."
speech bubble, tail and all, so the character says the menu; the bubble comes
back when it closes, and starting to scroll closes it. On the map it drops
down under the button. Escape, a press outside, or any choice closes it. The
menu is `src/brain/Menu.js`.

Along the bottom of the opening screen and the map: the status button on the
left ("Open for work", which opens Work with me), "Just the work" on the right
(it opens Just the work), and the round light and dark button in the corner.
Notes stays out of the menu until `notes.js` holds three posts. A page open over the map
covers the bar and the menu; the light and dark button stays.

The depth dots down the right edge show on the opening screen and the map
only. Pages and full-screen pages have their own way back, so the dots step
aside there.

### The gallery

Gallery, in the menu, shows every picture on the site in one
wall, at `/gallery`. There is nothing to maintain: the wall is gathered from
`content.js` (each page's `image` and `more`), so adding a picture to a page
puts it on the wall. Filters narrow it by gravity point and by tag. Pressing a
picture opens the viewer, where a button in the top left leads to the page
that picture is from. Its title and one line are `GALLERY` in `content.js`;
the gathering is `src/brain/gallery.js` and the page is
`src/brain/GalleryPage.js`.

Pictures that belong to no page (the logos, the Daily UI shots) are
`GALLERY.extras` in `content.js`: `{ src: '/proof/name.webp', tag: 'Branding',
caption: '...' }`. They show under Work. Pictures on parked pages, and on pages
held back in More, stay off the wall.

### Project pages

Every page that lives under Work, Teach or Build is a project page: on a
computer, the words on the left (pinned while the pictures scroll on the
right), and on a phone everything stacked. The left column is the way back,
the title with an arrow to the live site, the details (Client, Role,
Timeline, Location, and the first tag as a pill), an accordion (Overview,
The challenge, What I did, Outcome), one button, and Prev / Next Project.
See the note at the top of `src/brain/NodePage.js` for exactly which field
feeds which part. To fill in the details, give a page
`details: { client, role, timeline, location }`, or a card or fact with
that label.

### Case studies

A page with a `brief` or a `study` in `content.js` carries the words the
project page uses. (Before Nov 30 these pages were laid out as a stack of
rounded cards and pictures; that layout is still in NodePage.js.)

- **`brief`** is the short part: two or three fact cards (`cards`, such as
  Client, Services, Year), then `question`, `approach` and `impact`, each on
  its own card, then a few short `points`. The page's pictures sit between
  the cards. Every field is optional; a card with nothing written is left out,
  and text still in `[brackets]` shows as a placeholder.
- After the cards come the page's buttons, each a full-width card.
- **"The full story"** follows: the page's `study` if it has one (opening
  paragraphs, quick facts, titled sections with pictures and bullets),
  otherwise its `story` and `list`.
- The page ends with "Connects to" and a tall **Next** card that leads to the
  next page. Arrow keys and a sideways swipe turn the page too.

First Fire is the fullest example: find `id:'ff'` in `content.js`. The
comment "THE CASE STUDY LAYOUT" at the top of that file lists every field.
A picture that has not arrived yet is written as
`{ image: '[Image: what goes here]' }` and shows as a striped slot. Each
picture has a `caption` (shown in the viewer) and an `alt` (what a screen
reader reads). Screenshots of pixel art and flat diagrams are saved without
lossy compression so they stay crisp.

### Featured pages, and Next and Previous

A gravity point's `featured` list in `content.js` names the projects that get
the biggest picture blobs there, with the tag "featured":

```js
featured:[{ pages:['civilla'] }, { pages:['robear'] }]
```

Work features Civilla, Build features First Fire, and Teach (one page) has
none. Pressing a featured blob opens its page,
and Next and Previous on that page step through the featured list. (An entry
can also preview a page that sits deeper, as its own extra blob, with `as` for
its name and `image` for its picture; none do right now.)

Every page with neighbors has Previous and Next: opened any other way, they
step through the other pages on the same level (Civilla's two sub-pages step
through each other). The left and right arrow keys and a sideways swipe do
the same, and the list wraps around at the ends.

### Just the work

"Just the work", bottom right, and Work in the menu skip the brain and open
every project in one continuous scroll at `/the-work`: each one laid out as its
project page, one after another. On a computer each project's words stay
pinned beside its pictures and let go at its last picture, and the next
project's title rises in as the break. On a phone it all stacks. A short
numbered list of the projects at the top jumps to each one.

Each project keeps its own address while it is on screen,
`/the-work/<project>` (for example `/the-work/robear-detroit`): the address bar
follows the scroll without adding to the Back history, and opening that
address lands on that project in the scroll.

Which projects, and in what order: every page in `INDEX.hubs` in
`content.js` (Work, Build, Teach), in the map's order (`WORK_SCROLL`). The
page is `src/brain/WorkScroll.js`; each project is `src/brain/ProjectView.js`,
the same one the project pages use. The five tiles it showed before Nov 30
(`IndexPage.js`, `INDEX.picks`) are parked.

### Single-item levels

A level with only one thing inside is passed straight through, so nobody
presses twice to reach one page. Pressing Teach opens the Teach page. Back,
Escape, and the breadcrumbs skip those levels on the way up too. Nothing marks
a level as pass-through: it is any level with exactly one item, so adding a
second item makes it a normal level again.

### Notes

The blog, parked for now: `NOTES_PARKED` in `src/brain/routes.js` is `true`,
so `/notes` lands on the front door and the menu leaves it out. Every post is
still in `src/brain/notes.js`; set `NOTES_PARKED` to `false` to bring it back.
Each note is one entry there, newest first; to post, add an entry at the top
(the comment in that file lists the fields). A note's `links` become
"Connects to" buttons that jump into the brain.

### The three gravity points

- **Work** is the body of work: Civilla, SE|Design, and Wesson Art.
- **Teach** is teaching: one page, UofM Flint, with the seven courses.
- **Build** is what I am making now: First Fire, Dirt Rich, VaultMark, Miss G.

The map goes at most three levels below a gravity point (Work › SE|Design ›
More). The depth dots on the right count the
levels for themselves, a crowded level shrinks its blobs on a small screen
until nothing overlaps, and on a phone the breadcrumbs show only the last two
levels after a "…".

### The resume

The About page (`/about`) has a "Download my resume (PDF)" button. The file is
`public/cv/scott-everett-resume.pdf`; replace it under the same name to update
it. (The old on-screen resume page is parked, with its picture of the page,
`public/cv/page-1.webp`.)

### Pictures on pages

After adding or changing pictures in `public/proof`, run `node scripts/picsizes.js`. It writes every picture's
width and height to `src/brain/picsizes.js`, so pages hold each picture's space before it loads and do not jump.

Put a picture in `public/proof/` and point a page at it with
`image: '/proof/name.webp'`. Extra pictures for the "More" strip go in
`more: [...]`. Pictures can sit in a folder per page (`/proof/krw/1.webp`).
The large picture is cropped to fill its panel; `focus: 'top'` (or `bottom`,
`left`, `right`) says which part to keep when the middle is the wrong part.
`fit: 'whole'` shows the entire picture in the panel instead of a crop.
Each picture has a small copy beside it, `name.thumb.webp` (about 520px),
used for the "More" strip, the Gallery wall and the featured blobs so those
load fast; the full picture is used in the large panel and the viewer. If a
small copy is missing, the full picture is used in its place.
Pages without a picture keep the striped placeholder. To give a
"More" picture its own caption, write it as
`{ src: '/proof/name.webp', caption: '...' }` instead of just the path.

Pressing any picture opens it in the viewer: the whole picture, uncropped,
full screen on a dark ground with its caption. Arrows, the arrow keys, and
swipes step through the page's pictures (`image` first, then `more`). Pinch,
double-tap, click, the mouse wheel, the Zoom button, or the + and - keys get
closer, and dragging moves around. Escape, Close, or a press outside the
picture closes it. The viewer is `src/brain/PictureViewer.js`. How sharp a
picture stays when zoomed depends on the file, so save pictures with detail
worth inspecting at about 2400px on the long side.

### Old addresses

`vercel.json` sends the old Wix addresses to their new homes, so existing links
keep working once the domain points here: `/partnershiplevels`, `/contact`, and
`/stopguessing` go to `/work-with-me`, `/blog` to `/notes`,
and `/post/<slug>` to `/notes/<slug>`. The old `/work` address needs no
redirect, since Work is now a level of the map. Links shared while the hubs
were called Learn and Improve go to `/work` and `/build`. They are temporary
redirects for now; change `"permanent": false` to `true` once the move is final.

`/about` used to redirect to `/`; it is the About page now, so that redirect is
gone.

The focus pass (Nov 2026) moved, folded or parked 56 addresses. Each one is in
`src/brain/moved.js` and, as the same list of redirects, in `vercel.json`:

- a page that moved goes to its new address
  (`/build/games/first-fire` → `/build/first-fire`)
- a page folded into another goes to that page
  (`/teach/curriculum/design-thinking` → `/teach/uofm-flint`)
- a parked page or a removed layer goes to its gravity point
  (`/build/websites/krw-site` → `/build`)
- a page held back in More goes to its address under More
  (`/work/what-i-do/se-design/case-studies/krw` → `/work/more/krw`), which
  sends visitors on to its gravity point until the page is ready

`moved.js` does this inside the app too, so it works on any host and in local
development. If you move a page again, add its old address to both.

### The coffee in the head

Once the top of the head lifts off, the head fills with coffee and five things
bob up out of it: a coffee cup, papers and posters, a '90s computer, flowers,
and a stylus. They are just to look at (not buttons). Then the brain rises out
of the coffee, they drift off, and the coffee drains. Where each one floats
(and how big it is) is `COFFEE` in `character.js`. The art is in
`src/brain/art/coffee/`, generated with Higgsfield in the character's clay style.

### The stickers on the map

Parked since Nov 30 (`MAP_STICKERS_PARKED = true` in `content.js`; set it to
`false` to bring them back). When on, the same five come back as stickers on the map's top level (with Work, Teach
and Build), turned a little as if slapped on by hand. Together they are the
one door to Can't Stop Thinking About: each opens that page at its own
section.

| Sticker | Opens at |
| --- | --- |
| Coffee cup | Podcasts |
| Papers and posters | Books |
| Computer | Technology |
| Flowers | Gardening |
| Stylus | Science |

A section that is not written yet does not show, so its sticker opens the
page at the top. Where each sticker sits (on a landscape screen and on an
upright phone), its section, its name and its tilt are `MAP_STICKERS` in
`content.js`. The sticker art, white border and shadow baked in, is
`src/brain/art/coffee/sticker-*.webp`. The lightning bolt sticker on the
opening screen opens the same page.

### The splash

On the first visit in a browser session, the front door opens with a full
screen card: the name rising in letter by letter. (Since Nov 30 the name
only: the title under it and the SE|Design logo, `public/logo.png`, are off
until Scott confirms dropping them.) After about two seconds it slides up and the
character makes his entrance. A press, a key, a scroll or a swipe skips ahead.
It never shows on a link to anywhere else, or with reduced motion. The words
are `TITLES.splash` in `content.js`; the card is `src/brain/Splash.js`. Add
`?splash=1` to the address to see it again, or `?splash=0` to skip it.

### The titles

The headline on the opening screen and the one on the map are `TITLES` at the
top of `src/brain/content.js`. Each has a `title` and an optional small `sub`
line. The opening title fades as the intro starts; the map title shows at the
top level of the map and gives way to the breadcrumbs once you go into a hub.

The opening title sits in a speech bubble with a tail pointing at the
character. The bubble is as wide as the headline, and the small line wraps
under it. Its look is the `#homeTitle` rules in `src/brain/brain.css`.

### Hub pages

Inside Work, Teach and Build, and inside a level like SE|Design, the map is
replaced by a page of big blob cards (`src/brain/HubPage.js`): one per thing
inside, with its icon, tag, title and a quick description (a page's lede, or
a level's narrator line). Smaller cards under "Go deeper" hold the pages in a
`more` level and the pages that live under a page (Civilla's).

- A card's icon is the node's `icon` in `content.js`, a path in `public/`.
  Without one it shows a placeholder line icon from `src/brain/icons.js`.
- `HUB_PAGES = false` in `content.js` brings the map's levels back.

### Home

The top of the brain is Home: holes cut into the fabric, each a window onto
a picture. The big holes are Work, Teach and Build, joined by hand-drawn
lines, each with its name and narrator line (the gravity point's `says`).
The small holes are the connections: Can't Stop Thinking About and the
Gallery, and Garden and Podcasts once their pages are ready.

- Which holes, and the picture in each, are `HOME` in `content.js`. A picture
  is a path in `public/`, `'coffee'`, `'gallery'` (its first picture), or a
  [bracketed] placeholder.
- The picture drifts slower than the page as it scrolls; on a computer it
  shifts against the cursor and the hole stretches toward it.
- Pressing a hole grows it past the edges of the screen, then opens its page.
- On a phone the holes stack in one column.
- The code is `src/brain/Home.js`; the look is "Home" in `brain.css`.

### The fabric

Behind the front door, the map and the hub levels sits a fixed "neural"
fabric: grainy strands between cells, darker where they meet, drawn in the ink
color so it follows light and dark. It slides in and out of focus (a sharp and
a blurred copy cross-fade over 12.4 seconds) and breathes (the layer scales up
2% and back over 8.8 seconds). With reduced motion it is the sharp copy, still.

- Every setting (seed, strength, blur, the two loops, the redraw threshold,
  the phone size, whether the map's constellation lines show over it) is
  `FABRIC` at the top of `src/brain/Fabric.js`. Strength is 45 in light mode
  and 65 in dark; the constellation lines are off.
- The pattern is Scott's background study's "neural" drawing, in
  `src/brain/fabricDraw.js`. It runs in a worker (`fabric.worker.js`) so the
  page never stalls. It is drawn once, and again only when the theme changes
  or the screen gets more than 80px wider or narrower.
- The motion is CSS ("the fabric" in `brain.css`), so it costs the map nothing.

### The Question

Before the head opens, the intro has a second beat. Scrolling past the
opening screen pushes the camera in on the head until it sits cropped off the
bottom right corner, and the speech bubble grows into a bigger one asking
"What are you looking for?" with a button for each gravity point. Pressing
one goes straight to it (TEACH opens the Teach hub page).
Scrolling on pulls the camera back out and the head opens as before; scrolling
back plays it all in reverse.

- The words and the buttons are `TITLES.question` in `content.js` (`ways` is a
  list of `[id, label]`; the id is the gravity point it goes to).
- The timing and the camera are `Q`, `Q_IN`, `Q_OUT` and `CAM` at the top of
  `src/brain/Intro.js`. The look is the `#question` rules in `brain.css`.
- The depth bar has a "Question" dot after the Intro one. It lights while the
  Question is up; after the intro, pressing it replays the intro and scrolls to
  the Question.
- With reduced motion the intro, the Question with it, is skipped.

### The stickers

The lightning bolt and the sound marks by the ear are buttons. Two places
control them:

- `STICKERS` in `src/brain/content.js`: each sticker's `label` (what a screen
  reader calls it) and `go` (where pressing it lands). `go` is any node id,
  `'curio'` for the Can't Stop Thinking About page, `'studio'` for Work with
  me, `'notes'`, or a web address starting with `https://` (a Spotify
  playlist, say), which opens in a new tab.
- `STICKER_SPOTS` in `src/brain/character.js`: where each one sits on the
  character (`x`, `y` in the 800 x 600 drawing), its `size`, the bolt's
  `rotate`, and the direction the sound marks spread (`aim`). On a phone the
  drawing is cropped to x 190 to 610, so keep stickers inside that range.

Their bright fill is the `spark` color in `src/brain/palettes.js`; the edge
is `ink`. The shapes are drawn in `src/brain/Stickers.js`. They fade with
the title as soon as scrolling starts, and come back on Replay intro.

### The lines said during the intro

As the intro scrolls, Scott says a few short lines in a speech bubble, one at
a time, in the corner the opening title leaves. They are `INTRO_SAYS` near
the top of `src/brain/content.js`: a plain list, in order. Any number works;
they share the scroll evenly, the first as the head opens and the last just
before the map settles.

### Open for work

`STATUS` in `src/brain/studio.js` controls the "Open for work" status: the
button in the bottom-left corner (it opens Work with me) and a line at the
top of the Work with me page. Change `label` for different words. Set
`open: false` and the button reads "Work with me" instead.

### Color on hover

Where there is a pointer to hover with, pictures in map blobs and Gallery
tiles rest in gray and show their color under the pointer or keyboard focus.
On a touch screen they stay in color.

### What shows, and the More door

A page shows once it is ready: it has a picture (`image`, or a case study
`hero`), and its `lede` and `story` have no `[brackets]` left. The rule holds
for pages marked `waits: true` in `content.js` (the new pages: Miss G, Martez
Hurd, MDHHS) and for every page inside a **More** (a smaller blob, a node with
`more: true`; SE|Design has one). Pages that were already live show as they
are until their lines are written.

A page that is not ready is held back like a parked one: off the map, out of
the Gallery, and its address lands on its gravity point. Write its lines and
give it a picture, and it appears on its own. A level with nothing ready in
it (SE|Design's More today) does not show at all.

Right now MDHHS, Miss G, Martez Hurd, KRW and iRule are waiting.

**One page in two places.** A page has one home (one address). To show it in
a second place, add a door there: `{ id:'missg-build', label:'Miss G',
alias:'missg' }`. Miss G's home is SE|Design (`/work/se-design/miss-g`);
Build's door shows the same page at `/build/miss-g`, and waits and shows with
it.

### Parking a page

To take a page (or a whole level) off the site without losing it, add
`parked: true` to it in `content.js`:

```js
{ id:'sketch', label:'Sketchbook', parked:true, page:{ ... } }
```

A parked node, and everything under it:

- does not show on the map, in Just the work, in the Gallery, in featured
  previews, or in Next and Previous
- has no address: a visit to its old address lands on its gravity point
  (Work, Teach or Build)
- is skipped wherever another page links to it ("Connects to")

Nothing is deleted. Its words and pictures stay in `content.js`, ready to
come back: remove `parked: true` and it is live again, at the same address.
The curiosities under `CURIO_ROOT` can be parked the same way.

### Adding a node

1. Find the parent inside `ROOT` and add an object to its `kids`.
2. Give it a `page` (leaf) or its own `kids` (branch).
3. Link to it from elsewhere with `{ to:'<its id>', why:'...' }`.

### Can't Stop Thinking About

`CURIO_ROOT` in `content.js` is one page, `/orbit`: the loose curiosities,
each a section (`study.sections`, folded, so only written lines show). The
curiosities' own pages are parked under it. The map's stickers and the bolt
sticker on the opening screen are the way in.

### The character

The figure on the home page is one image, `src/brain/art/scott-front.webp`:
the front view on a transparent background. The intro needs it in layers, so
`src/brain/character.js` draws the same image three times, each cut to one
region: body, head, and the cap above the forehead line that lifts off. The
eyes are redrawn as vectors on top so the pupils can look up at the brain.

- To swap in a new render of the same pose and size, replace the `.webp`.
- A different pose or crop also needs new numbers in `character.js`: where
  the image sits, the forehead line, and the two eye outlines.
- Set `MONO = true` in `character.js` to show the intro in grayscale.

The brain that lifts out is eight renders of the same brain, one per angle:
`src/brain/art/brain-00.webp` to `brain-07.webp`. The intro flips through
them in order as the brain turns. To swap or add frames, keep them square,
centered, and the same size, then list them in `BRAIN.frames` in
`character.js`. Any number of frames works.

Behind the head sits a blob of halftone dots, and the figure casts a soft
shadow onto it. That overlap is what
keeps the figure from reading flat. Its position, size, wobble, and dot grid
are the `BACKDROP` numbers in `character.js`. The shadow is a small blurred
copy of the figure's outline, `src/brain/art/scott-shadow.webp`; if the
character art changes, that file needs regenerating to match.

When the top of the head lifts off, the head is hollow: an elliptical opening
with a rim showing the thickness of the head's wall and a shadowed interior.
The back of the rim sits behind the brain and the front of it sits in front,
so the brain reads as sitting inside. The rim is dark where the cut passes
through the locs and skin-toned across the forehead. Its shape and colors are
`CHARACTER.inside` in `character.js`.

The scroll timeline in `src/brain/Intro.js` moves these layers by id, so keep
the names: `backdropG`, `insideG`, `rimG`, `bodyG`, `headG` (with two `.pupil` groups), `capG`, `slit`,
`brainWrap` (with one `.bv` image per angle), and `angleTag`. The stickers
are a second drawing, `stickerSvg`, laid exactly over the first.

### Colors, light mode and dark mode

Every color on the brain site comes from one file, `src/brain/palettes.js`.
It holds two palettes, `light` and `dark`, and each fills the same roles:

| Role | What it colors |
|---|---|
| `ground` | The page behind everything: intro and pages |
| `mapGround` | The ground behind the map |
| `paper` | Small surfaces on the ground: buttons, tags, chips |
| `ink` | Lines and text |
| `muted` | Secondary text |
| `spark` | The bright fill of the stickers on the opening screen |
| `hubs.work`, `hubs.teach`, `hubs.build` | Each gravity point: `fill` for the blob, `text` for the label on it |

On the map, blobs are flat shapes with no outline. A node that only opens a
page takes its hub's color; a node that goes deeper uses ink.

Inside a hub the nodes are scattered loosely, not arranged in a ring. The
scatter is seeded by the hub's `id`, so each level always looks the same, and
it knows how much room each label needs, so nodes never overlap each other or
the buttons and tags around the edge. Each node is joined to its nearest
neighbors in a branching web. Where a label sits, the connection lines are cut
away, so a line passes behind the words with nothing drawn around the text.
The scatter and the web are the `scatter` and `webLinks` functions in
`src/brain/blob.js`.

Reduced motion holds everything on the map still.

**Which mode a visitor sees.** They start in whichever their device is set to.
The round button in the bottom-right corner switches modes and remembers the
choice in that browser. Until they press it, the site keeps following the
device. Adding `?theme=light` or `?theme=dark` to the address opens that mode
for one visit, which is useful for sharing a link. This lives in
`src/brain/ThemeToggle.js`.

`BrainExperience.js` sets the active palette on the brain root as CSS custom
properties (`--ground`, `--paper`, `--ink`, `--muted`, `--spark`, `--work`, `--teach`,
`--build`, and a `-text` version of each hub). `brain.css` and the SVG use
only those, so there are no hex codes anywhere else. The one exception is
`character.js`, which holds colors that belong to the character art itself
(eyes, the cut line, the inside of the head) and stay the same in both modes.

To change a color, edit its value in `palettes.js`.

### The pace of the intro

The intro is scrubbed by scroll. Two things control how it feels:

- **How much scrolling it takes.** The height of `#intro` in
  `src/brain/brain.css` (300vh means two screens of scrolling). Taller is
  slower.
- **What happens when.** The timeline in `src/brain/Intro.js`, written in
  order with a comment on each phase: the cut, the lid lifting off, the brain
  rising, the head dropping away, and the zoom into the map. The numbers at the
  end of each line are start times; the timeline is 9 units long.

Once the brain is out of the head, letting go of the scroll plays the rest
through on its own. Before that point it stays wherever you stop.

During the zoom the map does not simply grow as one picture. The gravity
points start tiny at the center of the brain and spiral outward as it grows,
while the stickers start beyond the edges of
the screen and are pulled inward into orbit. That motion lives in the
"arrival" section of `src/brain/BrainMap.js`; the intro only tells it how far
along the zoom is.

### Where the rest lives

| File | What it does |
|---|---|
| `src/brain/content.js` | The content tree. The only file you need to edit. |
| `src/brain/BrainExperience.js` | Owns the state: current level, open page, intro done. |
| `src/brain/Intro.js` | The character layers and the scroll-scrubbed GSAP timeline. |
| `src/brain/Stickers.js` | The sticker buttons on the opening screen: the bolt and the sound marks. |
| `src/brain/PictureViewer.js` | The full-screen picture viewer that opens from a page's pictures. |
| `src/brain/gallery.js`, `GalleryPage.js` | The Gallery: every picture gathered from the content, and the wall that shows them. |
| `src/brain/character.js` | The character, brain, and backdrop art and their measurements. |
| `src/brain/BrainMap.js` | The map: blob morph loop, hover reach, drag and spring back, dive and rise, outer orbit. |
| `src/brain/NodePage.js` | The page layout and its Connects to buttons. |
| `src/brain/routes.js` | Addresses: which link shows what. |
| `src/brain/studio.js`, `StudioPage.js` | The Work with me page: its words, and its layout. |
| `src/brain/notes.js`, `NotesPage.js` | The notes: the writing, and the layout. |
| `src/brain/ContactForm.js`, `Sheet.js` | The message form, and the full-screen page frame. |
| `src/brain/Menu.js` | The menu: every way out, and Skip and Replay intro. On the opening screen it opens as the speech bubble. |
| `src/brain/DotNav.js`, `Crumbs.js` | Depth dots and the breadcrumb trail. |
| `src/brain/palettes.js` | The light and dark palettes. The only place colors are defined. |
| `src/brain/ThemeToggle.js` | The light / dark button, and remembering the visitor's choice. |
| `src/brain/blob.js` | The blob path math, pure functions. |
| `src/brain/brain.css` | All brain styles, scoped so they never touch the resume. |

Keyboard: every node is focusable, Enter or Space activates it, Escape goes
up a level. `prefers-reduced-motion` skips the intro and stills the motion.

## Building for Production

```bash
npm run build
```

This creates an optimized build in the `build` folder, ready to deploy to:
- Netlify
- Vercel
- GitHub Pages
- Any static hosting

## Tech Stack

- React 18
- React Router
- GSAP + ScrollTrigger (the brain intro and map)
- Framer Motion (resume animations)
- React Intersection Observer (scroll triggers)
- CSS Custom Properties (theming)

## Project Structure

```
interactive-resume/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Navbar.js
│   │   ├── Hero.js
│   │   ├── About.js
│   │   ├── Experience.js
│   │   ├── Skills.js
│   │   ├── Projects.js
│   │   ├── Education.js
│   │   ├── Contact.js
│   │   └── Footer.js
│   ├── brain/
│   │   ├── content.js        <- edit this
│   │   ├── BrainExperience.js
│   │   ├── Intro.js
│   │   ├── character.js
│   │   ├── art/              <- scott-front.webp, scott-shadow.webp, brain-00..07.webp
│   │   ├── BrainMap.js
│   │   ├── NodePage.js
│   │   ├── DotNav.js
│   │   ├── Crumbs.js
│   │   ├── blob.js
│   │   └── brain.css
│   ├── styles/
│   │   ├── index.css
│   │   └── App.css
│   ├── App.js
│   └── index.js
└── package.json
```
