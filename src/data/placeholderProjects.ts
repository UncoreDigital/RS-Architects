export type ProjectCategory = 'Residential' | 'Cultural' | 'Workspace' | 'Interior';

export type VisualVariant = 'pavilion' | 'courtyard' | 'section' | 'atelier' | 'portrait';
export type VisualTone = 'stone' | 'charcoal' | 'plaster';
export type VisualRatio = '16 / 10' | '4 / 5' | '4 / 3' | '3 / 4' | '1 / 1';

export interface ProjectDrawing {
  title: string;
  sheetRef: string;
  scale: string;
  variant: VisualVariant;
  notes: string;
}

export interface ProjectGalleryItem {
  caption: string;
  specCode: string;
  variant: VisualVariant;
  ratio: VisualRatio;
  tone: VisualTone;
}

export interface PlaceholderProject {
  slug: string;
  index: string;
  title: string;
  category: ProjectCategory;
  location: string;
  year: string;
  area: string;
  status: string;
  featured: boolean;
  heroVariant: VisualVariant;
  heroTone: VisualTone;
  cardRatio: VisualRatio;
  specCode: string;
  mediaLabel: string;
  summary: string;
  overview: string[];
  materials: string[];
  drawings: ProjectDrawing[];
  gallery: ProjectGalleryItem[];
}

export const PROJECT_CATEGORIES: readonly ('All' | ProjectCategory)[] = [
  'All',
  'Residential',
  'Cultural',
  'Workspace',
  'Interior',
];

export const PLACEHOLDER_PROJECTS: PlaceholderProject[] = [
  {
    slug: 'placeholder-pavilion-study',
    index: '01',
    title: '[Placeholder Project 01 — Cantilevered Pavilion Study]',
    category: 'Residential',
    location: '[Location Placeholder]',
    year: '[Year]',
    area: '[Area Placeholder]',
    status: '[Status Placeholder]',
    featured: true,
    heroVariant: 'pavilion',
    heroTone: 'charcoal',
    cardRatio: '16 / 10',
    specCode: 'PRJ—01 // PLACEHOLDER',
    mediaLabel: 'Lead Architectural Photography / Render [Placeholder]',
    summary:
      'Placeholder project summary: A spatial composition exploring deep overhanging planes, filtered courtyard daylight, and raw mineral finishes.',
    overview: [
      '[Placeholder Overview Paragraph 1] This entry reserves space for a primary residential commission by RS Architects. Once live Supabase project data is connected in Stage 3, this narrative will describe the site topography, climate orientation, and structural concept.',
      '[Placeholder Overview Paragraph 2] The architectural study contrasts heavy cast-in-situ concrete roof planes against recessed glazing, weathered plaster surfaces, and selective oxidised-steel thresholds to calibrate heat gain and natural light.',
    ],
    materials: [
      '[Board-Formed Concrete Placeholder]',
      '[Oxidised Steel Fin Placeholder]',
      '[Hand-Trowelled Lime Plaster Placeholder]',
      '[Natural Stone Flooring Placeholder]',
    ],
    drawings: [
      {
        title: '[Longitudinal Section A-A — Placeholder]',
        sheetRef: 'DWG // A-201',
        scale: '1 : 100',
        variant: 'section',
        notes: 'Illustrates cantilevered roof slab overhang, courtyard light well, and plinth elevation.',
      },
      {
        title: '[Ground Plan & Datum Grid — Placeholder]',
        sheetRef: 'DWG // A-101',
        scale: '1 : 150',
        variant: 'atelier',
        notes: 'Shows sequence from arrival court through shaded veranda into primary living volume.',
      },
    ],
    gallery: [
      {
        caption: 'South-west elevation and cantilevered overhang study [Placeholder]',
        specCode: 'IMG // 01-A',
        variant: 'pavilion',
        ratio: '16 / 10',
        tone: 'charcoal',
      },
      {
        caption: 'Threshold corridor and shadow modulation [Placeholder]',
        specCode: 'IMG // 01-B',
        variant: 'courtyard',
        ratio: '4 / 5',
        tone: 'stone',
      },
      {
        caption: 'Material junction detail [Placeholder]',
        specCode: 'IMG // 01-C',
        variant: 'atelier',
        ratio: '4 / 3',
        tone: 'plaster',
      },
    ],
  },
  {
    slug: 'placeholder-courtyard-threshold',
    index: '02',
    title: '[Placeholder Project 02 — Courtyard Threshold]',
    category: 'Cultural',
    location: '[Location Placeholder]',
    year: '[Year]',
    area: '[Area Placeholder]',
    status: '[Status Placeholder]',
    featured: true,
    heroVariant: 'courtyard',
    heroTone: 'charcoal',
    cardRatio: '4 / 5',
    specCode: 'PRJ—02 // PLACEHOLDER',
    mediaLabel: 'Spatial Perspective Study [Placeholder]',
    summary:
      'Placeholder study focusing on monolithic walls, quiet shadow corridors, and oxidised steel entry reveals.',
    overview: [
      '[Placeholder Overview Paragraph 1] Reserved for a cultural or gallery commission exploring stillness, axial progression, and tactile enclosure.',
      '[Placeholder Overview Paragraph 2] High perimeter walls frame sky apertures while protecting interior exhibition volumes from direct glare.',
    ],
    materials: [
      '[Textured Mineral Plaster Placeholder]',
      '[Corten Threshold Frame Placeholder]',
      '[Honed Basalt Plinth Placeholder]',
    ],
    drawings: [
      {
        title: '[Courtyard Elevation & Light Study — Placeholder]',
        sheetRef: 'DWG // B-204',
        scale: '1 : 50',
        variant: 'section',
        notes: 'Documents clerestory baffle geometry and seasonal solar angles.',
      },
      {
        title: '[Circulation Sequence Plan — Placeholder]',
        sheetRef: 'DWG // B-102',
        scale: '1 : 100',
        variant: 'atelier',
        notes: 'Maps compression and release between entry passage and open court.',
      },
    ],
    gallery: [
      {
        caption: 'Central courtyard light study [Placeholder]',
        specCode: 'IMG // 02-A',
        variant: 'courtyard',
        ratio: '4 / 5',
        tone: 'charcoal',
      },
      {
        caption: 'Gallery section proportion [Placeholder]',
        specCode: 'IMG // 02-B',
        variant: 'section',
        ratio: '4 / 3',
        tone: 'plaster',
      },
    ],
  },
  {
    slug: 'placeholder-section-daylight',
    index: '03',
    title: '[Placeholder Project 03 — Section & Daylight Study]',
    category: 'Workspace',
    location: '[Location Placeholder]',
    year: '[Year]',
    area: '[Area Placeholder]',
    status: '[Status Placeholder]',
    featured: true,
    heroVariant: 'section',
    heroTone: 'plaster',
    cardRatio: '4 / 3',
    specCode: 'PRJ—03 // DRAWING',
    mediaLabel: 'Cross-Section Architectural Drawing [Placeholder]',
    summary:
      'Placeholder architectural section drawing illustrating stepped volume transitions and clerestory ventilation.',
    overview: [
      '[Placeholder Overview Paragraph 1] Reserved for a studio or commercial workspace project organised around passive cross-ventilation and north-facing studio light.',
      '[Placeholder Overview Paragraph 2] Stepped mezzanines foster visual connection across collaborative tables while retaining acoustic calm.',
    ],
    materials: [
      '[Exposed Concrete Slab Placeholder]',
      '[Acoustic Timber Baffles Placeholder]',
      '[Brushed Steel Stair Stringer Placeholder]',
    ],
    drawings: [
      {
        title: '[Transverse Section & Ventilation Path — Placeholder]',
        sheetRef: 'DWG // C-301',
        scale: '1 : 75',
        variant: 'section',
        notes: 'Highlights stack-effect airflow through stepped roof monitors.',
      },
    ],
    gallery: [
      {
        caption: 'Workspace double-height studio volume [Placeholder]',
        specCode: 'IMG // 03-A',
        variant: 'pavilion',
        ratio: '16 / 10',
        tone: 'stone',
      },
      {
        caption: 'Mezzanine structural grid study [Placeholder]',
        specCode: 'IMG // 03-B',
        variant: 'atelier',
        ratio: '4 / 5',
        tone: 'plaster',
      },
    ],
  },
  {
    slug: 'placeholder-plaster-atelier',
    index: '04',
    title: '[Placeholder Project 04 — Material & Plaster Atelier]',
    category: 'Interior',
    location: '[Location Placeholder]',
    year: '[Year]',
    area: '[Area Placeholder]',
    status: '[Status Placeholder]',
    featured: true,
    heroVariant: 'atelier',
    heroTone: 'stone',
    cardRatio: '4 / 5',
    specCode: 'PRJ—04 // MATERIAL',
    mediaLabel: 'Material Detail & Elevation [Placeholder]',
    summary:
      'Placeholder interior study pairing hand-trowelled lime plaster surfaces with bespoke timber joinery.',
    overview: [
      '[Placeholder Overview Paragraph 1] Reserved for an interior architecture commission centered on craftsmanship, surface patina, and custom joinery.',
      '[Placeholder Overview Paragraph 2] Built-in storage walls conceal services cleanly so daylight grazes unbroken mineral surfaces.',
    ],
    materials: [
      '[Pigmented Lime Plaster Placeholder]',
      '[Kiln-Seasoned Timber Joinery Placeholder]',
      '[Patina Brass Hardware Placeholder]',
    ],
    drawings: [
      {
        title: '[Interior Wall Elevation & Joinery Detail — Placeholder]',
        sheetRef: 'DWG // D-401',
        scale: '1 : 25',
        variant: 'atelier',
        notes: 'Details shadow-gap skirtings and recessed ceiling track reveals.',
      },
    ],
    gallery: [
      {
        caption: 'Material palette composition [Placeholder]',
        specCode: 'IMG // 04-A',
        variant: 'atelier',
        ratio: '4 / 5',
        tone: 'stone',
      },
      {
        caption: 'Interior threshold elevation [Placeholder]',
        specCode: 'IMG // 04-B',
        variant: 'section',
        ratio: '4 / 3',
        tone: 'plaster',
      },
    ],
  },
  {
    slug: 'placeholder-monolith-residence',
    index: '05',
    title: '[Placeholder Project 05 — Monolith Courtyard House]',
    category: 'Residential',
    location: '[Location Placeholder]',
    year: '[Year]',
    area: '[Area Placeholder]',
    status: '[Status Placeholder]',
    featured: false,
    heroVariant: 'pavilion',
    heroTone: 'stone',
    cardRatio: '4 / 3',
    specCode: 'PRJ—05 // PLACEHOLDER',
    mediaLabel: 'Exterior Plinth & Massing Study [Placeholder]',
    summary:
      'Placeholder residential study organised around an internal garden court, shaded verandas, and tactile masonry.',
    overview: [
      '[Placeholder Overview Paragraph 1] Reserved for a multi-generational house anchored by an inward-looking garden court.',
      '[Placeholder Overview Paragraph 2] Deep stone plinths and recessed timber shutters mediate between humid monsoon seasons and dry summer light.',
    ],
    materials: [
      '[Exposed Masonry Placeholder]',
      '[Seasoned Teak Louvres Placeholder]',
      '[Lime-Washed Render Placeholder]',
    ],
    drawings: [
      {
        title: '[Site & Garden Axis Plan — Placeholder]',
        sheetRef: 'DWG // E-101',
        scale: '1 : 200',
        variant: 'pavilion',
        notes: 'Positions sleeping quarters along shaded perimeter and living pavilion at garden edge.',
      },
    ],
    gallery: [
      {
        caption: 'Garden facade & shutter rhythm [Placeholder]',
        specCode: 'IMG // 05-A',
        variant: 'pavilion',
        ratio: '16 / 10',
        tone: 'charcoal',
      },
    ],
  },
  {
    slug: 'placeholder-timber-studio',
    index: '06',
    title: '[Placeholder Project 06 — Design Studio Annex]',
    category: 'Workspace',
    location: '[Location Placeholder]',
    year: '[Year]',
    area: '[Area Placeholder]',
    status: '[Status Placeholder]',
    featured: false,
    heroVariant: 'courtyard',
    heroTone: 'plaster',
    cardRatio: '4 / 3',
    specCode: 'PRJ—06 // PLACEHOLDER',
    mediaLabel: 'Studio Interior & Light Study [Placeholder]',
    summary:
      'Placeholder workspace intervention inserting a quiet timber-and-steel mezzanine inside an existing shell.',
    overview: [
      '[Placeholder Overview Paragraph 1] Reserved for an adaptive-reuse workspace commission preserving existing masonry walls.',
      '[Placeholder Overview Paragraph 2] A lightweight steel frame stands clear of the heritage perimeter, letting old and new construction read distinctly.',
    ],
    materials: [
      '[Reclaimed Brick Shell Placeholder]',
      '[Darkened Structural Steel Placeholder]',
      '[Birch Plywood Worktops Placeholder]',
    ],
    drawings: [
      {
        title: '[Adaptive Insert Section — Placeholder]',
        sheetRef: 'DWG // F-202',
        scale: '1 : 50',
        variant: 'section',
        notes: 'Shows independent steel columns resting on isolated pad footings.',
      },
    ],
    gallery: [
      {
        caption: 'Existing shell & new steel frame junction [Placeholder]',
        specCode: 'IMG // 06-A',
        variant: 'atelier',
        ratio: '4 / 5',
        tone: 'stone',
      },
    ],
  },
];

export function getProjectBySlug(slug: string): PlaceholderProject | undefined {
  return PLACEHOLDER_PROJECTS.find((project) => project.slug === slug);
}

export function getAdjacentProjects(slug: string) {
  const idx = PLACEHOLDER_PROJECTS.findIndex((p) => p.slug === slug);
  if (idx === -1) return { prev: undefined, next: undefined };
  const prev = idx > 0 ? PLACEHOLDER_PROJECTS[idx - 1] : undefined;
  const next = idx < PLACEHOLDER_PROJECTS.length - 1 ? PLACEHOLDER_PROJECTS[idx + 1] : undefined;
  return { prev, next };
}
