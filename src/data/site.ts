/**
 * Site-wide settings. Page copy belongs in src/content, not here — this file
 * is for things that appear on every page or describe the site itself.
 */

import type { PixelIconName } from './pixel-icons';

export interface NavItem {
  label: string;
  href: string;
  icon: PixelIconName;
}

export interface Badge {
  /** Two short lines, as on a real 88x31. */
  lines: [string, string];
  background: string;
  color: string;
  /** Only claim things that are true. */
  title: string;
}

export interface SocialLink {
  label: string;
  href: string;
}

export const site = {
  name: 'Hedgerow Digital',
  tagline: 'Cultivating digital work that matters.',
  taglineExtended:
    'Cultivating digital work that matters. Human-first strategy, design, and marketing for the AI era.',
  /** Spec, Sitewide: the default meta description. */
  description:
    'How do ChatGPT, Google AI Overviews, and Perplexity describe your ' +
    'college? Hedgerow Digital helps higher ed marketing teams find out, ' +
    'and fix what they get wrong.',
  /** Spec, Sitewide: appended to the brand on the home page title. */
  titleSuffix: 'AI search visibility for colleges and universities',
  /** Spec, Sitewide: replaces "Strategy · Design · Marketing". */
  heroEyebrow: 'AI visibility · Content · Web, for higher ed',
  url: 'https://hedgerowdigital.com',
  email: 'hello@hedgerowdigital.com',
  locale: 'en-US',
  lang: 'en',
  /** Used in the footer copyright and the "Index of /" server line. */
  founded: 2025,
  serverSignature: 'Hedgerow/1.0 Server at hedgerowdigital.com Port 443',
} as const;

export const nav: NavItem[] = [
  { label: 'Audit', href: '/audit/', icon: 'magnifier' },
  { label: 'Services', href: '/services/', icon: 'folder' },
  { label: 'Index', href: '/ai-visibility-index/', icon: 'monitor' },
  { label: 'Field notes', href: '/field-notes/', icon: 'page' },
  { label: 'About', href: '/about/', icon: 'sprout' },
  { label: 'Contact', href: '/contact/', icon: 'envelope' },
];

/**
 * The persistent call to action beside the nav. /snapshot/ is deliberately
 * not a nav item: it is the landing page for mail, email and LinkedIn.
 */
export const navCta = {
  label: 'Get your free Snapshot',
  href: '/snapshot/',
} as const;

/**
 * 88x31 badges. DESIGN.md allows these in the footer only, and every claim
 * has to be true — "no tracking cookies" is, because analytics is cookieless.
 */
export const badges: Badge[] = [
  {
    lines: ['BEST VIEWED IN', 'ANY BROWSER'],
    background: '#330066',
    color: '#FFCC00',
    title: 'Built with semantic HTML. It works in whatever you are using.',
  },
  {
    lines: ['GROWN IN', 'WESTERN PA'],
    background: '#CCFFCC',
    /* #9933FF on mint is only 4.39:1. #7F1FE6 is 5.78:1. */
    color: '#7F1FE6',
    title: 'Made in western Pennsylvania.',
  },
  {
    lines: ['WCAG', '2.1 AA'],
    background: '#9933FF',
    color: '#FFFFCC',
    title: 'Built to meet WCAG 2.1 AA. See the accessibility statement.',
  },
];

export const social: SocialLink[] = [
  // TODO: confirm the real LinkedIn company page slug before launch.
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/hedgerow-digital' },
];

/**
 * Product surfaced at the end of every field note. Set to null to show none.
 * Must match a filename in src/content/products/.
 */
export const defaultProductSlug: string | null = 'ai-visibility-audit';

/** Default Open Graph image. Generated in a later phase. */
export const defaultOgImage = '/og-default.png';
