/**
 * Content collections.
 *
 * Note for Astro 7: `import { z } from 'astro:content'` is deprecated and goes
 * away in Astro 8. Zod comes from 'astro/zod' now, and it is Zod 4.
 */
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

import { PIXEL_ICON_NAMES } from './data/pixel-icons';

/**
 * Optional on every collection so the "last updated" logic is one code path:
 * frontmatter first, then the file's last git commit, then the build date.
 */
const updated = z.coerce.date().optional();

/**
 * A link or button. `href` accepts the `{email}` placeholder, which expands to
 * site.email — so the studio address stays defined in exactly one place.
 */
const cta = z.object({
  label: z.string(),
  href: z.string(),
});

/**
 * Copy for a composed section — the headings and buttons that sit between
 * data-driven blocks (the services grid, the offer panel). These cannot
 * live in the page body, because collection data is interleaved between them,
 * and CLAUDE.md forbids hard-coding page copy in components.
 *
 * Every field but `heading` is optional: omit one and that element simply does
 * not render.
 */
const section = z.object({
  heading: z.string(),
  intro: z.string().optional(),
  /** Body paragraphs, for sections that are prose between data blocks. */
  body: z.array(z.string()).optional(),
  /** Numbered steps, each with a bold lead. */
  steps: z
    .array(z.object({ title: z.string(), body: z.string() }))
    .optional(),
  /** Small link beside the heading, e.g. "All services". */
  link: cta.optional(),
  primaryCta: cta.optional(),
  secondaryCta: cta.optional(),
});

/**
 * The home page hero. Every string a visitor reads lives here rather than in
 * index.astro, per CLAUDE.md.
 */
const hero = z.object({
  eyebrow: z.string().optional(),
  /** Attribution under the opening paragraph's statistic. */
  source: z
    .object({ text: z.string(), linkLabel: z.string(), href: z.string() })
    .optional(),
  /** The pull-quote panel beside the opening paragraph. */
  aside: z.string().optional(),
  /** Text-only credentials strip. No logos: nothing implies endorsement. */
  credentials: z.array(z.string()).optional(),
  /**
   * The illustrative AI answer card. Institution names here must stay
   * fictional — a real one would read as a claim about that school.
   */
  answerCard: z
    .object({
      label: z.string(),
      question: z.string(),
      answer: z.string(),
      schools: z.array(z.string()),
      sources: z.array(z.string()),
    })
    .optional(),
});

const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    updated,

    /* Everything below is optional: about.md and contact.md use none of it. */

    /** Short italic line under the page title. */
    tagline: z.string().optional(),
    /** Small lines beside the hero, above the "last updated" stamp. */
    heroMeta: z.array(z.string()).optional(),
    primaryCta: cta.optional(),
    secondaryCta: cta.optional(),
    /** Eyebrow above the h1. */
    eyebrow: z.string().optional(),
    hero: hero.optional(),
    /** Headings for the home page's composed sections. */
    sections: z
      .object({
        problem: section.optional(),
        help: section.optional(),
        services: section.optional(),
        indexTeaser: section.optional(),
        /** The highlighted offer panel. Not a collection: there is one. */
        offer: section.extend({ eyebrow: z.string().optional() }).optional(),
        contact: section.optional(),
      })
      .optional(),
  }),
});

const services = defineCollection({
  loader: glob({ base: './src/content/services', pattern: '**/*.mdx' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    /** A string, not a number: "$2,500 fixed" reads better than 2500. */
    price: z.string().optional(),
    /** Validated against the real icon set, so a typo fails the build. */
    icon: z.enum(PIXEL_ICON_NAMES),
    order: z.number().int(),
    updated,
  }),
});

const work = defineCollection({
  loader: glob({ base: './src/content/work', pattern: '**/*.mdx' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      client: z.string().optional(),
      summary: z.string(),
      cover: image(),
      /** image() cannot enforce alt text, so it is its own required field. */
      coverAlt: z.string(),
      /** Shown in the window-frame title bar. */
      coverFilename: z.string().optional(),
      year: z.number().int().min(2000).max(2100),
      updated,
    }),
});

export const collections = { pages, services, work };
