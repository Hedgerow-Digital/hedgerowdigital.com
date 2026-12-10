/**
 * Snapshot code lookup.
 *
 * The code-to-URL map never reaches the browser. This module is imported only
 * by the server endpoint at src/pages/api/snapshot-code.ts, which sets
 * `prerender = false`, so it is never part of any client bundle.
 *
 * Source order:
 *   1. SNAPSHOT_CODES        — JSON object, the production path
 *   2. snapshot-codes.json   — gitignored file at the project root, for local
 *                              work without setting an env var
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

type CodeMap = Record<string, string>;

let cached: CodeMap | undefined;

function parse(raw: string, source: string): CodeMap {
  const data: unknown = JSON.parse(raw);
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw new Error(`${source} must be a JSON object of code -> URL.`);
  }
  const out: CodeMap = {};
  for (const [code, url] of Object.entries(data as Record<string, unknown>)) {
    if (typeof url !== 'string') {
      throw new Error(`${source}: the value for "${code}" is not a string.`);
    }
    out[normalise(code)] = url;
  }
  return out;
}

/** Codes are printed in caps but typed however people type. */
export function normalise(code: string): string {
  return code.trim().toUpperCase().replace(/\s+/g, '');
}

function load(): CodeMap {
  if (cached) return cached;

  const fromEnv = process.env.SNAPSHOT_CODES;
  if (fromEnv) {
    cached = parse(fromEnv, 'SNAPSHOT_CODES');
    return cached;
  }

  try {
    const raw = readFileSync(join(process.cwd(), 'snapshot-codes.json'), 'utf8');
    cached = parse(raw, 'snapshot-codes.json');
    return cached;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }

  cached = {};
  return cached;
}

/** The PDF URL for a code, or undefined when there is no such code. */
export function lookup(code: string): string | undefined {
  return load()[normalise(code)];
}

/** True when no codes are configured at all, so the page can say so. */
export function isConfigured(): boolean {
  return Object.keys(load()).length > 0;
}
