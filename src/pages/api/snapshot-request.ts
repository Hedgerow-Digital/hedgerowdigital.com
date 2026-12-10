import type { APIRoute } from 'astro';

/**
 * Snapshot request form, posted to HubSpot's Forms API.
 *
 * Server-rendered for three reasons: the portal and form ids stay out of the
 * page source, the honeypot cannot be inspected and bypassed, and the mailto
 * fallback can be decided from whether the env vars actually exist.
 *
 * The form works without JavaScript: it is a plain POST and the response is a
 * redirect.
 */
export const prerender = false;

const HUBSPOT_PORTAL_ID = process.env.HUBSPOT_PORTAL_ID;
const HUBSPOT_FORM_GUID = process.env.HUBSPOT_FORM_GUID;

function back(params: Record<string, string>): Response {
  const query = new URLSearchParams(params).toString();
  return new Response(null, {
    status: 303,
    headers: { Location: `/snapshot/?${query}#request` },
  });
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const form = await request.formData();
  const get = (key: string): string =>
    typeof form.get(key) === 'string' ? (form.get(key) as string).trim() : '';

  // Honeypot: a real person never fills a field they cannot see. Answer as if
  // it succeeded so a bot learns nothing from the difference.
  if (get('company_website')) {
    return back({ sent: '1' });
  }

  const name = get('name');
  const title = get('title');
  const institution = get('institution');
  const email = get('email');
  const peers = get('peers');

  const missing = [
    !name && 'name',
    !institution && 'institution',
    !email && 'email',
  ].filter(Boolean);

  if (missing.length > 0) {
    return back({ error: 'missing', fields: missing.join(',') });
  }

  // Deliberately loose: the server should not out-guess a mail provider.
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return back({ error: 'email' });
  }

  if (!HUBSPOT_PORTAL_ID || !HUBSPOT_FORM_GUID) {
    // No CRM configured. Tell the page to fall back to the email route rather
    // than silently dropping the request.
    console.warn(
      '[snapshot] HUBSPOT_PORTAL_ID or HUBSPOT_FORM_GUID is unset. ' +
        'The form fell back to the contact email.',
    );
    return back({ error: 'unconfigured' });
  }

  const endpoint =
    `https://api.hsforms.com/submissions/v3/integration/submit/` +
    `${HUBSPOT_PORTAL_ID}/${HUBSPOT_FORM_GUID}`;

  const payload = {
    fields: [
      { name: 'firstname', value: name },
      { name: 'jobtitle', value: title },
      { name: 'company', value: institution },
      { name: 'email', value: email },
      { name: 'peer_schools', value: peers },
    ].filter((field) => field.value !== ''),
    context: {
      pageUri: new URL('/snapshot/', request.url).href,
      pageName: 'AI Visibility Snapshot request',
      ...(clientAddress ? { ipAddress: clientAddress } : {}),
    },
  };

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      console.warn(`[snapshot] HubSpot returned ${response.status}: ${detail}`);
      return back({ error: 'send' });
    }
  } catch (error) {
    console.warn(
      `[snapshot] HubSpot request failed: ` +
        `${error instanceof Error ? error.message : String(error)}`,
    );
    return back({ error: 'send' });
  }

  return back({ sent: '1', email });
};
