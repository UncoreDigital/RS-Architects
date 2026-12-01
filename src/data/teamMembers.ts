export interface TeamMember {
  number: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  imageAlt: string;
}

/**
 * Demonstration team member profiles for RS Architects.
 * Replace names, roles, descriptions, and portraits here once final studio profiles are confirmed.
 */
export const STUDIO_TEAM_MEMBERS: TeamMember[] = [
  {
    number: '01',
    name: 'Aarav Mehta',
    role: 'Senior Architect',
    bio: 'Focuses on architectural planning, spatial design and developing thoughtful design concepts.',
    image: '/images/demo/studio-atelier.jpg',
    imageAlt: 'Architect working with physical architectural models and plans at a studio desk',
  },
  {
    number: '02',
    name: 'Mira Desai',
    role: 'Interior Designer',
    bio: 'Works on material selection, interior detailing and creating cohesive interior spaces.',
    image: '/images/demo/prj04-cover.jpg',
    imageAlt: 'Interior architecture workspace highlighting warm timber joinery and lime plaster finishes',
  },
  {
    number: '03',
    name: 'Kabir Shah',
    role: 'Design Architect',
    bio: 'Contributes to design development, architectural drawings and visual presentations.',
    image: '/images/demo/prj03-cover.jpg',
    imageAlt: 'Studio workplace environment with structured timber bays and natural daylight',
  },
  {
    number: '04',
    name: 'Anaya Patel',
    role: 'Project Coordinator',
    bio: 'Supports project coordination, documentation and communication throughout the design process.',
    image: '/images/demo/prj05-cover.jpg',
    imageAlt: 'Collaborative architecture studio room blending masonry, steel details and daylight',
  },
];
