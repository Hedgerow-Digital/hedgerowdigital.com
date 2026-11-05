/**
 * Sanity Studio for Hedgerow Digital.
 *
 * This is the one React app in the project. It is deliberately isolated in
 * studio/ with its own package.json so the Astro build never touches it, and
 * so `npm install` at the repo root stays small.
 *
 * Scope: field notes only. Everything else on the site — pages, services,
 * products, case studies — is Markdown in src/content/ and is not edited here.
 */
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';

import { post } from './schemas/post';

export default defineConfig({
  name: 'hedgerow',
  title: 'Hedgerow Digital',

  // Must match SANITY_PROJECT_ID / SANITY_DATASET in the site's .env,
  // and the defaults in src/lib/sanity.ts.
  projectId: 'suyliru1',
  dataset: 'production',

  schema: {
    types: [post],
  },

  plugins: [structureTool(), visionTool()],
});
