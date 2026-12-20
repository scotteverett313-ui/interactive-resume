# Home page flow: sections that hand off to each other (Dec 20)

Scott: "Can the work page scroll horizontally though the work then back vertically when visitors scroll down the home page. I need more interaction between the home page sections." Approved the design below with "Sounds right, build it".

## Why
Today each Home section only rises in on its own. Scott wants the page to feel connected, one section leading into the next, with the work as the moment that moves sideways.

## Approaches
- **Scroll-driven with GSAP ScrollTrigger (picked).** GSAP 3.14 is already a site dependency (Intro.js uses ScrollTrigger). Pins the work section inside Home's own scroller (`#frontDoor`) and turns down-scrolling into sideways movement. Nothing new to install.
- CSS scroll-driven animations (`animation-timeline: view()`): no JS, but not in Firefox or older Safari, and they can't pin a section. Ruled out.
- A plain sideways-swipe row (overflow-x): no pinning, so a down-scroll never moves it; not what Scott described.

## What visitors get
1. **The work goes sideways.** When the work section reaches the top of the screen it holds, and scrolling down slides the 8 taped-up cards right to left. At the end of the run, a drawn Scott giving a thumbs-up pops in next to the "See all the work" button, then the page scrolls down again. On every screen size, phones included (a normal swipe down drives it). Clicking a card still opens its page. Scrolling back up runs it in reverse.
2. **Sections hand off.**
   - What I make's background starts gold (the hero's color) and turns cream as it comes up; the work section's goes from cream to its white.
   - The ticker speeds up while you scroll and runs the other way while you scroll back up, then settles to its normal speed.
3. **Scott shows up along the way.** The wave stays in the hero; the thumbs-up at the end of the work run; the heart pops in beside Build (Builds open the "partner" path, which already uses the heart; Kind words is hidden until there are real quotes); the coffee in the footer pops in instead of sliding.

## Rules
- Reduced motion: nothing pins, nothing scrubs, the ticker stays still; the work cards stay in their grid and the poses just show. Like today.
- Keyboard: tabbing to a card that is off to the side scrolls the page to the point where that card is on screen.
- No new packages. No content changes. Nothing deleted.
- The run's length follows the cards' real width, recalculated on resize.

## Left to the builder
Exact timings, the pop easing, where the heart sits in the Build half, card spacing in the row.
