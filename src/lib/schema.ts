/**
 * JSON-LD builders.
 *
 * Every value here comes from copy that already exists on the site. Structured
 * data that claims more than the page does is worse than none: it is the first
 * thing a sharp prospect checks, and an AI visibility studio making unverified
 * claims in its own markup would be the wrong first impression.
 */
import { config } from '../config/site';

export type JsonLd = Record<string, unknown>;

const abs = (path: string): string => new URL(path, config.url).href;

/** Site-wide. Emitted on every page by BaseLayout. */
export function organizationSchema(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${config.url}/#organization`,
    name: 'Hedgerow Digital',
    legalName: config.legalName,
    url: config.url,
    email: `mailto:${config.email}`,
    description:
      'An independent studio helping colleges and universities see how AI ' +
      'engines describe them to prospective students, and fix what is wrong.',
    areaServed: config.regions
      .split(/,| and /)
      .map((r) => r.trim())
      .filter(Boolean)
      .map((name) => ({ '@type': 'AdministrativeArea', name })),
    address: {
      '@type': 'PostalAddress',
      addressRegion: 'PA',
      addressCountry: 'US',
    },
    sameAs: [config.social.linkedin],
  };
}

/** About page. */
export function personSchema(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${config.url}/about/#mike-kozak`,
    name: 'Mike Kozak',
    jobTitle: 'Founder',
    worksFor: { '@id': `${config.url}/#organization` },
    url: abs('/about/'),
    sameAs: [config.social.linkedin],
  };
}

export function serviceSchema(input: {
  name: string;
  description: string;
  url: string;
}): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: input.name,
    description: input.description,
    url: input.url,
    provider: { '@id': `${config.url}/#organization` },
    areaServed: config.regions,
    serviceType: 'AI search visibility for higher education',
  };
}

export function faqSchema(items: { q: string; a: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}
