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
    shortAddress: '1313 Disneyland Dr, Anaheim, CA 92802',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Disneyland+Park+1313+Disneyland+Dr+Anaheim+CA+92802',
    coordinatesLabel: '33.8121° N, 117.9190° W (Temporary Demo Pin)',
  },
  contact: {
    emailNote: 'Available via the contact form below',
    hours: 'Monday to Friday, by appointment',
  },
  social: [
    {
      label: 'Instagram',
      href: '/contact?subject=Connect%20With%20Studio&message=Hello%20RS%20Architects%2C%20I%20would%20like%20to%20connect%20with%20your%20studio%20and%20learn%20more%20about%20your%20work.',
    },
    {
      label: 'LinkedIn',
      href: '/contact?subject=Connect%20With%20Studio&message=Hello%20RS%20Architects%2C%20I%20would%20like%20to%20connect%20with%20your%20studio%20and%20learn%20more%20about%20your%20work.',
    },
  ],
} as const;
