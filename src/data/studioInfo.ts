/**
 * Centralised studio location and contact details.
 * Update these values once final studio contact details are confirmed.
 */
export const STUDIO_INFO = {
  name: 'RS Architects',
  founder: 'Roshan Shah',
  // Temporary demonstration map redirection (Disneyland Park) until the final studio location is confirmed.
  location: {
    isTemporaryDemo: true,
    label: 'Temporary Demo Map Pin: Disneyland Park, Anaheim, CA',
    shortAddress: '1313 Disneyland Dr, Anaheim, CA 92802 (Temporary Demo Location)',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Disneyland+Park+1313+Disneyland+Dr+Anaheim+CA+92802',
    coordinatesLabel: '33.8121° N, 117.9190° W (Temporary Demo Pin)',
  },
  contact: {
    emailNote: 'Available via the contact form below',
    hours: 'Monday to Friday, by appointment',
  },
  social: [
    { label: 'Instagram', href: '/contact' },
    { label: 'LinkedIn', href: '/contact' },
  ],
} as const;
