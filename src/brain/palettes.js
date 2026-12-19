/* ============================================================
   The brain's colors.

   Every color on the brain site comes from the active palette
   below. Nothing else in src/brain should contain a hex code,
   apart from character.js, which holds the colors that belong to
   the character art itself (eyes, the inside of the head).

   ROLES
     ground     the page behind everything: intro, pages
     mapGround  the ground behind the map
     paper      small surfaces that sit on the ground: buttons, tags, chips
     ink        lines and text
     muted      secondary text
     hubs       the three gravity points (work, teach, build), each { fill, text }
                fill is the blob, text is the label that sits on it
     panels     the two text panels on the UofM Flint page (Teach brief, Dec 1): teal behind the big number,
                salmon behind the quote, with dark type on both in either mode
     spark      the fill of the stickers on the opening screen
                (the lightning bolt, the sound marks by the ear)

   On the map, a node that only opens a page takes its hub's fill.
   A node that goes deeper uses ink.

   There are two palettes, one for light mode and one for dark
   mode. The visitor's device picks which one they start in, and
   the toggle button switches between them (see ThemeToggle.js).

   scheme tells the browser whether the palette is light or dark,
   so native bits such as scrollbars match.

   SPOT COLORS (Dec 1): Scott took the spot colors off. The hubs
   and the spark are now variations of the black: in light mode
   three blacks on the cream; in dark mode a black deeper than the
   ground and two lifted from it, so each still shows. The spot
   colors are parked under `spot` in each palette, not deleted:
   SPOT_COLORS = true brings them back.

   TO CHANGE A COLOR edit the value here.
   ============================================================ */

export const SPOT_COLORS = false;

export const PALETTES = {
  /* The one-site look (Dec 17, docs/one-site-plan.md): the front door's gold, charcoal, cream and coral, used on
     every page while FRONT_DOOR is on (FrontDoor.js), in light and dark alike. Work is orange, Teach blue and
     Build teal, as on the front door's tiles and halves */
  front: {
    name: 'One site',
    scheme: 'light',
    ground: '#FFF7E3',
    mapGround: '#FFF7E3',
    paper: '#FFFFFF',
    ink: '#28282A',
    muted: '#55555A',
    spark: '#F2C031',
    gold: '#F2C031',
    coral: '#F95738',
    panels: { teal: '#4FBBBC', salmon: '#F95738', text: '#28282A' },
    hubs: {
      work:  { fill: '#F7770D', text: '#28282A' },
      teach: { fill: '#0066FF', text: '#FFFFFF' },
      build: { fill: '#087E8B', text: '#FFFFFF' }
    }
  },

  /* Light mode. Complementary: Aqua against Rust, its near-opposite on the color wheel */
  light: {
    name: 'Complementary',
    scheme: 'light',
    ground: '#E2DAC2',
    mapGround: '#E2DAC2',
    paper: '#E2DAC2',
    ink: '#222A2A',
    muted: '#525A57',
    /* the blacks: the ink itself, a deeper one, and a slate */
    spark: '#3F4A4A',
    panels: { teal: '#4FBBBC', salmon: '#F49885', text: '#222A2A' },
    hubs: {
      work:  { fill: '#222A2A', text: '#E2DAC2' },
      teach: { fill: '#111616', text: '#E2DAC2' },
      build: { fill: '#3F4A4A', text: '#E2DAC2' }
    },
    /* parked: the spot colors */
    spot: {
      spark: '#F39120',
      hubs: {
        work:  { fill: '#4FBBBC', text: '#222A2A' },
        teach: { fill: '#EC4624', text: '#222A2A' },
        build: { fill: '#F49885', text: '#222A2A' }
      }
    }
  },

  /* Dark mode. Split-complementary: Heat as the base, with the two colors beside its opposite, Aqua and Indigo */
  dark: {
    name: 'Split-complementary',
    scheme: 'dark',
    ground: '#222A2A',
    mapGround: '#222A2A',
    paper: '#222A2A',
    ink: '#E2DAC2',
    muted: '#B8B19C',
    /* the blacks: two lifted from the ground so they show on it, and one deeper than it */
    spark: '#5A6767',
    panels: { teal: '#4FBBBC', salmon: '#F49885', text: '#222A2A' },
    hubs: {
      work:  { fill: '#3A4545', text: '#E2DAC2' },
      teach: { fill: '#121717', text: '#E2DAC2' },
      build: { fill: '#4C5858', text: '#E2DAC2' }
    },
    /* parked: the spot colors */
    spot: {
      spark: '#F39120',
      hubs: {
        work:  { fill: '#4FBBBC', text: '#222A2A' },
        teach: { fill: '#F39120', text: '#222A2A' },
        build: { fill: '#6764C4', text: '#FFFFFF' }
      }
    }
  }
};

/* The palette as CSS custom properties, ready to spread onto the brain root's style. */
export function paletteVars(p){
  if (SPOT_COLORS && p.spot) p = Object.assign({}, p, p.spot);
  return {
    '--ground': p.ground,
    '--map-ground': p.mapGround,
    '--paper': p.paper,
    '--ink': p.ink,
    '--muted': p.muted,
    '--spark': p.spark,
    '--panel-teal': p.panels.teal, '--panel-salmon': p.panels.salmon, '--panel-text': p.panels.text,
    '--work': p.hubs.work.fill, '--work-text': p.hubs.work.text,
    '--teach': p.hubs.teach.fill, '--teach-text': p.hubs.teach.text,
    '--build': p.hubs.build.fill, '--build-text': p.hubs.build.text,
    /* the one-site look's two extra colors; the other palettes fall back to their ink */
    '--gold': p.gold || p.spark, '--coral': p.coral || p.ink
  };
}
