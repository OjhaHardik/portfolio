/* Site-wide settings and UI case studies.
   Everything marked REPLACE is a placeholder until real content is ready. */

const SITE = {
  email: 'ojhah10@gmail.com',

  // The contact form posts here (FormSubmit, free, no account). The first message triggers a
  // one-time activation email to the address above; click it once and the form starts delivering.
  form: 'https://formsubmit.co/ajax/ojhah10@gmail.com',

  // REPLACE: add real profile links; empty ones are not rendered
  socials: [
    { label: 'Instagram', href: '' },
    { label: 'LinkedIn', href: '' },
    { label: 'Behance', href: '' },
    { label: 'Dribbble', href: '' }
  ]
};

// Client work first; add concepts here as more case studies land.
// Per project: tag (card label, defaults to "Concept"), tone (neon | grid | photo), image (used by photo),
// caseStudy (a link; leave empty to show "Case study in progress"). The home page shows the first three;
// ui.html shows all of them, in this order.
const UI_PROJECTS = [
  {
    slug: 'the-dale',
    name: 'The Dale',
    tag: 'Client',
    summary: 'A boutique farmstay on the quiet side of Kumaon, with a brand and a site built to make the quiet believable.',
    role: 'Brand, UI / UX, build',
    platform: 'Web, mobile web',
    year: '2026',
    tone: 'photo',
    image: 'Assets/case-studies/the-dale/card.jpg',
    caseStudy: 'case-studies/the-dale.html'
  },
  {
    slug: 'aafreenn',
    name: 'Aafreenn',
    tag: 'Client',
    summary: 'A made-to-order store for handmade Indian suits, cut to your height.',
    role: 'UI / UX, build',
    platform: 'Web, mobile web',
    year: '2026',
    tone: 'photo',
    image: 'Assets/case-studies/aafreenn/photo-card.jpg',
    caseStudy: 'case-studies/aafreenn.html'
  },
  {
    slug: 'ftn-world',
    name: 'FTN World',
    tag: 'Client',
    summary: 'A practice website for architects, drawn like a drawing set and built in five steps.',
    role: 'Brand, UI / UX, build',
    platform: 'Web, mobile web',
    year: '2026',
    tone: 'photo',
    image: 'Assets/case-studies/ftn-world/card-drawing.jpg',
    caseStudy: 'case-studies/ftn-world.html'
  },
  {
    slug: 'bakhoor-al-barkaah',
    name: 'Bakhoor Al Barkaah',
    tag: 'Client',
    summary: 'A calm one-product shop for a hand-blended bakhoor, sold through moments, not notes.',
    role: 'UI / UX, build',
    platform: 'Web, mobile web',
    year: '2026',
    tone: 'photo',
    image: 'Assets/case-studies/bakhoor/card.jpg',
    caseStudy: 'case-studies/bakhoor-al-barkaah.html'
  },
  {
    slug: 'evelyn-dew',
    name: 'Evelyn Dew',
    tag: 'Client',
    summary: 'A black and white shop for a skin and hair care range, where each product brings its own colour.',
    role: 'UI / UX, build',
    platform: 'Web, mobile web',
    year: '2026',
    tone: 'photo',
    image: 'Assets/case-studies/evelyn-dew/card.jpg',
    caseStudy: 'case-studies/evelyn-dew.html'
  }
];

// Photography. REPLACE: the single frames are stand-ins until your own edits go in Assets/photo/.
// The home page shows the first 10 (in this order); photos.html shows all of them, filterable by cat.
// shape: tall | wide | normal (home sheet only). cat: one of PHOTO_CATS. pick: true puts the frame in the
// home sheet's first round of circled picks (the circles then move between frames on their own).
const PHOTO_CATS = ['Street', 'Night', 'Portrait', 'Still life', 'Places'];

const PHOTOS = [
  { src: 'Assets/photo/01-night-street.jpg', shape: 'tall', cat: 'Night', alt: 'A lone figure walking under a street lamp on a wet road at night', pick: true },
  { src: 'Assets/photo/03-desk-camera.jpg', shape: 'wide', cat: 'Still life', alt: 'A film camera beside a cup of black coffee on a desk' },
  { src: 'Assets/photo/02-portrait.jpg', shape: 'tall', cat: 'Portrait', alt: 'Side-lit profile portrait of a man against a black background', pick: true },
  { src: 'Assets/photo/06-chai-stall.jpg', shape: 'wide', cat: 'Street', alt: 'A tea seller pouring chai at a stall lit by a single bulb', pick: true },
  { src: 'Assets/photo/04-city-bokeh.jpg', shape: 'tall', cat: 'Night', alt: 'Rain drops on a window with blurred city lights behind' },
  { src: 'Assets/photo/09-stairs.jpg', shape: 'wide', cat: 'Places', alt: 'Shadow of a staircase falling across a white wall' },
  { src: 'Assets/photo/07-night-street.jpg', shape: 'tall', cat: 'Night', alt: 'A person with an umbrella crossing a wet street at night' },
  { src: 'Assets/photo/05-shadow.jpg', shape: 'wide', cat: 'Places', alt: 'Hard sunlight casting diagonal shadows over stone steps' },
  { src: 'Assets/photo/10-window-city.jpg', shape: 'normal', cat: 'Places', alt: 'A city skyline at dusk seen through a dark window' },
  { src: 'Assets/photo/11-night-stall.jpg', shape: 'normal', cat: 'Street', alt: 'A small food stall glowing on a dark street' }
];

// Photo stories: a sequence told in frames, shown whole and in order on photos.html.
// Add a story by adding an object; frames are shown at their own shape.
const STORIES = [
  {
    slug: 'devprayag',
    title: 'The Story of Devprayag',
    place: 'Devprayag, Uttarakhand',
    summary: 'Where the Alaknanda and the Bhagirathi meet and become the Ganga. Five frames, each with the legend that belongs to that bank of the river.',
    frames: [
      { src: 'Assets/photo/devprayag/01.jpg', w: 1688, h: 1350, alt: 'A red and gold cloth tied to a green railing above the river, with the title The Story of Devprayag' },
      { src: 'Assets/photo/devprayag/02.jpg', w: 1688, h: 1350, alt: 'Pilgrims on the stone steps of the ghat above the Alaknanda, with the legend of the river' },
      { src: 'Assets/photo/devprayag/03.jpg', w: 1688, h: 1350, alt: 'The Raghunath temple rising above the town, with the legend of Lord Rama at Devprayag' },
      { src: 'Assets/photo/devprayag/04.jpg', w: 1687, h: 1350, alt: 'The two rivers meeting below a bridge, with a line on the confluence' },
      { src: 'Assets/photo/devprayag/05.jpg', w: 1688, h: 1350, alt: 'Pilgrims bathing at the confluence in fast white water, with the legend of King Bhagirath' }
    ]
  }
];
