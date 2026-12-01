import type { MediaType, PublicProject } from '../types/database';

export interface DemoMediaSeed {
  localPublicPath: string;
  storageFileName: string;
  mediaType: MediaType;
  altText: string;
  caption: string;
  displayOrder: number;
}

export interface DemoProjectSeed {
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  category: string;
  location: string;
  year: number;
  isFeatured: boolean;
  displayOrder: number;
  coverLocalPath: string;
  coverStorageFileName: string;
  coverAltText: string;
  gallery: DemoMediaSeed[];
}

export const DEMO_CATEGORIES = [
  'All',
  'Residential',
  'Luxury Residence',
  'Commercial',
  'Interior',
  'Renovation',
  'Conceptual',
] as const;

export const DEMO_PROJECTS_SEED: DemoProjectSeed[] = [
  {
    slug: 'courtyard-monolith-residence',
    title: 'Courtyard Monolith Residence',
    shortDescription:
      'Concept study for a calm family home in cast concrete and warm timber built around a shaded central garden.',
    description: [
      'Designed as a quiet retreat from a busy street, this concept home sits behind a solid concrete and timber wall. Inside, rooms open out onto a shaded central garden.',
      'Wide overhanging roofs keep the afternoon sun off the glass while welcoming cool breezes through the living and dining areas. Bedrooms sit upstairs with private recessed balconies.',
      'This concept study shows how we plan residential layouts, natural airflow, and everyday comfort.',
    ].join('\n\n'),
    category: 'Residential',
    location: 'Concept Site',
    year: 2025,
    isFeatured: true,
    displayOrder: 1,
    coverLocalPath: '/images/demo/prj01-cover.jpg',
    coverStorageFileName: 'cover.jpg',
    coverAltText: 'Exterior view of a concrete and timber house surrounded by trees',
    gallery: [
      {
        localPublicPath: '/images/demo/prj01-g1.jpg',
        storageFileName: 'gallery-01.jpg',
        mediaType: 'photo',
        altText: 'Open stone wall pavilion facing a green garden lawn',
        caption: 'Garden side with natural stone base and wide sliding doors (Demo Image).',
        displayOrder: 1,
      },
      {
        localPublicPath: '/images/demo/prj01-g2.jpg',
        storageFileName: 'gallery-02.jpg',
        mediaType: 'photo',
        altText: 'Concrete entry steps leading to a sheltered front doorway',
        caption: 'Sheltered entry steps and concrete wall detail (Demo Image).',
        displayOrder: 2,
      },
      {
        localPublicPath: '/images/demo/prj01-dwg.jpg',
        storageFileName: 'drawing-01.jpg',
        mediaType: 'drawing',
        altText: 'Architectural facade drawing showing window alignment',
        caption: 'Front elevation drawing showing window rhythm and proportions (Demo Drawing).',
        displayOrder: 3,
      },
    ],
  },
  {
    slug: 'ridge-stone-villa',
    title: 'Ridge Stone Villa',
    shortDescription:
      'Concept study for a hillside residence made of natural stone walls, reflecting water courts, and shaded decks.',
    description: [
      'Set along a gentle hillside, this concept residence follows the natural slope of the land instead of flattening it. Three stone and plaster blocks step down the ridge to frame wide outdoor views.',
      'At dusk, soft warm lighting washes across the rough stone walls and timber ceilings, linking the indoor lounge smoothly to the water court and garden deck.',
      'Shown here as a demonstration study for hillside residential planning.',
    ].join('\n\n'),
    category: 'Luxury Residence',
    location: 'Concept Site',
    year: 2025,
    isFeatured: true,
    displayOrder: 2,
    coverLocalPath: '/images/demo/prj02-cover.jpg',
    coverStorageFileName: 'cover.jpg',
    coverAltText: 'Three-story modern stone-clad house lit softly at dusk',
    gallery: [
      {
        localPublicPath: '/images/demo/prj02-g1.jpg',
        storageFileName: 'gallery-01.jpg',
        mediaType: 'photo',
        altText: 'Minimal concrete house beside a still reflecting pool',
        caption: 'Main water court cooling the afternoon breeze (Demo Image).',
        displayOrder: 1,
      },
      {
        localPublicPath: '/images/demo/prj02-g2.jpg',
        storageFileName: 'gallery-02.jpg',
        mediaType: 'photo',
        altText: 'Two-story home with pool and timber pergola',
        caption: 'Shaded timber deck overlooking the terrace (Demo Image).',
        displayOrder: 2,
      },
      {
        localPublicPath: '/images/demo/prj02-dwg.jpg',
        storageFileName: 'drawing-01.jpg',
        mediaType: 'drawing',
        altText: 'Printed site and floor plans on a studio desk',
        caption: 'Site plan and level coordination sheets (Demo Drawing).',
        displayOrder: 3,
      },
    ],
  },
  {
    slug: 'basalt-quarter-offices',
    title: 'Basalt Quarter Offices',
    shortDescription:
      'Concept study for a mid-rise workplace with shaded concrete fins and open sky terraces.',
    description: [
      'Planned for a creative team, this office concept replaces fully sealed glass walls with deep concrete fins that block harsh sunlight while bringing soft daylight inside.',
      'Every second floor includes a planted outdoor terrace where teams can step outside for fresh air or informal meetings.',
      'Shown here as a demonstration commercial architecture study.',
    ].join('\n\n'),
    category: 'Commercial',
    location: 'Concept Site',
    year: 2024,
    isFeatured: true,
    displayOrder: 3,
    coverLocalPath: '/images/demo/prj03-cover.jpg',
    coverStorageFileName: 'cover.jpg',
    coverAltText: 'Grey concrete commercial building facade in soft daylight',
    gallery: [
      {
        localPublicPath: '/images/demo/prj03-g1.jpg',
        storageFileName: 'gallery-01.jpg',
        mediaType: 'photo',
        altText: 'Minimal grey concrete facade with deep window bays',
        caption: 'Deep window bays designed to shade workspace interiors (Demo Image).',
        displayOrder: 1,
      },
      {
        localPublicPath: '/images/demo/prj03-g2.jpg',
        storageFileName: 'gallery-02.jpg',
        mediaType: 'photo',
        altText: 'Sharp concrete architectural corner against a clear sky',
        caption: 'Clean concrete corner and cladding joints (Demo Image).',
        displayOrder: 2,
      },
      {
        localPublicPath: '/images/demo/prj03-dwg.jpg',
        storageFileName: 'drawing-01.jpg',
        mediaType: 'drawing',
        altText: 'Multi-storey building elevation drawing',
        caption: 'Multi-storey structural grid and facade drawing (Demo Drawing).',
        displayOrder: 3,
      },
    ],
  },
  {
    slug: 'lime-plaster-gallery-house',
    title: 'Lime Plaster Gallery House',
    shortDescription:
      'Concept study for a quiet home interior using lime-washed walls, slatted wood screens, and natural light.',
    description: [
      'Designed around an art collection, this interior concept treats hallways as calm gallery spaces where daylight brings out the gentle texture of hand-finished plaster.',
      'Custom timber screens divide the dining room and library softly, keeping the space feeling open while adding privacy.',
      'Shown here as a demonstration interior architecture study.',
    ].join('\n\n'),
    category: 'Interior',
    location: 'Concept Site',
    year: 2024,
    isFeatured: true,
    displayOrder: 4,
    coverLocalPath: '/images/demo/prj04-cover.jpg',
    coverStorageFileName: 'cover.jpg',
    coverAltText: 'Dark concrete interior hallway lit by a tall doorway',
    gallery: [
      {
        localPublicPath: '/images/demo/prj04-g1.jpg',
        storageFileName: 'gallery-01.jpg',
        mediaType: 'photo',
        altText: 'Interior with vertical wooden slats and warm lighting',
        caption: 'Custom timber screen and staircase railing detail (Demo Image).',
        displayOrder: 1,
      },
      {
        localPublicPath: '/images/demo/prj04-g2.jpg',
        storageFileName: 'gallery-02.jpg',
        mediaType: 'photo',
        altText: 'Sunlight streaming across textured interior plaster walls',
        caption: 'Afternoon sunlight grazing textured plaster walls (Demo Image).',
        displayOrder: 2,
      },
      {
        localPublicPath: '/images/demo/prj04-dwg.jpg',
        storageFileName: 'drawing-01.jpg',
        mediaType: 'drawing',
        altText: 'Interior blueprints with drafting tools',
        caption: 'Joinery and interior wall elevation plans (Demo Drawing).',
        displayOrder: 3,
      },
    ],
  },
  {
    slug: 'old-foundry-brick-atelier',
    title: 'Old Foundry Brick Atelier',
    shortDescription:
      'Concept study for turning a historic brick warehouse into a light-filled studio with a new curved stair.',
    description: [
      'Instead of covering up the character of an old brick building, this renovation study repairs and celebrates the weathered masonry while adding a crisp modern staircase.',
      'Roof skylights bring steady daylight down onto the brick walls, blending the building’s past with a clean, practical new workspace.',
      'Shown here as a demonstration renovation study.',
    ].join('\n\n'),
    category: 'Renovation',
    location: 'Concept Site',
    year: 2023,
    isFeatured: false,
    displayOrder: 5,
    coverLocalPath: '/images/demo/prj05-cover.jpg',
    coverStorageFileName: 'cover.jpg',
    coverAltText: 'Curved modern staircase next to a weathered brick wall',
    gallery: [
      {
        localPublicPath: '/images/demo/prj05-g1.jpg',
        storageFileName: 'gallery-01.jpg',
        mediaType: 'photo',
        altText: 'Open industrial room filled with natural window light',
        caption: 'Cleared warehouse volume ready for studio fit-out (Demo Image).',
        displayOrder: 1,
      },
      {
        localPublicPath: '/images/demo/prj05-g2.jpg',
        storageFileName: 'gallery-02.jpg',
        mediaType: 'photo',
        altText: 'Close-up of weathered red brick wall with plaster patches',
        caption: 'Preserved original brickwork and lime mortar finish (Demo Image).',
        displayOrder: 2,
      },
      {
        localPublicPath: '/images/demo/prj05-dwg.jpg',
        storageFileName: 'drawing-01.jpg',
        mediaType: 'drawing',
        altText: 'Architect sketching floor plan revisions on paper',
        caption: 'Plan study for inserting new stairs inside the brick shell (Demo Drawing).',
        displayOrder: 3,
      },
    ],
  },
  {
    slug: 'solstice-concrete-pavilion',
    title: 'Solstice Concrete Pavilion',
    shortDescription:
      'Concept study exploring how cast concrete walls and narrow roof openings mark changing sunlight.',
    description: [
      'Created as an open research study on quiet spaces, this concrete pavilion pairs simple stepped walls with carefully placed roof openings.',
      'As the sun moves through the day, crisp beams of light travel slowly across the floor, turning sunlight and shadow into part of the architecture.',
      'Shown here as a conceptual architecture study.',
    ].join('\n\n'),
    category: 'Conceptual',
    location: 'Concept Study',
    year: 2025,
    isFeatured: false,
    displayOrder: 6,
    coverLocalPath: '/images/demo/prj06-cover.jpg',
    coverStorageFileName: 'cover.jpg',
    coverAltText: 'Sculptural cast-concrete pavilion monument',
    gallery: [
      {
        localPublicPath: '/images/demo/prj06-g1.jpg',
        storageFileName: 'gallery-01.jpg',
        mediaType: 'photo',
        altText: 'Monochrome study of stepped concrete stairs',
        caption: 'Stepped concrete platform and light opening (Demo Image).',
        displayOrder: 1,
      },
      {
        localPublicPath: '/images/demo/prj06-g2.jpg',
        storageFileName: 'gallery-02.jpg',
        mediaType: 'photo',
        altText: 'Concrete pavilion volume against overcast sky',
        caption: 'Cantilevered concrete canopy massing (Demo Image).',
        displayOrder: 2,
      },
      {
        localPublicPath: '/images/demo/prj06-dwg.jpg',
        storageFileName: 'drawing-01.jpg',
        mediaType: 'drawing',
        altText: 'Hand pencil sketch on white paper',
        caption: 'Early pencil study exploring sunlight angles (Demo Drawing).',
        displayOrder: 3,
      },
    ],
  },
];

export const DEMO_SLUG_SET = new Set(DEMO_PROJECTS_SEED.map((p) => p.slug));

export const DEMO_PUBLIC_PROJECTS: PublicProject[] = DEMO_PROJECTS_SEED.map((seed) => ({
  id: `demo-${seed.slug}`,
  slug: seed.slug,
  title: seed.title,
  shortDescription: seed.shortDescription,
  description: seed.description,
  category: seed.category,
  location: seed.location,
  year: String(seed.year),
  status: 'published',
  coverImagePath: seed.coverLocalPath,
  coverImageUrl: seed.coverLocalPath,
  coverAltText: seed.coverAltText,
  isFeatured: seed.isFeatured,
  displayOrder: seed.displayOrder,
  isDemo: true,
  media: seed.gallery.map((item, idx) => ({
    id: `demo-${seed.slug}-media-${idx + 1}`,
    storagePath: item.localPublicPath,
    url: item.localPublicPath,
    mediaType: item.mediaType,
    altText: item.altText,
    caption: item.caption,
    displayOrder: item.displayOrder,
  })),
}));
