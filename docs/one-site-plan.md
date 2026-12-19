# One site: plan (Dec 17)

Scott's plan, saved as he wrote it. Work goes one phase at a time, one draft PR per phase, and stops after each PR so Scott can check the Vercel preview. Merge only on Scott's word.

New direction for the Brain site: one site at scotteverett.design, front door first. Read docs/status.md first and follow its ground rules (work only on `brain`, never touch `main`, park don't delete, no new packages without asking, never invent facts, build check `CI=true npx react-scripts build`). Save this whole plan as docs/one-site-plan.md, add a short "New direction (Dec 17)" note to docs/status.md, then do Phase 1 only. One draft PR per phase. Stop after each PR so I can check the Vercel preview. Merge only on my word.

## Why

My old Wix site didn't flow or bring clients. It led with a price menu, said "we", had about seven different buttons and showed little work. So: lead with the work, my own voice ("I"), one button everywhere (Start something), keep testimonials, price talk saved for the call.

## The look

- Colors: Gold #F2C031 hero and nav, Charcoal #28282A type and borders, Cream #FFF7E3 page, Coral #F95738 main button and footer, Teal #087E8B / #4FBBBC, Blue #0066FF, Orange #F7770D for tiles and the Teach/Build halves.
- Chunky: 3px charcoal borders, solid drop shadow under buttons and cards, pill buttons that press down on click.
- Type: big headings in Archivo (width 125, weight 900, uppercase), text in Inter, hand notes in Caveat. This replaces Bricolage Grotesque for headings; update the status.md rule.
- Character and stickers look like die-cut stickers (white outline, small shadow).
- Motion is gentle: ticker, sticker wiggle, cards rise in on scroll. All of it off under reduced motion.

## Phase 1: new front door (Home)

- Park the splash, brain zoom intro, the "What are you looking for?" bubble and the It All Connects map behind a flag (FRONT_DOOR = true keeps the old Home parked, not deleted).
- Sticky gold nav: SE|DESIGN mark, "Open for work" dot, What I make, Work, Teach, Build, About, Start something button.
- Home, top to bottom:
  1. Hero (gold): giant "WHAT UP DOE", me waving (scott-wave.webp) in front of the type, 3 or 4 stickers you can drag that also link (cup = Can't Stop Thinking About, computer = Build, stylus = Start something, papers = Work), one line: "[One line hello]" (placeholder until I write it), Start something button with a hand-drawn "start here" arrow.
  2. Black ticker: Brand identity, Websites, Digital tools, Illustration, Print and reports, Workshops, Made in Detroit.
  3. What I make: 5 color tiles (Brand identity, Websites, Digital tools, Illustration, Print and reports), each with a work picture. A tile opens Start something with that pick already chosen.
  4. The work: 6 to 9 cards from Just the work (gridLead first), pinboard style, then "See all the work".
  5. Teach and Build: two big color halves (blue, teal). Teach: 7 courses at UofM Flint, "Book a workshop" opens the flow on the teaching path. Build: First Fire and Dirt Rich, "Build with me" opens the partner path.
  6. Kind words: 3 speech bubbles, empty placeholders until I give testimonials. Never invent quotes.
  7. Footer (coral): "Let's make something." with Start something and Just say hi, LinkedIn, @sedesignpro, Wesson Art, my email, me sitting with coffee (scott-sitting-coffee.webp), "thanks for stopping by".

## Phase 2: Start something flow (no contact page)

- One question per screen, opens as a full-screen sheet over any page. Buttons can open it on a path or with a pick chosen.
- First question "What brings you here?":
  - A project: what can I help you make (multi: Brand identity, Website, Digital tool or app, Print and reports, Illustration, Not sure yet), who is it for (nonprofit, small business, new venture, school or institution, something else), a few lines about it, name + email.
  - Partner or collab: what you do, what you have in mind, a link to your work, name + email.
  - Teaching or a workshop: what kind (class visit, workshop, talk or panel), when, a few lines, name + email.
  - Just saying hi: a note, name + email.
- Review screen, then send through Web3Forms like my live landing page (the access key comes from an environment variable at build, never in the code; ask me before adding it). Email subject names the path, like "New project: Website, nonprofit".
- After send: thank-you screen. Add my free 45-minute call link only once I give a working one.
- The character reacts on the side panel: wave at the first question, thumbs-up for project or teaching, heart for partner, coffee for just saying hi, thumbs-up on send. The side panel takes each path's color. Small confetti on send (off under reduced motion).
- No separate Contact page: /start opens the flow by itself; /contact and /work-with-me go to /start. A plain email link sits under the flow and in the footer.
- Park the old Work with me page (STUDIO page) and the old ContactForm/EmailJS form. Don't delete.

## Phase 3: Work page and project pages

- /work is Just the work (WORK_GRID) and becomes the main Work page; /the-work keeps working and lands there. Keep the All / Work / Build / Teach filters, gridLead order and Civilla's pages inside Civilla's card.
- Restyle the cards: white card, charcoal border, tape strip on top, slight tilt that straightens on hover, project name in Caveat, part of the brain as a small label.
- A card opens that project's page (ProjectView). Keep its layout: words left (details, Overview, The challenge, What I did, Outcome), big pictures right, Prev / Next through the cards on show. Restyle to the new look.
- Project button "Need something like this? Let's talk." opens Start something on the project path with that kind of work picked. Wesson Art keeps its Wessonart.com button.
- Gallery mosaic stays, linked from the Work page ("See it as pictures"), out of the main nav.
- Sketch-to-finished flip: optional `sketch` picture per card, flag SKETCH_FLIP. Hover on desktop, first tap on phone flips, second tap opens the project. No sketch = finished piece only. I'll supply sketches.

## Phase 4: About page (/about, from ABOUT in content.js)

1. My photo (/proof/about/scott.webp) with the character beside it, "[One line: who I am]".
2. The existing About me story, ending "[One line: what I'm looking for next]".
3. What I do: the Skills list as chips.
4. Where I come from: Where it started, College for Creative Studies, SACI Florence, as closed folds.
5. My stack.
6. A small "Can't stop thinking about" sticker strip linking to that page.
7. Download resume, then Start something.

Lines still in [brackets] stay hidden until I write them.

## Phase 5: personality spots (check they're all in)

Waving character in the hero; doodles (underline, "start here" arrow, scribbles; stand-ins until I draw them); draggable stickers that link; character peeks in from the side with a thumbs-up when the work cards scroll into view, with a "the good stuff" bubble; sketch flip; character reacts in the flow; coffee pose in the footer. Everything else from the old brain animation stays parked.

## Phase 6: go live (only on my yes)

I check the preview on phone and laptop. Then scotteverett.design moves from the current landing Vercel project to this one (keep the landing project as a backup). Send a real test through the form from the live domain before calling it done.

## Add-on from the site preview, version 3 (Dec 17)

This came after PR #10 was started. Each part is built in the phase it belongs to.

- **Phase 1, Home hero:** a second button, "See the work" (cream, quieter style), beside Start something. A speech bubble beside the waving character that cycles short lines every few seconds: "Got a project?", "Need a brand?", "Wanna build something?", "Or just say hi!" (stand-ins until I write mine). Tapping the bubble opens Start something. No cycling animation under reduced motion.
- **Phase 2, Start something:** the first screen says "Takes about 2 minutes". Every screen shows "Step X of N". The last screen asks "How should I get back to you?" (Email, Phone call, Text) and shows an email or phone field to match, plus an optional "How did you hear about me?" (LinkedIn, Instagram, A friend or client, Google, Saw my work, Other). Both go in the email.
- **Phase 5, personality:** a doodle hunt. 8 small doodles hidden around the site, a "Doodle hunt 0/8" counter bottom left, a toast with the thumbs-up pose when all 8 are found ("You found all 8!" plus a line I'll write). Behind a flag DOODLE_HUNT. Doodles are buttons with labels so keyboard and screen readers work.

## Still to come from Scott

The hello line, About's two lines, 2 or 3 testimonials, a working call link, sketches.
