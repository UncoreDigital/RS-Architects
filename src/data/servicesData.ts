export interface ServiceItem {
  number: string;
  title: string;
  slug: string;
  summary: string;
  scope: string[];
  image: string;
  imageAlt: string;
  inquiryType: string;
}

export const STUDIO_SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'Architectural Design',
    slug: 'architectural-design',
    summary:
      'Complete architectural direction from first site walk and hand sketches through proportion studies, spatial planning, and built detail.',
    scope: ['Concept sketches & massing', 'Climate & daylight study', 'Material direction'],
    image: '/images/demo/prj01-cover.jpg',
    imageAlt: 'Modern architectural courtyard house in concrete, stone, and timber (Demo Image)',
    inquiryType: 'Residential Architecture',
  },
  {
    number: '02',
    title: 'Residential Architecture',
    slug: 'residential-architecture',
    summary:
      'Private residences and family houses tailored around daily routines, natural cross-ventilation, quiet courtyards, and enduring materials.',
    scope: ['Custom family homes', 'Courtyard & passive cooling', 'Private sanctuary planning'],
    image: '/images/demo/prj02-cover.jpg',
    imageAlt: 'Quiet plaster and warm timber residential pavilion with soft daylight (Demo Image)',
    inquiryType: 'Residential Architecture',
  },
  {
    number: '03',
    title: 'Commercial Architecture',
    slug: 'commercial-architecture',
    summary:
      'Workplaces, studios, galleries, and commercial spaces shaped for spatial clarity, daylight comfort, and understated material presence.',
    scope: ['Studio & office buildings', 'Cultural & public rooms', 'Circulation & acoustic balance'],
    image: '/images/demo/prj03-cover.jpg',
    imageAlt: 'Commercial architectural volume with rhythmic structural bays and warm stone (Demo Image)',
    inquiryType: 'Commercial Architecture',
  },
  {
    number: '04',
    title: 'Interior Design',
    slug: 'interior-design',
    summary:
      'Cohesive interior architecture uniting room proportions, bespoke millwork, tactile lime plaster, stone finishes, and calm ambient lighting.',
    scope: ['Room layout & flow', 'Custom woodwork & joinery', 'Finishes & lighting schedules'],
    image: '/images/demo/prj04-cover.jpg',
    imageAlt: 'Warm minimal interior room featuring textured lime plaster and bespoke timber joinery (Demo Image)',
    inquiryType: 'Interior Design',
  },
  {
    number: '05',
    title: 'Space & Site Planning',
    slug: 'space-and-site-planning',
    summary:
      'Early-stage feasibility and site organization balancing sun angles, prevailing breeze, building footprint, and landscape relationships.',
    scope: ['Site feasibility checks', 'Sun & wind orientation', 'Plot layout & phasing'],
    image: '/images/demo/prj01-dwg.jpg',
    imageAlt: 'Architectural site and spatial floor plan drawing sheet (Demo Image)',
    inquiryType: 'Design Consultation',
  },
  {
    number: '06',
    title: 'Renovation',
    slug: 'renovation',
    summary:
      'Careful refurbishment and spatial transformation of existing houses and workspaces, improving light, circulation, and surface craft.',
    scope: ['Structural reconfiguration', 'Daylight & opening upgrades', 'Material renewal'],
    image: '/images/demo/prj05-cover.jpg',
    imageAlt: 'Restored architectural interior blending raw masonry and warm timber detailing (Demo Image)',
    inquiryType: 'Renovation',
  },
  {
    number: '07',
    title: 'Design Consultation',
    slug: 'design-consultation',
    summary:
      'Focused advisory sessions covering plot evaluation, initial layout review, material selection, and practical project roadmaps.',
    scope: ['Site & brief review', 'Layout critique & options', 'Material palette guidance'],
    image: '/images/demo/studio-atelier.jpg',
    imageAlt: 'Architect studying a physical architectural scale model at the studio desk (Demo Image)',
    inquiryType: 'Design Consultation',
  },
  {
    number: '08',
    title: 'Project Development & Coordination',
    slug: 'project-development-coordination',
    summary:
      'Working drawings, material sampling, engineering coordination, and regular site reviews to help construction stay faithful to design intent.',
    scope: ['Technical drawing sets', 'Consultant coordination', 'Periodic site visits'],
    image: '/images/demo/prj02-dwg.jpg',
    imageAlt: 'Detailed architectural elevation and section technical drawing (Demo Image)',
    inquiryType: 'Residential Architecture',
  },
];
