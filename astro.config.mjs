// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  site: 'https://hedgerowdigital.com',
  /* Static everywhere. The two /api routes opt out with
     `export const prerender = false`, which is all the adapter needs. */
  output: 'static',
  adapter: vercel(),
  trailingSlash: 'always',
  build: {
    // Emit /about/index.html so URLs match the trailing-slash routes above.
    format: 'directory',
  },
  /* 301s for the higher-ed rewrite's renamed routes.
     These are the single source of truth for routing: @astrojs/vercel
     compiles them into .vercel/output/config.json along with the
     trailing-slash 308s. Do not restate them in vercel.json — that file
     rejects unknown keys and a second copy would drift. */
  redirects: {
    '/products': '/audit/',
    '/products/ai-visibility-audit': '/audit/',
    '/services/content-strategy': '/services/program-content/',
    '/services/web-design': '/services/structure-accessibility/',
    '/services/growth-marketing': '/services/enrollment-marketing/',
  },

  integrations: [
    mdx(),
    sitemap({
      // The Apache-style /sitemap/ page is for humans; this is the XML for crawlers.
      filter: (page) => !page.includes('/style-guide'),
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'css-variables',
    },
  },
});
