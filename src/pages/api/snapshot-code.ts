import type { APIRoute } from 'astro';
import { lookup, normalise } from '../../lib/snapshot-codes';

/**
 * Looks up a Snapshot code and redirects to that institution's PDF.
 *
 * Server-rendered so the code-to-URL map stays on the server: bundling it into
 * client JS would publish every recipient's results to anyone who views source.
 * This is the only reason the site needs an adapter at all.
 */
export const prerender = false;

/** Where to send someone whose code we do not recognise. */
function errorRedirect(reason: 'unknown' | 'empty'): Response {
  return new Response(null, {
    status: 303,
    headers: { Location: `/snapshot/?code=${reason}#code` },
  });
}

async function resolveCode(code: string | null): Promise<Response> {
  if (!code || !code.trim()) return errorRedirect('empty');

  const url = lookup(code);
  if (!url) return errorRedirect('unknown');

  return new Response(null, {
    status: 302,
    headers: {
      Location: url,
      // A results PDF is per-institution; never let a shared cache hold it.
      'Cache-Control': 'private, no-store',
    },
  });
}

export const GET: APIRoute = async ({ url }) =>
  resolveCode(url.searchParams.get('code'));

export const POST: APIRoute = async ({ request }) => {
  const form = await request.formData();
  const code = form.get('code');
  return resolveCode(typeof code === 'string' ? normalise(code) : null);
};
