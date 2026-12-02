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
      'Architectural study for a calm family home in cast concrete and warm timber built around a shaded central garden.',
    description: [
      'Designed as a quiet retreat from a busy street, this residence sits behind a solid concrete and timber wall. Inside, rooms open out onto a shaded central garden.',
      'Wide overhanging roofs keep the afternoon sun off the glass while welcoming cool breezes through the living and dining areas. Bedrooms sit upstairs with private recessed balconies.',
      'The layout focuses on calm family living, natural cross-ventilation, and durable outdoor-indoor connections.',
    ].join('\n\n'),
    category: 'Residential',
    location: 'Private Site',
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
        caption: 'Garden side with natural stone base and wide sliding doors.',
        displayOrder: 1,
      },
      {
        localPublicPath: '/images/demo/prj01-g2.jpg',
        storageFileName: 'gallery-02.jpg',
        mediaType: 'photo',
        altText: 'Concrete entry steps leading to a sheltered front doorway',
        caption: 'Sheltered entry steps and concrete wall detail.',
        displayOrder: 2,
      },
      {
        localPublicPath: '/images/demo/prj01-dwg.jpg',
        storageFileName: 'drawing-01.jpg',
        mediaType: 'drawing',
        altText: 'Architectural facade drawing showing window alignment',
        caption: 'Front elevation drawing showing window rhythm and proportions.',
        displayOrder: 3,
      },
    ],
  },
  {
    slug: 'ridge-stone-villa',
    title: 'Ridge Stone Villa',
    shortDescription:
      'Hillside residence composed of natural stone walls, reflecting water courts, and shaded decks.',
    description: [
      'Set along a gentle hillside, this residence follows the natural slope of the land instead of flattening it. Three stone and plaster blocks step down the ridge to frame wide outdoor views.',
      'At dusk, soft warm lighting washes across the rough stone walls and timber ceilings, linking the indoor lounge smoothly to the water court and garden deck.',
      'Natural ventilation paths and recessed shaded verandas soften western sun across each terraced level.',
    ].join('\n\n'),
    category: 'Luxury Residence',
    location: 'Hillside Plot',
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
        caption: 'Main water court cooling the afternoon breeze.',
        displayOrder: 1,
      },
      {
        localPublicPath: '/images/demo/prj02-g2.jpg',
        storageFileName: 'gallery-02.jpg',
        mediaType: 'photo',
        altText: 'Two-story home with pool and timber pergola',
        caption: 'Shaded timber deck overlooking the terrace.',
        displayOrder: 2,
      },
      {
        localPublicPath: '/images/demo/prj02-dwg.jpg',
        storageFileName: 'drawing-01.jpg',
        mediaType: 'drawing',
        altText: 'Printed site and floor plans on a studio desk',
        caption: 'Site plan and level coordination sheets.',
        displayOrder: 3,
      },
    ],
  },
  {
    slug: 'basalt-quarter-offices',
    title: 'Basalt Quarter Offices',
    shortDescription:
      'Mid-rise workplace with shaded concrete fins, deep window bays, and open sky terraces.',
    description: [
      'Planned for a collaborative design team, this workplace replaces sealed glass walls with deep concrete fins that block harsh sunlight while bringing soft daylight inside.',
      'Every second floor includes a planted outdoor terrace where teams can step outside for fresh air or informal meetings.',
      'Structural bays keep workrooms column-free while warm interior timber acoustic linings calm room sound.',
    ].join('\n\n'),
    category: 'Commercial',
    location: 'Urban District',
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
        caption: 'Deep window bays designed to shade workspace interiors.',
        displayOrder: 1,
      },
      {
        localPublicPath: '/images/demo/prj03-g2.jpg',
        storageFileName: 'gallery-02.jpg',
        mediaType: 'photo',
        altText: 'Sharp concrete architectural corner against a clear sky',
        caption: 'Clean concrete corner and cladding joints.',
        displayOrder: 2,
      },
      {
        localPublicPath: '/images/demo/prj03-dwg.jpg',
        storageFileName: 'drawing-01.jpg',
        mediaType: 'drawing',
        altText: 'Multi-storey building elevation drawing',
        caption: 'Multi-storey structural grid and facade drawing.',
        displayOrder: 3,
      },
    ],
  },
  {
    slug: 'lime-plaster-gallery-house',
    title: 'Lime Plaster Gallery House',
    shortDescription:
      'Quiet residential interior using lime-washed walls, slatted wood screens, and soft natural light.',
    description: [
      'Designed around a private collection, the interior treats hallways as calm gallery corridors where daylight brings out the gentle texture of hand-finished plaster.',
      'Custom timber screens divide the dining room and library softly, keeping the space feeling open while adding privacy.',
      'Mineral stone flooring and restrained bronze ironmongery unite living zones seamlessly.',
    ].join('\n\n'),
    category: 'Interior',
    location: 'Townhouse Site',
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
        caption: 'Custom timber screen and staircase railing detail.',
        displayOrder: 1,
      },
      {
        localPublicPath: '/images/demo/prj04-g2.jpg',
        storageFileName: 'gallery-02.jpg',
        mediaType: 'photo',
        altText: 'Sunlight streaming across textured interior plaster walls',
        caption: 'Afternoon sunlight grazing textured plaster walls.',
        displayOrder: 2,
      },
      {
        localPublicPath: '/images/demo/prj04-dwg.jpg',
        storageFileName: 'drawing-01.jpg',
        mediaType: 'drawing',
        altText: 'Interior blueprints with drafting tools',
        caption: 'Joinery and interior wall elevation plans.',
        displayOrder: 3,
      },
    ],
  },
  {
    slug: 'old-foundry-brick-atelier',
    title: 'Old Foundry Brick Atelier',
    shortDescription:
      'Adaptive reuse turning a historic brick warehouse into a daylight studio with a sculptural stair.',
    description: [
      'Rather than covering up the character of the old brick building, this renovation repairs and celebrates the weathered masonry while adding a crisp modern staircase.',
      'Roof skylights bring steady daylight down onto the brick walls, blending historical craft with a clean, practical workspace.',
      'Exposed steel ties and raw lime mortar joints preserve the industrial memory of the shell.',
    ].join('\n\n'),
    category: 'Renovation',
    location: 'Heritage District',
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
        caption: 'Cleared warehouse volume ready for studio fit-out.',
        displayOrder: 1,
      },
      {
        localPublicPath: '/images/demo/prj05-g2.jpg',
        storageFileName: 'gallery-02.jpg',
        mediaType: 'photo',
        altText: 'Close-up of weathered red brick wall with plaster patches',
        caption: 'Preserved original brickwork and lime mortar finish.',
        displayOrder: 2,
      },
      {
        localPublicPath: '/images/demo/prj05-dwg.jpg',
        storageFileName: 'drawing-01.jpg',
        mediaType: 'drawing',
        altText: 'Architect sketching floor plan revisions on paper',
        caption: 'Plan study for inserting new stairs inside the brick shell.',
        displayOrder: 3,
      },
    ],
  },
  {
    slug: 'solstice-concrete-pavilion',
    title: 'Solstice Concrete Pavilion',
    shortDescription:
      'Architectural pavilion exploring cast concrete walls and narrow roof openings that track changing sunlight.',
    description: [
      'Designed as an open research pavilion for quiet reflection, stepped concrete walls meet carefully aligned sky apertures.',
      'As the sun moves through the day, crisp beams of light travel slowly across the floor, turning daylight and shadow into material presence.',
      'Honed aggregate finishes frame seasonal views toward surrounding landscape.',
    ].join('\n\n'),
    category: 'Conceptual',
    location: 'Garden Pavilion',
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
        caption: 'Stepped concrete platform and light opening.',
        displayOrder: 1,
      },
      {
        localPublicPath: '/images/demo/prj06-g2.jpg',
        storageFileName: 'gallery-02.jpg',
        mediaType: 'photo',
        altText: 'Concrete pavilion volume against overcast sky',
        caption: 'Cantilevered concrete canopy massing.',
        displayOrder: 2,
      },
      {
        localPublicPath: '/images/demo/prj06-dwg.jpg',
        storageFileName: 'drawing-01.jpg',
        mediaType: 'drawing',
        altText: 'Hand pencil sketch on white paper',
        caption: 'Early pencil study exploring sunlight angles.',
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
