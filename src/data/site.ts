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
  email: 'admin@geologyconcepts.com',
  // Confirmed by the owner on 2026-12-22.
  phone: '+91 88282 27737',
  phoneHref: 'tel:+918828227737',
  whatsapp: 'https://wa.me/918828227737',
  /** Every "free demo / join" button opens WhatsApp with this message ready to send. */
  whatsappDemo: 'https://wa.me/918828227737?text=' + encodeURIComponent(
    "Hi Geology Concepts! I want to join the classes or the free 5-day demo. Ready to dig deep and crack my exam, one concept at a time. Please share the details."),
  lmsLogin: 'https://learn.geologyconcepts.com/auth/signin',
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

/** Official exam websites, used in the footer. Update each year when the organising institute changes. */
export const officialExamSites = [
  { label: 'IIT-JAM (official site)', href: 'https://jam.iitkgp.ac.in/' },
  { label: 'GATE (official site)', href: 'https://gate2027.iitm.ac.in/' },
  { label: 'CSIR-NET (official site)', href: 'https://csirnet.nta.ac.in/' },
  { label: 'UPSC CGSE (official site)', href: 'https://upsc.gov.in/' },
  { label: 'BARC OCES (official site)', href: 'https://www.barconlineexam.com/' },
];

export const nav = [
  { label: 'Courses', href: '/courses/' },
  { label: 'Results', href: '/results/' },
  { label: 'Geo Lab', href: '/geo-lab/' },
  { label: 'Daily Quiz', href: '/daily-quiz/' },
  { label: 'Atlas', href: '/atlas/' },
  { label: 'About', href: '/about/' },
];
