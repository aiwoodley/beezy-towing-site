// Netlify Function: verify Cloudflare Turnstile, then forward the request to dispatch.
// Env vars (set in Netlify UI, never in code):
//   TURNSTILE_SECRET_KEY   = {{TURNSTILE_SECRET_KEY}}
//   DISPATCH_WEBHOOK_URL   = {{DISPATCH_WEBHOOK_URL}}  (e.g. Zapier/Make/SMS gateway that texts dispatch)
// Node 18+ (global fetch). Nothing is stored here.

const ALLOWED = ['service', 'name', 'phone', 'email', 'vehicle', 'vtype', 'condition', 'location', 'destination', 'notes'];

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method not allowed' };

  let body;
  try { body = JSON.parse(event.body || '{}'); } catch { return { statusCode: 400, body: 'Bad request' }; }

  // Honeypot
  if (body.company) return { statusCode: 200, body: 'OK' };

  const token = body['cf-turnstile-response'];
  if (!token) return { statusCode: 400, body: 'Missing verification' };

  const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({
      secret: process.env.TURNSTILE_SECRET_KEY,
      response: token,
      remoteip: event.headers['x-nf-client-connection-ip'] || ''
    })
  }).then(r => r.json()).catch(() => ({ success: false }));

  if (!verify.success) return { statusCode: 403, body: 'Verification failed' };

  const clean = {};
  for (const k of ALLOWED) if (body[k]) clean[k] = String(body[k]).slice(0, 1000);
  if (!clean.name || !clean.phone || !clean.location) return { statusCode: 400, body: 'Missing fields' };

  const res = await fetch(process.env.DISPATCH_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ source: 'website', receivedAt: new Date().toISOString(), ...clean })
  }).catch(() => null);

  if (!res || !res.ok) return { statusCode: 502, body: 'Could not reach dispatch' };
  return { statusCode: 200, body: 'OK' };
};
