export interface FaqItem {
  id: string;
  code: string;
  question: string;
  answer: string;
  detailNote: string;
}

export interface FaqCategory {
  id: string;
  number: string;
  sheetRef: string;
  title: string;
  shortDesc: string;
  coordinates: string;
  items: FaqItem[];
}

export const FAQ_CATEGORIES: FaqCategory[] = [
  {
    id: 'general',
    number: '01',
    sheetRef: 'SHEET A-01',
    title: 'General',
    shortDesc: 'How RS Architects works, project focus, and practice background.',
    coordinates: 'SEC 01 / PRACTICE',
    items: [
      {
        id: 'gen-1',
        code: '01.1',
        question: 'Who leads projects at RS Architects?',
        answer:
          'RS Architects is led by Principal Architect Roshan Shah. Each commission receives direct studio involvement from early spatial sketches and site evaluation through technical drawings and material direction.',
        detailNote: 'Leadership & Studio Focus',
      },
      {
        id: 'gen-2',
        code: '01.2',
        question: 'What defines the design philosophy of the studio?',
        answer:
          'Our work prioritizes daylight, natural cross-ventilation, calm proportions, and honest materials such as concrete, lime plaster, stone, timber, and warm metal accents, shaped closely around how people actually use each space.',
        detailNote: 'Spatial & Material Approach',
      },
      {
        id: 'gen-3',
        code: '01.3',
        question: 'Which locations does RS Architects work in?',
        answer:
          'Location suitability depends on project scope, site requirements, and level of on-site coordination required. Please reach out with your site city or neighbourhood so we can confirm availability for your location.',
        detailNote: 'Geography & Site Scope',
      },
    ],
  },
  {
    id: 'services',
    number: '02',
    sheetRef: 'SHEET A-02',
    title: 'Services',
    shortDesc: 'Architectural design, interiors, site planning, renovations, and coordination.',
    coordinates: 'SEC 02 / CAPABILITIES',
    items: [
      {
        id: 'srv-1',
        code: '02.1',
        question: 'What core services does RS Architects offer?',
        answer:
          'We provide Architectural Design, Residential Architecture, Commercial Architecture, Interior Design, Space and Site Planning, Renovation, Design Consultation, and Project Development and Coordination.',
        detailNote: 'Multidisciplinary Scope',
      },
      {
        id: 'srv-2',
        code: '02.2',
        question: 'Can I engage the studio for interior design or renovation alone?',
        answer:
          'Yes. While many projects combine architecture and interiors together, we also work on standalone interior architecture, custom joinery, finish selection, and thoughtful renovations of existing houses or workplaces.',
        detailNote: 'Standalone Scope',
      },
      {
        id: 'srv-3',
        code: '02.3',
        question: 'Do you offer early-stage site planning or design consultation?',
        answer:
          'Yes. Clients often speak with us early on to test plot layouts, daylight orientation, renovation possibilities, or project feasibility before moving into full architectural drawings.',
        detailNote: 'Advisory & Feasibility',
      },
      {
        id: 'srv-4',
        code: '02.4',
        question: 'How are architectural fees structured?',
        answer:
          'Fees depend on project typology, built area, design complexity, and level of site involvement. Share basic details about your project via the contact form so the studio can outline an appropriate proposal.',
        detailNote: 'Project Proposals',
      },
    ],
  },
  {
    id: 'projects',
    number: '03',
    sheetRef: 'SHEET A-03',
    title: 'Projects',
    shortDesc: 'Residential homes, commercial workplaces, concept studies, and scale.',
    coordinates: 'SEC 03 / TYPOLOGIES',
    items: [
      {
        id: 'prj-1',
        code: '03.1',
        question: 'What kinds of residential projects do you take on?',
        answer:
          'We design private family houses, courtyard residences, hillside homes, custom villas, and comprehensive residential renovations tailored to individual plot constraints and daily living habits.',
        detailNote: 'Residential Work',
      },
      {
        id: 'prj-2',
        code: '03.2',
        question: 'Do you design commercial and workplace environments?',
        answer:
          'Yes. Alongside private homes, we design workspaces, design studios, galleries, and commercial interiors built around clear circulation, balanced acoustics, and natural light.',
        detailNote: 'Commercial & Workspaces',
      },
      {
        id: 'prj-3',
        code: '03.3',
        question: 'Are the projects shown in the online portfolio all built works?',
        answer:
          'Projects currently marked as Concept Study in the portfolio are demonstration studies illustrating how the studio thinks about form, materials, light, and spatial planning. Real built documentation and updates are published through the studio CMS as completed.',
        detailNote: 'Portfolio Transparency',
      },
    ],
  },
  {
    id: 'process',
    number: '04',
    sheetRef: 'SHEET A-04',
    title: 'Design Process',
    shortDesc: 'Stages from initial briefing and hand sketches to construction drawings.',
    coordinates: 'SEC 04 / METHODOLOGY',
    items: [
      {
        id: 'prc-1',
        code: '04.1',
        question: 'What are the typical stages of a project with RS Architects?',
        answer:
          'Projects generally move through three core stages: listening and site study, conceptual layout and spatial design development, and technical construction drawings alongside periodic site coordination.',
        detailNote: 'Working Stages',
      },
      {
        id: 'prc-2',
        code: '04.2',
        question: 'How long does the architectural design phase usually take?',
        answer:
          'Timelines vary significantly depending on project scale, site conditions, brief complexity, and decision pace. Once we review your brief, the studio provides a realistic schedule tailored to your project.',
        detailNote: 'Project Scheduling',
      },
      {
        id: 'prc-3',
        code: '04.3',
        question: 'How do you approach structural engineers, contractors, and local approvals?',
        answer:
          'We coordinate working drawings closely with structural, services, and specialist consultants so intent stays clear on site. Applicable regulatory requirements and contractor engagements are reviewed per project context, contact the studio to discuss specifics.',
        detailNote: 'Coordination & Site Support',
      },
      {
        id: 'prc-4',
        code: '04.4',
        question: 'Are physical models or drawings used during design development?',
        answer:
          'Yes. Alongside digital plans and sections, hand sketches, spatial diagrams, and material studies help clients understand room proportions, daylight, and material junctions clearly before construction begins.',
        detailNote: 'Design Communication',
      },
    ],
  },
  {
    id: 'contact',
    number: '05',
    sheetRef: 'SHEET A-05',
    title: 'Contact and Consultation',
    shortDesc: 'How to start a project enquiry, what details to prepare, and consultation hours.',
    coordinates: 'SEC 05 / ENQUIRIES',
    items: [
      {
        id: 'cnt-1',
        code: '05.1',
        question: 'What details help when submitting a project enquiry?',
        answer:
          'Sharing your project type (new home, workplace, interior, or renovation), site city or neighbourhood, approximate size if known, and rough timeline gives the studio helpful context for an initial conversation.',
        detailNote: 'Preparing Your Brief',
      },
      {
        id: 'cnt-2',
        code: '05.2',
        question: 'When is the studio open for consultations?',
        answer:
          'Consultations take place Monday to Friday by appointment. After submitting a message through the contact form, the studio reviews your project notes and replies directly.',
        detailNote: 'Appointment Schedule',
      },
      {
        id: 'cnt-3',
        code: '05.3',
        question: 'Can we arrange a consultation if our plot or brief is still at an early stage?',
        answer:
          'Yes. Early conversations often prevent costly layout missteps later. Even if you are still assessing a plot or comparing renovation against rebuilding, reach out via the enquiry page.',
        detailNote: 'Early Discussions',
      },
    ],
  },
];
