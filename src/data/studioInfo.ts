const STUDIO_ADDRESS = 'Shivam Monvera, PRL Colony, Bodakdev, Ahmedabad, Gujarat 380059';
const STUDIO_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STUDIO_ADDRESS)}`;

/**
 * Centralised studio location and contact details.
 */
export const STUDIO_INFO = {
  name: 'RS Architects',
  founder: 'Roshan Shah',
  location: {
    isTemporaryDemo: false,
    shortAddress: STUDIO_ADDRESS,
    mapUrl: STUDIO_MAPS_URL,
  },
  contact: {
    phoneDisplay: '+91 96389 50936',
    phoneHref: 'tel:+919638950936',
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
