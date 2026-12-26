/**
 * Sirr — search, run on the server so the visitor's browser never talks to a search engine.
 * GET /api/search?q=...
 */

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36';

function json(data, status = 200, cache = 'no-store') {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache }
  });
}

function decodeEntities(s) {
  return s
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&hellip;/g, '…');
}

function clean(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function bingDecode(href) {
  try {
    const u = new URL(href, 'https://www.bing.com');
    if (!/bing\.com$/.test(u.hostname)) return href;
    if (!u.pathname.startsWith('/ck/a')) return href;
    const enc = u.searchParams.get('u') || '';
    if (!enc.startsWith('a1')) return '';
    const b64 = enc.slice(2).replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const decoded = new TextDecoder().decode(bytes);
    return /^https?:\/\//.test(decoded) ? decoded : '';
  } catch {
    return '';
  }
}

async function bing(q) {
  const r = await fetch('https://www.bing.com/search?q=' + encodeURIComponent(q) + '&setlang=ar&count=12', {
    signal: AbortSignal.timeout(8000),
    headers: { 'user-agent': UA, accept: 'text/html', 'accept-language': 'ar,en;q=0.8' }
  });
  if (!r.ok) return [];
  const html = await r.text();
  const out = [];
  for (const block of html.split(/<li class="b_algo"/).slice(1)) {
    const lm = /<h2[^>]*>\s*<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i.exec(block);
    if (!lm) continue;
    const href = bingDecode(lm[1].replace(/&amp;/g, '&'));
    if (!href) continue;
    const title = clean(lm[2]);
    const sm = /<p[^>]*>([\s\S]*?)<\/p>/i.exec(block);
    if (!title) continue;
    out.push({ title, url: href, snippet: sm ? clean(sm[1]) : '' });
    if (out.length >= 12) break;
  }
  return out;
}

async function ddg(q) {
  const r = await fetch('https://html.duckduckgo.com/html/?q=' + encodeURIComponent(q), {
    signal: AbortSignal.timeout(8000),
    headers: { 'user-agent': UA, accept: 'text/html' }
  });
  if (!r.ok) return [];
  const html = await r.text();
  const out = [];
  const re = /<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?(?:<a[^>]+class="result__snippet"[^>]*>([\s\S]*?)<\/a>)?/g;
  let m;
  while ((m = re.exec(html))) {
    let href = m[1].replace(/&amp;/g, '&');
    if (href.includes('uddg=')) {
      try {
        href = decodeURIComponent(new URL(href, 'https://duckduckgo.com').searchParams.get('uddg') || href);
      } catch {}
    }
    if (!/^https?:\/\//.test(href)) continue;
    const title = clean(m[2]);
    if (!title) continue;
    out.push({ title, url: href, snippet: m[3] ? clean(m[3]) : '' });
    if (out.length >= 12) break;
  }
  return out;
}

export async function onRequestGet({ request }) {
  const q = ((new URL(request.url).searchParams.get('q') || '') + '').trim().slice(0, 300);
  if (!q) return json({ ok: false, results: [] }, 400);

  const wanted = ((new URL(request.url).searchParams.get('engine') || 'bing') + '').toLowerCase();
  let results = [];
  let engine = wanted === 'ddg' ? 'ddg' : 'bing';
  try {
    results = engine === 'ddg' ? await ddg(q) : await bing(q);
  } catch {}
  if (!results.length) {
    engine = engine === 'ddg' ? 'bing' : 'ddg';
    try {
      results = engine === 'ddg' ? await ddg(q) : await bing(q);
    } catch {}
  }
  return json({ ok: results.length > 0, q, engine, results }, 200, 'public, s-maxage=300');
}
