/**
 * Sirr — image proxy. GET /api/img?u=...
 * The page's images come through Sirr, so the visitor's browser never
 * talks to the site that served the page.
 */

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36';
const MAX_BYTES = 6291456;

function badHost(hostname) {
  const h = hostname.toLowerCase();
  if (h === 'localhost' || /\.(local|internal|localhost)$/.test(h)) return true;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) {
    const [a, b] = h.split('.').map(Number);
    if (a === 10 || a === 127 || a === 0 || a === 169) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }
  return false;
}

export async function onRequestGet({ request }) {
  const reqUrl = new URL(request.url);
  const raw = (reqUrl.searchParams.get('u') || '').trim();
  let target;
  try {
    target = new URL(raw);
  } catch {
    return new Response('bad url', { status: 400 });
  }
  if (!/^https?:$/.test(target.protocol) || badHost(target.hostname)) {
    return new Response('bad url', { status: 400 });
  }

  let up;
  try {
    up = await fetch(target.toString(), {
      signal: AbortSignal.timeout(8000),
      headers: {
        'user-agent': UA,
        accept: 'image/avif,image/webp,image/*,*/*;q=0.6',
        referer: target.origin + '/'
      }
    });
  } catch {
    return new Response('timeout', { status: 504 });
  }

  const type = (up.headers.get('content-type') || '').toLowerCase();
  const len = Number(up.headers.get('content-length') || 0);
  if (!up.ok || !type.startsWith('image/') || len > MAX_BYTES) {
    return new Response('no image', { status: 404 });
  }

  return new Response(up.body, {
    status: 200,
    headers: {
      'content-type': type.split(';')[0],
      'cache-control': 'public, max-age=86400, s-maxage=604800, immutable',
      'x-content-type-options': 'nosniff'
    }
  });
}
