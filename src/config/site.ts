/**
 * Site-wide configuration, including every value the higher-ed rewrite spec
 * left undecided.
 *
 * Two kinds of value live here:
 *
 *   settled   — a plain string. Change it and the site follows.
 *   provisional — a { value, note } pair. `value: null` means nobody has
 *                 decided yet and the page shows a marked placeholder;
 *                 a non-null value with a note is a working assumption that
 *                 still needs confirming before launch.
 *
 * Anything still open is listed by `openPlaceholders()` at the bottom, so the
 * launch checklist can be generated rather than remembered.
 */

export interface Provisional<T = string> {
  value: T | null;
  /** What has to happen before this is final. */
  note: string;
}

const provisional = <T>(value: T | null, note: string): Provisional<T> => ({
  value,
  note,
});

/* ------------------------------------------------------------------ */
/* Settled                                                             */
/* ------------------------------------------------------------------ */

export const config = {
  /** Production domain. Share images and JSON-LD resolve against this. */
  domain: 'hedgerowdigital.com',
  url: 'https://hedgerowdigital.com',

  email: 'hello@hedgerowdigital.com',

  /** Legal entity, used in the vendor and procurement copy. */
  legalName: 'Hedgerow Digital LLC',

  /** Named in the footer and the Index. Trim if the focus narrows to PA. */
  regions: 'Pennsylvania, Ohio, and West Virginia',
  /** Short form, for sentences that already carry context. */
  regionsShort: 'Pennsylvania, Ohio, and West Virginia',

  /** Where the studio is. */
  county: 'Armstrong County, Pennsylvania',

  /** Reply-time promise, repeated on Home and Contact. */
  replyWindow: 'two business days',

  /** The five engines, named in several places. Keep the order consistent. */
  engines: [
    'ChatGPT',
    'Google AI Overviews',
    'Gemini',
    'Perplexity',
    'Claude',
  ] as const,

  social: {
    linkedin: 'https://www.linkedin.com/company/hedgerow-digital',
  },
} as const;

/* ------------------------------------------------------------------ */
/* Provisional — shown as placeholders until confirmed                 */
/* ------------------------------------------------------------------ */

export const audit = {
  /** Open decision: the Nov 16 package and the income projection disagree. */
  price: provisional<string>(
    null,
    'Audit price. The Nov 16 package set $25K ($15K founding); the income ' +
      'projection assumes $2,500. The site promises a fixed price, so one ' +
      'number has to win before launch.',
  ),
  /** Spec says "four to six weeks", bracketed as not yet confirmed. */
  length: provisional(
    'four to six weeks',
    'Audit length. Confirm the engagement really runs four to six weeks.',
  ),
  /** The readout happens in this week of the engagement. */
  readoutWeek: provisional(
    '5',
    'Readout week. Follows from the audit length above.',
  ),
} as const;

export const snapshot = {
  /** Spec says "five business days"; Open decisions asks to confirm it. */
  turnaround: provisional(
    'five business days',
    'Snapshot turnaround. Confirm five business days is sustainable once ' +
      'mailers go out in volume.',
  ),
} as const;

export const about = {
  /** Open decision: CMU role, years, and one concrete accomplishment. */
  cmuYears: provisional<string>(
    null,
    'Years spent in higher ed marketing at Carnegie Mellon.',
  ),
  cmuRole: provisional<string>(
    null,
    'Carnegie Mellon role, plus one concrete thing accomplished there.',
  ),
  /** A real photo, outdoors, not a studio portrait (spec). */
  headshot: provisional<string>(
    null,
    'About headshot. A real outdoor photo, not a studio portrait. Drop it at ' +
      'public/images/mike-kozak.jpg and set the path here.',
  ),
} as const;

export const index = {
  /** Open decision: edition naming scheme. */
  currentEdition: provisional<string>(
    null,
    'Current Index edition name and month/year.',
  ),
  /** How many times each question is run. Method copy depends on it. */
  runsPerQuestion: provisional<string>(
    null,
    'Number of runs per question in the Index method.',
  ),
  fieldworkDates: provisional<string>(null, 'Index fieldwork date range.'),
  /** The three headline stat cards, filled from the data once it exists. */
  stats: [
    provisional<string>(
      null,
      'Index stat 1: % of answers citing a ranking or review site before any ' +
        "college's own page.",
    ),
    provisional<string>(
      null,
      'Index stat 2: institutions never named in answers about their own ' +
        'flagship programs (X of Y).',
    ),
    provisional<string>(
      null,
      'Index stat 3: % of answers containing an outdated or wrong fact.',
    ),
  ],
} as const;

/* ------------------------------------------------------------------ */
/* Integrations                                                        */
/* ------------------------------------------------------------------ */

/**
 * Almanac / Index subscribe box. Until a list is wired up this stays null and
 * the footer shows a mailto instead of a broken form.
 */
export const subscribe = {
  formAction: provisional<string>(
    null,
    'Subscribe form action URL for the Almanac and Index list.',
  ),
} as const;

/* ------------------------------------------------------------------ */
/* Placeholder reporting                                               */
/* ------------------------------------------------------------------ */

/** Render text for a provisional value. */
export function show(p: Provisional<string>, label: string): string {
  return p.value ?? `[${label} — TBC]`;
}

/** True when a value has not been decided at all. */
export function isOpen(p: Provisional<unknown>): boolean {
  return p.value === null;
}

/** Everything still undecided, for the launch checklist. */
export function openPlaceholders(): { key: string; note: string }[] {
  const entries: [string, Provisional<unknown>][] = [
    ['audit.price', audit.price],
    ['audit.length', audit.length],
    ['audit.readoutWeek', audit.readoutWeek],
    ['snapshot.turnaround', snapshot.turnaround],
    ['about.cmuYears', about.cmuYears],
    ['about.cmuRole', about.cmuRole],
    ['about.headshot', about.headshot],
    ['index.currentEdition', index.currentEdition],
    ['index.runsPerQuestion', index.runsPerQuestion],
    ['index.fieldworkDates', index.fieldworkDates],
    ['index.stats[0]', index.stats[0]!],
    ['index.stats[1]', index.stats[1]!],
    ['index.stats[2]', index.stats[2]!],
    ['subscribe.formAction', subscribe.formAction],
  ];

  return entries
    .filter(([, p]) => p.value === null)
    .map(([key, p]) => ({ key, note: p.note }));
}
