/**
 * CLI config for `sanity dev`, `sanity build` and `sanity deploy`.
 * Kept in step with sanity.config.ts and the site's SANITY_* env vars.
 */
import { defineCliConfig } from 'sanity/cli';

export default defineCliConfig({
  api: {
    projectId: 'suyliru1',
    dataset: 'production',
  },
  /* The hostname of the deployed studio: <name>.sanity.studio */
  studioHost: 'hedgerow',
  /* Pinned so `sanity deploy` does not prompt for it each time. */
  deployment: {
    appId: 'lljoa65fk0ps5hh7a25982oq',
  },
  autoUpdates: true,
});
