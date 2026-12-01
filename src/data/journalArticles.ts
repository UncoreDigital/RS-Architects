export interface JournalArticle {
  slug: string;
  title: string;
  category: 'Spatial Thinking' | 'Materials' | 'Climate & Context' | 'Design Process';
  publishedAt: string;
  publishedLabel: string;
  author: string;
  coverImage: string;
  coverAlt: string;
  excerpt: string;
  featured?: boolean;
  keyTakeaway: string;
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
  readingMinutes: number;
}

export const JOURNAL_CATEGORIES = [
  'All',
  'Spatial Thinking',
  'Materials',
  'Climate & Context',
  'Design Process',
] as const;

function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function computeReadingMinutes(article: Omit<JournalArticle, 'readingMinutes'>): number {
  const parts = [
    article.title,
    article.excerpt,
    article.keyTakeaway,
    ...article.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
  ];
  const totalWords = countWords(parts.join(' '));
  return Math.max(1, Math.round(totalWords / 190));
}

const RAW_ARTICLES: Omit<JournalArticle, 'readingMinutes'>[] = [
  {
    slug: 'daylight-before-ornament',
    title: 'Daylight Before Ornament: Designing Quiet Interior Atmospheres',
    category: 'Spatial Thinking',
    publishedAt: '2026-03-12',
    publishedLabel: 'March 12, 2026',
    author: 'Roshan Shah',
    coverImage: '/images/demo/prj01-cover.jpg',
    coverAlt: 'Architectural courtyard volume catching soft natural daylight across concrete and stone surfaces (Demo Image)',
    excerpt:
      'Why calibrated window depth, ceiling reflection, and shaded thresholds bring lasting calm to a room before decorative finishes ever enter the conversation.',
    featured: true,
    keyTakeaway:
      'When daylight is shaped through section, reveal depth, and reflection rather than oversized glass alone, interior rooms gain focus and comfort throughout the day.',
    sections: [
      {
        heading: 'Light as a Structural Material',
        paragraphs: [
          'Most conversations about architecture start with floor plans or facade images, yet how a room actually feels is governed largely by how light arrives and settles across its surfaces. Soft morning wash across textured lime plaster creates a completely different emotional tempo than unshaded afternoon glare through curtain glass.',
          'At the studio, we sketch section cuts alongside plan layouts from the very first week. Studying the angle of overhanging slabs, deep window reveals, and light shelves lets rooms receive diffused brightness without overheating interiors or relying on heavy blinds drawn shut all day.',
        ],
      },
      {
        heading: 'Thresholds & Gradual Transitions',
        paragraphs: [
          'Entering a building directly from bright outdoor sun into an underlit corridor creates visual fatigue. Covered verandas, timber screens, and narrow light wells mediate that contrast gently, giving the eye time to adjust as people step indoors.',
          'Even in compact urban plots or renovations, carving small vertical light pockets near staircases, passages, or washrooms brings movement of shadow across the hours, turning daily routines into subtle reminders of time and weather outside.',
        ],
      },
      {
        heading: 'Restraint Enables Clarity',
        paragraphs: [
          'When proportions, window alignment, and bounced light do their work honestly, walls do not need heavy moulding or loud surface treatments to hold a room together. Simple built-in joinery and mineral textures feel complete with very little added clutter.',
        ],
      },
    ],
  },
  {
    slug: 'mineral-surfaces-and-patina',
    title: 'Honest Surfaces: Working With Plaster, Concrete, Timber & Oxidised Metal',
    category: 'Materials',
    publishedAt: '2026-02-18',
    publishedLabel: 'February 18, 2026',
    author: 'Roshan Shah',
    coverImage: '/images/demo/prj04-cover.jpg',
    coverAlt: 'Minimal interior detail pairing lime plaster walls with warm natural timber and stone (Demo Image)',
    excerpt:
      'Choosing materials that reward touch, absorb harsh reflections, and age with dignity rather than demanding constant cosmetic replacement.',
    keyTakeaway:
      'Natural mineral and timber finishes build character over decades of ordinary use when detailed with clean drip edges, shadow gaps, and simple maintenance in mind.',
    sections: [
      {
        heading: 'Beyond Gloss and Artificial Perfection',
        paragraphs: [
          'Synthetic laminates and high-sheen coatings look crisp on opening day, then slowly deteriorate under scratches, sunlight, and edge wear. By contrast, hand-trowelled lime plaster, honed stone, solid timber, and weathered metal begin with quiet texture that softens and deepens over years.',
          'Good material selection balances warmth with practicality. In high-touch zones such as door hardware, stair handrails, and kitchen thresholds, denser stones and oiled hardwoods endure daily contact gracefully.',
        ],
      },
      {
        heading: 'Detailing the Junctions',
        paragraphs: [
          'Materials rarely fail in the middle of a wall; they fail where two different surfaces meet. Recessed shadow gaps between ceiling slabs and plaster walls, crisp steel drip profiles along exposed ledges, and thoughtful expansion joints allow raw finishes to sit cleanly beside one another without messy trim strips.',
          'Reviewing full-size material boards under real daylight on site remains an essential step before anything is ordered. Artificial showroom spotlights frequently distort undertones that calm down outdoors.',
        ],
      },
    ],
  },
  {
    slug: 'courtyards-and-microclimate',
    title: 'Courtyards, Cross-Breeze & Passive Comfort on Compact Plots',
    category: 'Climate & Context',
    publishedAt: '2026-01-29',
    publishedLabel: 'January 29, 2026',
    author: 'Roshan Shah',
    coverImage: '/images/demo/prj02-cover.jpg',
    coverAlt: 'Shaded residential courtyard pavilion framed by warm concrete and greenery (Demo Image)',
    excerpt:
      'Using plan orientation, thermal mass, shaded courts, and operable ventilation so spaces breathe naturally before mechanical cooling steps in.',
    keyTakeaway:
      'Passive spatial organization lowers day-to-day energy demand while connecting indoor living areas directly to sky, air movement, and planting.',
    sections: [
      {
        heading: 'Orienting Around Wind and Sun',
        paragraphs: [
          'Before sketching room shapes, a site survey should answer simple physical questions: where does summer afternoon heat strike hardest, where do prevailing breezes arrive, and which neighbouring edges call for acoustic privacy?',
          'Positioning utility zones, staircases, or thicker masonry walls along harsh western exposures shields primary living rooms and bedrooms naturally. Inward-facing windows toward a shaded courtyard allow cross-ventilation even when street frontage needs privacy.',
        ],
      },
      {
        heading: 'Pocket Courtyards in Dense Cities',
        paragraphs: [
          'A courtyard does not require a large estate. Even a narrow planted open-to-sky cut along a party wall creates a gentle chimney effect as warm air rises, pulling cooler cross-breeze across adjacent living and study spaces.',
          'Paired with permeable paving and shaded vegetation, these micro-courts drop local surface glare and turn overlooked dead corners into everyday outdoor rooms.',
        ],
      },
    ],
  },
  {
    slug: 'from-sketchbook-to-site',
    title: 'From Loose Sketchbook Lines to Clear Construction Drawings',
    category: 'Design Process',
    publishedAt: '2026-01-08',
    publishedLabel: 'January 8, 2026',
    author: 'Roshan Shah',
    coverImage: '/images/demo/studio-atelier.jpg',
    coverAlt: 'Architectural scale models and working sketches laid across a studio desk (Demo Image)',
    excerpt:
      'Why slow hand drawing, physical massing models, and disciplined technical coordination protect design clarity during construction.',
    keyTakeaway:
      'Digital renders never substitute for clear working drawings; thoughtful site execution starts with resolve and precision on paper.',
    sections: [
      {
        heading: 'Thinking Through the Pencil',
        paragraphs: [
          'Early digital software often pushes designs toward premature geometry before basic spatial questions are settled. Sketching loosely over trace paper keeps attention on circulation, room scale, furniture clearance, and sightlines without locking ideas too early.',
          'Quick physical massing blocks cut from card or foam expose awkward roof junctions and dark pockets immediately, revealing flaws that flattened screen perspectives can hide.',
        ],
      },
      {
        heading: 'Carrying Intent Onto Site',
        paragraphs: [
          'Even strong spatial concepts falter if structural columns, plumbing chases, electrical switching, and ceiling fixtures are treated as an afterthought. Coordinating working drawings closely with structural and services engineers keeps finishes uncluttered and construction predictable.',
          'Regular site visits during foundation layout, masonry setting-out, and mock-up samples help resolve real-world questions quickly while staying faithful to the calm clarity intended from day one.',
        ],
      },
    ],
  },
  {
    slug: 'renewing-existing-structures',
    title: 'Listening First: Approaching Renovation & Adaptive Reuse With Restraint',
    category: 'Design Process',
    publishedAt: '2025-12-14',
    publishedLabel: 'December 14, 2025',
    author: 'Roshan Shah',
    coverImage: '/images/demo/prj05-cover.jpg',
    coverAlt: 'Renovated interior structure revealing warm masonry and clean timber apertures (Demo Image)',
    excerpt:
      'Before removing partitions or changing facades, reading what an existing building already does well unlocks brighter and less wasteful renovations.',
    keyTakeaway:
      'Selective surgical interventions, such as opening a stairwell ceiling or widening a garden threshold, often transform usability more deeply than gut demolition.',
    sections: [
      {
        heading: 'Reading the Existing Structure',
        paragraphs: [
          'Every older home or workspace holds embedded energy and quiet lessons about how the neighborhood has shifted over decades. Rather than stripping everything back to blank drywall, our first walkthrough catalogs structural spans, deep verandas, thick masonry walls, and usable timber frames.',
          'Identifying where natural daylight already wants to enter lets selective cuts, including removing a non-structural passage partition or raising a single window lintel, reshape how rooms feel without needless demolition.',
        ],
      },
      {
        heading: 'Dignity Between Old and New',
        paragraphs: [
          'When new joinery, steel thresholds, or lime plaster meet existing brickwork, honest separation joints make both layers legible instead of faking an artificial match.',
        ],
      },
    ],
  },
  {
    slug: 'proportion-and-acoustic-calm',
    title: 'Proportion & Acoustic Calm in Shared Studios and Workplaces',
    category: 'Spatial Thinking',
    publishedAt: '2025-11-22',
    publishedLabel: 'November 22, 2025',
    author: 'Roshan Shah',
    coverImage: '/images/demo/prj03-cover.jpg',
    coverAlt: 'Commercial architectural volume shaped by clear bays, acoustic timber soffits, and balanced daylight (Demo Image)',
    excerpt:
      'How structural rhythm, ceiling volume, and absorptive surfaces work together so open workrooms feel focused rather than echoing.',
    keyTakeaway:
      'Calm workspaces rely as much on sound absorption, sightline framing, and human-scaled alcoves as on open-plan flexibility.',
    sections: [
      {
        heading: 'Quietness Beyond Closed Doors',
        paragraphs: [
          'Open workrooms often suffer from visual fatigue and acoustic clatter when every wall is bare glass and hard plaster. Breaking long spans into legible structural bays gives desks natural anchor points and softens echo paths across the room.',
          'Warm timber slats, mineral wool backing above work zones, and deep shelving partitions lower background noise quietly without closing people off from shared daylight.',
        ],
      },
      {
        heading: 'Transitioning Between Focus and Collaboration',
        paragraphs: [
          'Thoughtful workplaces pair bright collaborative tables with slightly lower-ceilinged reading alcoves and calm threshold corridors, letting teams shift between conversation and concentrated drawing effortlessly.',
        ],
      },
    ],
  },
];

export const JOURNAL_ARTICLES: JournalArticle[] = RAW_ARTICLES.map((article) => ({
  ...article,
  readingMinutes: computeReadingMinutes(article),
}));
