import { site } from '@/data/site';
import { faculty } from '@/data/faculty';

export const orgId = `${site.url}/#organization`;

export function organizationSchema() {
  return {
    '@type': ['EducationalOrganization', 'LocalBusiness'],
    '@id': orgId,
    name: site.name,
    alternateName: ['GeoCon', 'Geology Concept'],
    url: site.url + '/',
    logo: `${site.url}/brand-mark.svg`,
    image: `${site.url}/og/default.jpg`,
    description: site.description,
    slogan: site.tagline,
    email: site.email,
    telephone: site.phone,
    foundingDate: String(site.foundingYear),
    address: {
      '@type': 'PostalAddress',
      addressLocality: site.city,
      addressRegion: site.region,
      postalCode: site.postalCode,
      addressCountry: site.country,
    },
    areaServed: { '@type': 'Country', name: 'India' },
    founder: { '@id': `${site.url}/faculty/#harsh-v-dwivedi` },
    sameAs: Object.values(site.social),
    knowsAbout: ['IIT-JAM Geology', 'GATE Geology', 'CSIR-NET Earth Sciences', 'UPSC Combined Geo-Scientist Examination', 'BARC OCES', 'Geology'],
  };
}

export function personSchemas() {
  return faculty.map((f) => ({
    '@type': 'Person',
    '@id': `${site.url}/faculty/#${f.slug}`,
    name: f.name,
    jobTitle: f.role,
    worksFor: { '@id': orgId },
    description: f.bio,
    ...(f.education.includes('IISER') ? { alumniOf: { '@type': 'CollegeOrUniversity', name: 'IISER Kolkata' } } : {}),
    ...(f.sameAs.length ? { sameAs: f.sameAs } : {}),
  }));
}

export function websiteSchema() {
  return { '@type': 'WebSite', '@id': `${site.url}/#website`, url: site.url + '/', name: site.name, publisher: { '@id': orgId }, inLanguage: 'en-IN' };
}
