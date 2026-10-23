// System 52: HTTP Basic Auth for every route (installed by `publish_tool setup`; do not edit).
// Credentials come from the SITE_AUTH_USER / SITE_AUTH_PASS secrets of this Pages project.
// Fails closed (503) when either is missing.  Removed by `setup` once products.toml says public = true.
const encoder = new TextEncoder();

async function digest(text) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(text)));
}

// Constant-time comparison of two strings: hash both (fixed length) then compare the digests.
async function safeEqual(a, b) {
  const [da, db] = await Promise.all([digest(a), digest(b)]);
  if (crypto.subtle.timingSafeEqual) {
    return crypto.subtle.timingSafeEqual(da, db);
  }
  let diff = 0;
  for (let i = 0; i < da.length; i++) diff |= da[i] ^ db[i];
  return diff === 0;
}

function unauthorized() {
  return new Response('Authentication required', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="System 52", charset="UTF-8"',
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export async function onRequest(context) {
  const { request, env, next } = context;

  if (!env.SITE_AUTH_USER || !env.SITE_AUTH_PASS) {
    return new Response('Service unavailable', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }

  const header = request.headers.get('Authorization') || '';
  if (!header.startsWith('Basic ')) return unauthorized();

  let user, pass;
  try {
    const bytes = Uint8Array.from(atob(header.slice(6).trim()), (c) => c.charCodeAt(0));
    const decoded = new TextDecoder().decode(bytes);
    const i = decoded.indexOf(':');
    if (i === -1) return unauthorized();
    user = decoded.slice(0, i);
    pass = decoded.slice(i + 1);
  } catch {
    return unauthorized();
  }

  // Evaluate both comparisons (no short-circuit) so timing does not reveal which field was wrong.
  const userOk = await safeEqual(user, env.SITE_AUTH_USER);
  const passOk = await safeEqual(pass, env.SITE_AUTH_PASS);
  if (userOk && passOk) return next();
  return unauthorized();
}
