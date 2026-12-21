export const site = {
  name: 'Geology Concepts',
  shortName: 'GeoCon',
  url: 'https://geologyconcepts.com',
  lms: 'https://learn.geologyconcepts.com',
  lmsStore: 'https://learn.geologyconcepts.com/courseStore',
  tagline: 'Concepts. Clarity. Confidence.',
  promise: "We don't promise AIRs. We promise Concepts.",
  description:
    'Geology Concepts is India’s concept-first coaching for IIT-JAM Geology, GATE Geology, CSIR-NET Earth Science, UPSC CGSE and BARC OCES, founded by IISER Kolkata alumni. Live classes, recorded courses, test series and toppers every year.',
  email: 'contact@geologyconcepts.com',
  // TODO(confirm): two numbers seen publicly. Facebook lists this one.
  phone: '+91 88282 27737',
  phoneHref: 'tel:+918828227737',
  whatsapp: 'https://wa.me/918828227737',
  city: 'Pune',
  region: 'Maharashtra',
  postalCode: '411061',
  country: 'IN',
  foundingYear: 2018,
  social: {
    youtube: 'https://www.youtube.com/channel/UCP-LCZDx0qNbt1JQF-HRXxQ',
    instagram: 'https://www.instagram.com/geology_concepts/',
    facebook: 'https://www.facebook.com/geologyconcepts',
    telegram: 'https://t.me/geocon',
  },
} as const;

export const nav = [
  { label: 'Courses', href: '/courses/' },
  { label: 'Results', href: '/results/' },
  { label: 'Geo Lab', href: '/geo-lab/' },
  { label: 'Daily Quiz', href: '/daily-quiz/' },
  { label: 'Atlas', href: '/atlas/' },
  { label: 'About', href: '/about/' },
];
