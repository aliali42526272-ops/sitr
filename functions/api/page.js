/**
 * Sitr — the reader, on Cloudflare Pages Functions (Workers runtime).
 * GET /api/page?url=...
 *
 * Fetches the page, strips every script, ad frame and third-party request,
 * and returns clean HTML + the plain text.
 *
 * Coverage: if a site refuses the first request, we try a second browser
 * identity, then the page's own AMP variant, and only then a text-only
 * extraction service. The honest refusal stays for logins, paywalls and
 * pages that are pure JavaScript.
 */

const UA_DESKTOP =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36';
const UA_FIREFOX =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0';
const UA_PHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1';

const KEEP = new Set([
  'body', 'p', 'div', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li',
  'blockquote', 'pre', 'code', 'em', 'strong', 'b', 'i', 'u', 's', 'small', 'mark',
  'figure', 'figcaption', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th',
  'caption', 'sup', 'sub', 'span', 'dl', 'dt', 'dd', 'a', 'img', 'abbr', 'time', 'cite'
]);

const DROP = new Set([
  'script', 'style', 'noscript', 'iframe', 'frame', 'frameset', 'object', 'embed',
  'form', 'input', 'button', 'select', 'textarea', 'label', 'link', 'meta', 'svg',
  'canvas', 'video', 'audio', 'source', 'track', 'template', 'dialog', 'nav',
  'footer', 'header', 'aside', 'map', 'area', 'portal'
]);

const ATTRS = {
  a: ['href', 'title'],
  img: ['src', 'alt', 'width', 'height'],
  td: ['colspan', 'rowspan'],
  th: ['colspan', 'rowspan', 'scope'],
  time: ['datetime']
};

function json(data, status = 200, cache = 'no-store') {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': cache,
      'x-content-type-options': 'nosniff'
    }
  });
}

function badHost(hostname) {
  const h = hostname.toLowerCase();
  if (h === 'localhost' || /\.(local|internal|localhost)$/.test(h)) return true;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) {
    const [a, b] = h.split('.').map(Number);
    if (a === 10 || a === 127 || a === 0 || a === 169) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  }
  if (h === '::1' || h.startsWith('fc') || h.startsWith('fd') || h.startsWith('fe80')) return true;
  return false;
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
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&hellip;/g, '…')
    .replace(/&laquo;/g, '«')
    .replace(/&raquo;/g, '»');
}

function tidy(html) {
  let out = html;
  for (let pass = 0; pass < 4; pass++) {
    let changed = false;
    out = out.replace(/<(li|p|div|figure|blockquote|section|ul|ol|table)\b[^>]*>([\s\S]*?)<\/\1>/gi, (m, tag, inner) => {
      const txt = inner.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
      const hasMedia = /<(img|hr)\b/i.test(inner);
      if (!txt && !hasMedia) {
        changed = true;
        return '';
      }
      return m;
    });
    if (!changed) break;
  }
  return out.replace(/\n{3,}/g, '\n\n');
}

function stripTags(html) {
  return decodeEntities(
    html
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|h[1-6]|li|blockquote|tr|figcaption)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/[ \t\u00a0]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function arabicRatio(text) {
  const letters = text.replace(/[^\p{L}]/gu, '');
  if (!letters.length) return 0;
  const ar = (letters.match(/[\u0600-\u06FF]/g) || []).length;
  return ar / letters.length;
}

async function tryFetch(url, ua, lang, timeout = 9000) {
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(timeout),
      headers: {
        'user-agent': ua,
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8,*/*;q=0.7',
        'accept-language': lang,
        'cache-control': 'no-cache',
        'upgrade-insecure-requests': '1'
      }
    });
    return res;
  } catch {
    return null;
  }
}

/**
 * Turn an HTML response into the reader payload.
 */
async function extract(res, targetUrl, finalUrl) {
  let title = '';
  let siteName = '';
  let byline = '';
  let ogLang = '';
  let scripts = 0;
  let iframes = 0;
  const hosts = new Set();
  const base = finalUrl;

  const rewriter = new HTMLRewriter()
    .on('title', {
      text(t) {
        if (title.length < 300) title += t.text;
      }
    })
    .on('meta', {
      element(e) {
        const key = (e.getAttribute('property') || e.getAttribute('name') || '').toLowerCase();
        const content = (e.getAttribute('content') || '').trim();
        if (!content) return;
        if (key === 'og:site_name') siteName = content;
        if ((key === 'og:title' || key === 'twitter:title') && !title) title = content;
        if (key === 'author') byline = content;
        if (key === 'og:locale') ogLang = content;
      }
    })
    .on('body', {
      element(e) {
        e.before('<!--SB-->', { html: true });
        e.after('<!--SE-->', { html: true });
      }
    })
    .on('*', {
      element(e) {
        const tag = e.tagName.toLowerCase();
        if (tag === 'script') {
          scripts++;
          e.remove();
          return;
        }
        if (tag === 'iframe' || tag === 'frame' || tag === 'object' || tag === 'embed') {
          iframes++;
          e.remove();
          return;
        }
        if (DROP.has(tag)) {
          e.remove();
          return;
        }
        if (!KEEP.has(tag)) {
          e.removeAndKeepContent();
          return;
        }
        const allow = ATTRS[tag] || [];
        const src = e.getAttribute('src') || e.getAttribute('data-src') || '';
        if (src) {
          try {
            hosts.add(new URL(src, base).hostname.replace(/^www\./, ''));
          } catch {}
        }
        const href = e.getAttribute('href') || '';
        if (href) {
          try {
            hosts.add(new URL(href, base).hostname.replace(/^www\./, ''));
          } catch {}
        }

        for (const attr of ['srcset', 'sizes', 'loading', 'class', 'id', 'style', 'onclick', 'onload', 'onerror', 'data-src', 'target']) {
          e.removeAttribute(attr);
        }
        const names = Array.from(e.attributes || [], (a) => a[0]);
        for (const name of names) {
          const keep = allow.includes(name) || name === 'dir' || name === 'lang';
          if (!keep) e.removeAttribute(name);
        }

        if (tag === 'a') {
          let abs = null;
          try {
            abs = new URL(href, base).toString();
          } catch {}
          if (!abs || !/^https?:|^mailto:/i.test(abs)) {
            e.removeAttribute('href');
          } else {
            e.setAttribute('href', abs);
            e.setAttribute('rel', 'noopener noreferrer');
            e.setAttribute('data-out', abs.startsWith('mailto:') ? 'mailto' : '1');
          }
        }

        if (tag === 'img') {
          const w = Number(e.getAttribute('width') || 0);
          const h = Number(e.getAttribute('height') || 0);
          if ((w > 0 && w <= 2) || (h > 0 && h <= 2)) {
            e.remove();
            return;
          }
          if (!src || /^data:/i.test(src)) {
            e.remove();
            return;
          }
          let abs = null;
          try {
            abs = new URL(src, base).toString();
          } catch {}
          if (!abs || !/^https?:/i.test(abs)) {
            e.remove();
            return;
          }
          e.setAttribute('src', '/api/img?u=' + encodeURIComponent(abs));
          e.setAttribute('loading', 'lazy');
          e.setAttribute('referrerpolicy', 'no-referrer');
        }
      }
    });

  let full = '';
  try {
    full = await rewriter.transform(res).text();
  } catch {
    return { ok: false, reason: 'empty', url: finalUrl };
  }

  const m = /<!--SB-->([\s\S]*)<!--SE-->/.exec(full);
  let body = m ? m[1] : '';
  if (!m) {
    const b = /<body[^>]*>([\s\S]*)<\/body>/i.exec(full);
    body = b ? b[1] : full;
  }

  const text = stripTags(body);
  const chars = text.length;
  const longBits = text.split(/[.!?؟\n]+/).filter((x) => x.trim().length >= 40).length;
  if (chars < 220 || (chars < 2500 && longBits < 2)) {
    const looksJs = /enable javascript|javascript is (disabled|required)|turn on javascript|فعّل الجافاسكريبت|تشغيل جافا سكريبت/i.test(text);
    return { ok: false, reason: looksJs || scripts > 0 ? 'js' : 'empty', title: title.trim(), url: finalUrl, html: full };
  }

  const cleanTitle = title
    .replace(/double quotation mark/gi, '"')
    .replace(/single quotation mark/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();

  return {
    ok: true,
    url: targetUrl,
    finalUrl,
    title: cleanTitle || finalUrl,
    siteName: siteName.trim(),
    byline: byline.trim(),
    excerpt: '',
    lang: ogLang,
    dir: arabicRatio(text.slice(0, 4000)) > 0.35 ? 'rtl' : 'ltr',
    html: tidy(body).slice(0, 900000),
    text: text.slice(0, 200000),
    chars,
    bytes: full.length,
    removed: { scripts, iframes, hosts: hosts.size }
  };
}

function textOnly(text, targetUrl, finalUrl, title) {
  const clean = text.replace(/\r/g, '').trim();
  if (clean.length < 220) return { ok: false, reason: 'empty', url: finalUrl };
  const blocks = clean
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);
  const html = blocks
    .map((b) => {
      if (/^#{1,6}\s/.test(b)) {
        const level = (b.match(/^#+/) || ['#'])[0].length;
        return '<h' + Math.min(level + 1, 6) + '>' + escapeHtml(b.replace(/^#+\s*/, '')) + '</h' + Math.min(level + 1, 6) + '>';
      }
      if (/^[-*]\s/m.test(b)) {
        const items = b
          .split(/\n/)
          .map((l) => l.replace(/^[-*]\s*/, '').trim())
          .filter(Boolean)
          .map((l) => '<li>' + escapeHtml(l) + '</li>')
          .join('');
        return '<ul>' + items + '</ul>';
      }
      return '<p>' + escapeHtml(b).replace(/\n/g, '<br>') + '</p>';
    })
    .join('\n');
  return {
    ok: true,
    url: targetUrl,
    finalUrl,
    title: title || finalUrl,
    siteName: '',
    byline: '',
    excerpt: '',
    lang: '',
    dir: arabicRatio(clean.slice(0, 4000)) > 0.35 ? 'rtl' : 'ltr',
    html,
    text: clean.slice(0, 200000),
    chars: clean.length,
    bytes: clean.length,
    removed: { scripts: 0, iframes: 0, hosts: 0 },
    mode: 'text'
  };
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export async function onRequestGet({ request }) {
  const reqUrl = new URL(request.url);
  const raw = (reqUrl.searchParams.get('url') || '').trim();
  if (!raw) return json({ ok: false, reason: 'badurl' }, 400);

  let target;
  try {
    target = new URL(raw);
  } catch {
    return json({ ok: false, reason: 'badurl' }, 400);
  }
  if (!/^https?:$/.test(target.protocol) || badHost(target.hostname)) {
    return json({ ok: false, reason: 'badurl' }, 400);
  }

  const started = Date.now();
  const targetStr = target.toString();

  let lastReason = 'network';
  let ampUrl = '';
  let sawRefusal = false;

  const identities = [
    [UA_DESKTOP, 'ar,en;q=0.8,en-US;q=0.7'],
    [UA_FIREFOX, 'en-US,en;q=0.9,ar;q=0.8'],
    [UA_PHONE, 'ar,en;q=0.8']
  ];

  for (const [ua, lang] of identities) {
    const res = await tryFetch(targetStr, ua, lang);
    if (!res) {
      lastReason = 'network';
      continue;
    }
    const finalUrl = res.url || targetStr;
    const type = (res.headers.get('content-type') || '').toLowerCase();

    if ([401, 403, 429, 451].includes(res.status)) {
      sawRefusal = true;
      lastReason = 'refused';
      try {
        const peek = await res.clone().text();
        const amp = /<link[^>]+rel=["']amphtml["'][^>]+href=["']([^"']+)["']/i.exec(peek);
        if (amp) ampUrl = new URL(decodeEntities(amp[1]), finalUrl).toString();
      } catch {}
      continue;
    }
    if (res.status >= 400) {
      lastReason = 'http';
      const code = res.status;
      if (code === 404) {
        return json({ ok: false, reason: 'http', status: code, url: finalUrl });
      }
      continue;
    }
    if (type && !type.includes('html') && !type.includes('text/plain')) {
      return json({ ok: false, reason: 'nothtml', contentType: type, url: finalUrl });
    }
    if (/\/login|\/signin|\/sign-in|\/auth\b|accounts\.google|login\.microsoftonline/i.test(finalUrl)) {
      return json({ ok: false, reason: 'login', url: finalUrl });
    }

    const out = await extract(res, targetStr, finalUrl);
    if (out.ok) {
      out.ms = Date.now() - started;
      return json(out, 200, 'public, s-maxage=600, stale-while-revalidate=86400');
    }
    lastReason = out.reason || lastReason;
    if (!ampUrl && out.html) {
      const amp = /<link[^>]+rel=["']amphtml["'][^>]+href=["']([^"']+)["']/i.exec(out.html);
      if (amp) {
        try {
          ampUrl = new URL(decodeEntities(amp[1]), finalUrl).toString();
        } catch {}
      }
    }
  }

  // 2. the page's own AMP variant, when it has one
  if (ampUrl) {
    const res = await tryFetch(ampUrl, UA_PHONE, 'ar,en;q=0.8');
    if (res && res.ok) {
      const out = await extract(res, targetStr, res.url || ampUrl);
      if (out.ok) {
        out.ms = Date.now() - started;
        out.via = 'amp';
        return json(out, 200, 'public, s-maxage=600, stale-while-revalidate=86400');
      }
      lastReason = out.reason || lastReason;
    }
  }

  // 3. text-only extraction service, last resort
  try {
    const res = await fetch('https://r.jina.ai/' + targetStr, {
      signal: AbortSignal.timeout(12000),
      headers: { accept: 'text/plain', 'user-agent': UA_DESKTOP }
    });
    if (res.ok) {
      const txt = await res.text();
      const firstLine = (txt.match(/^Title:\s*(.+)$/m) || [])[1] || '';
      const body = txt.replace(/^Title:.*$/m, '').replace(/^URL Source:.*$/m, '').replace(/^Markdown Content:\s*$/m, '');
      const out = textOnly(body, targetStr, targetStr, firstLine.trim());
      if (out.ok) {
        out.ms = Date.now() - started;
        out.via = 'text';
        return json(out, 200, 'public, s-maxage=600');
      }
    }
  } catch {}

  return json({
    ok: false,
    reason: sawRefusal ? 'refused' : lastReason,
    url: targetStr,
    ms: Date.now() - started
  });
}
  img: ['src', 'alt', 'width', 'height'],
  td: ['colspan', 'rowspan'],
  th: ['colspan', 'rowspan', 'scope'],
  time: ['datetime']
};

function json(data, status = 200, cache = 'no-store') {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': cache,
      'x-content-type-options': 'nosniff'
    }
  });
}

function badHost(hostname) {
  const h = hostname.toLowerCase();
  if (h === 'localhost' || /\.(local|internal|localhost)$/.test(h)) return true;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) {
    const [a, b] = h.split('.').map(Number);
    if (a === 10 || a === 127 || a === 0 || a === 169) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  }
  if (h === '::1' || h.startsWith('fc') || h.startsWith('fd') || h.startsWith('fe80')) return true;
  return false;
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
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&hellip;/g, '…')
    .replace(/&laquo;/g, '«')
    .replace(/&raquo;/g, '»');
}

function tidy(html) {
  let out = html;
  for (let pass = 0; pass < 4; pass++) {
    let changed = false;
    out = out.replace(/<(li|p|div|figure|blockquote|section|ul|ol|table)\b[^>]*>([\s\S]*?)<\/\1>/gi, (m, tag, inner) => {
      const txt = inner.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
      const hasMedia = /<(img|hr)\b/i.test(inner);
      if (!txt && !hasMedia) {
        changed = true;
        return '';
      }
      return m;
    });
    if (!changed) break;
  }
  return out.replace(/\n{3,}/g, '\n\n');
}

function stripTags(html) {
  return decodeEntities(
    html
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|h[1-6]|li|blockquote|tr|figcaption)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/[ \t\u00a0]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function arabicRatio(text) {
  const letters = text.replace(/[^\p{L}]/gu, '');
  if (!letters.length) return 0;
  const ar = (letters.match(/[\u0600-\u06FF]/g) || []).length;
  return ar / letters.length;
}

async function tryFetch(url, ua, lang, timeout = 9000) {
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(timeout),
      headers: {
        'user-agent': ua,
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8,*/*;q=0.7',
        'accept-language': lang,
        'cache-control': 'no-cache',
        'upgrade-insecure-requests': '1'
      }
    });
    return res;
  } catch {
    return null;
  }
}

/**
 * Turn an HTML response into the reader payload.
 */
async function extract(res, targetUrl, finalUrl) {
  let title = '';
  let siteName = '';
  let byline = '';
  let ogLang = '';
  let scripts = 0;
  let iframes = 0;
  const hosts = new Set();
  const base = finalUrl;

  const rewriter = new HTMLRewriter()
    .on('title', {
      text(t) {
        if (title.length < 300) title += t.text;
      }
    })
    .on('meta', {
      element(e) {
        const key = (e.getAttribute('property') || e.getAttribute('name') || '').toLowerCase();
        const content = (e.getAttribute('content') || '').trim();
        if (!content) return;
        if (key === 'og:site_name') siteName = content;
        if ((key === 'og:title' || key === 'twitter:title') && !title) title = content;
        if (key === 'author') byline = content;
        if (key === 'og:locale') ogLang = content;
      }
    })
    .on('body', {
      element(e) {
        e.before('<!--SB-->', { html: true });
        e.after('<!--SE-->', { html: true });
      }
    })
    .on('*', {
      element(e) {
        const tag = e.tagName.toLowerCase();
        if (tag === 'script') {
          scripts++;
          e.remove();
          return;
        }
        if (tag === 'iframe' || tag === 'frame' || tag === 'object' || tag === 'embed') {
          iframes++;
          e.remove();
          return;
        }
        if (DROP.has(tag)) {
          e.remove();
          return;
        }
        if (!KEEP.has(tag)) {
          e.removeAndKeepContent();
          return;
        }
        const allow = ATTRS[tag] || [];
        const src = e.getAttribute('src') || e.getAttribute('data-src') || '';
        if (src) {
          try {
            hosts.add(new URL(src, base).hostname.replace(/^www\./, ''));
          } catch {}
        }
        const href = e.getAttribute('href') || '';
        if (href) {
          try {
            hosts.add(new URL(href, base).hostname.replace(/^www\./, ''));
          } catch {}
        }

        for (const attr of ['srcset', 'sizes', 'loading', 'class', 'id', 'style', 'onclick', 'onload', 'onerror', 'data-src', 'target']) {
          e.removeAttribute(attr);
        }
        const names = Array.from(e.attributes || [], (a) => a[0]);
        for (const name of names) {
          const keep = allow.includes(name) || name === 'dir' || name === 'lang';
          if (!keep) e.removeAttribute(name);
        }

        if (tag === 'a') {
          let abs = null;
          try {
            abs = new URL(href, base).toString();
          } catch {}
          if (!abs || !/^https?:|^mailto:/i.test(abs)) {
            e.removeAttribute('href');
          } else {
            e.setAttribute('href', abs);
            e.setAttribute('rel', 'noopener noreferrer');
            e.setAttribute('data-out', abs.startsWith('mailto:') ? 'mailto' : '1');
          }
        }

        if (tag === 'img') {
          const w = Number(e.getAttribute('width') || 0);
          const h = Number(e.getAttribute('height') || 0);
          if ((w > 0 && w <= 2) || (h > 0 && h <= 2)) {
            e.remove();
            return;
          }
          if (!src || /^data:/i.test(src)) {
            e.remove();
            return;
          }
          let abs = null;
          try {
            abs = new URL(src, base).toString();
          } catch {}
          if (!abs || !/^https?:/i.test(abs)) {
            e.remove();
            return;
          }
          e.setAttribute('src', '/api/img?u=' + encodeURIComponent(abs));
          e.setAttribute('loading', 'lazy');
          e.setAttribute('referrerpolicy', 'no-referrer');
        }
      }
    });

  let full = '';
  try {
    full = await rewriter.transform(res).text();
  } catch {
    return { ok: false, reason: 'empty', url: finalUrl };
  }

  const m = /<!--SB-->([\s\S]*)<!--SE-->/.exec(full);
  let body = m ? m[1] : '';
  if (!m) {
    const b = /<body[^>]*>([\s\S]*)<\/body>/i.exec(full);
    body = b ? b[1] : full;
  }

  const text = stripTags(body);
  const chars = text.length;
  const longBits = text.split(/[.!?؟\n]+/).filter((x) => x.trim().length >= 40).length;
  if (chars < 220 || (chars < 2500 && longBits < 2)) {
    const looksJs = /enable javascript|javascript is (disabled|required)|turn on javascript|فعّل الجافاسكريبت|تشغيل جافا سكريبت/i.test(text);
    return { ok: false, reason: looksJs || scripts > 0 ? 'js' : 'empty', title: title.trim(), url: finalUrl, html: full };
  }

  return {
    ok: true,
    url: targetUrl,
    finalUrl,
    title: title.trim() || finalUrl,
    siteName: siteName.trim(),
    byline: byline.trim(),
    excerpt: '',
    lang: ogLang,
    dir: arabicRatio(text.slice(0, 4000)) > 0.35 ? 'rtl' : 'ltr',
    html: tidy(body).slice(0, 900000),
    text: text.slice(0, 200000),
    chars,
    bytes: full.length,
    removed: { scripts, iframes, hosts: hosts.size }
  };
}

function textOnly(text, targetUrl, finalUrl, title) {
  const clean = text.replace(/\r/g, '').trim();
  if (clean.length < 220) return { ok: false, reason: 'empty', url: finalUrl };
  const blocks = clean
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);
  const html = blocks
    .map((b) => {
      if (/^#{1,6}\s/.test(b)) {
        const level = (b.match(/^#+/) || ['#'])[0].length;
        return '<h' + Math.min(level + 1, 6) + '>' + escapeHtml(b.replace(/^#+\s*/, '')) + '</h' + Math.min(level + 1, 6) + '>';
      }
      if (/^[-*]\s/m.test(b)) {
        const items = b
          .split(/\n/)
          .map((l) => l.replace(/^[-*]\s*/, '').trim())
          .filter(Boolean)
          .map((l) => '<li>' + escapeHtml(l) + '</li>')
          .join('');
        return '<ul>' + items + '</ul>';
      }
      return '<p>' + escapeHtml(b).replace(/\n/g, '<br>') + '</p>';
    })
    .join('\n');
  return {
    ok: true,
    url: targetUrl,
    finalUrl,
    title: title || finalUrl,
    siteName: '',
    byline: '',
    excerpt: '',
    lang: '',
    dir: arabicRatio(clean.slice(0, 4000)) > 0.35 ? 'rtl' : 'ltr',
    html,
    text: clean.slice(0, 200000),
    chars: clean.length,
    bytes: clean.length,
    removed: { scripts: 0, iframes: 0, hosts: 0 },
    mode: 'text'
  };
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export async function onRequestGet({ request }) {
  const reqUrl = new URL(request.url);
  const raw = (reqUrl.searchParams.get('url') || '').trim();
  if (!raw) return json({ ok: false, reason: 'badurl' }, 400);

  let target;
  try {
    target = new URL(raw);
  } catch {
    return json({ ok: false, reason: 'badurl' }, 400);
  }
  if (!/^https?:$/.test(target.protocol) || badHost(target.hostname)) {
    return json({ ok: false, reason: 'badurl' }, 400);
  }

  const started = Date.now();
  const targetStr = target.toString();

  let lastReason = 'network';
  let ampUrl = '';
  let sawRefusal = false;

  const identities = [
    [UA_DESKTOP, 'ar,en;q=0.8,en-US;q=0.7'],
    [UA_FIREFOX, 'en-US,en;q=0.9,ar;q=0.8'],
    [UA_PHONE, 'ar,en;q=0.8']
  ];

  for (const [ua, lang] of identities) {
    const res = await tryFetch(targetStr, ua, lang);
    if (!res) {
      lastReason = 'network';
      continue;
    }
    const finalUrl = res.url || targetStr;
    const type = (res.headers.get('content-type') || '').toLowerCase();

    if ([401, 403, 429, 451].includes(res.status)) {
      sawRefusal = true;
      lastReason = 'refused';
      try {
        const peek = await res.clone().text();
        const amp = /<link[^>]+rel=["']amphtml["'][^>]+href=["']([^"']+)["']/i.exec(peek);
        if (amp) ampUrl = new URL(decodeEntities(amp[1]), finalUrl).toString();
      } catch {}
      continue;
    }
    if (res.status >= 400) {
      lastReason = 'http';
      const code = res.status;
      if (code === 404) {
        return json({ ok: false, reason: 'http', status: code, url: finalUrl });
      }
      continue;
    }
    if (type && !type.includes('html') && !type.includes('text/plain')) {
      return json({ ok: false, reason: 'nothtml', contentType: type, url: finalUrl });
    }
    if (/\/login|\/signin|\/sign-in|\/auth\b|accounts\.google|login\.microsoftonline/i.test(finalUrl)) {
      return json({ ok: false, reason: 'login', url: finalUrl });
    }

    const out = await extract(res, targetStr, finalUrl);
    if (out.ok) {
      out.ms = Date.now() - started;
      return json(out, 200, 'public, s-maxage=600, stale-while-revalidate=86400');
    }
    lastReason = out.reason || lastReason;
    if (!ampUrl && out.html) {
      const amp = /<link[^>]+rel=["']amphtml["'][^>]+href=["']([^"']+)["']/i.exec(out.html);
      if (amp) {
        try {
          ampUrl = new URL(decodeEntities(amp[1]), finalUrl).toString();
        } catch {}
      }
    }
  }

  // 2. the page's own AMP variant, when it has one
  if (ampUrl) {
    const res = await tryFetch(ampUrl, UA_PHONE, 'ar,en;q=0.8');
    if (res && res.ok) {
      const out = await extract(res, targetStr, res.url || ampUrl);
      if (out.ok) {
        out.ms = Date.now() - started;
        out.via = 'amp';
        return json(out, 200, 'public, s-maxage=600, stale-while-revalidate=86400');
      }
      lastReason = out.reason || lastReason;
    }
  }

  // 3. text-only extraction service, last resort
  try {
    const res = await fetch('https://r.jina.ai/' + targetStr, {
      signal: AbortSignal.timeout(12000),
      headers: { accept: 'text/plain', 'user-agent': UA_DESKTOP }
    });
    if (res.ok) {
      const txt = await res.text();
      const firstLine = (txt.match(/^Title:\s*(.+)$/m) || [])[1] || '';
      const body = txt.replace(/^Title:.*$/m, '').replace(/^URL Source:.*$/m, '').replace(/^Markdown Content:\s*$/m, '');
      const out = textOnly(body, targetStr, targetStr, firstLine.trim());
      if (out.ok) {
        out.ms = Date.now() - started;
        out.via = 'text';
        return json(out, 200, 'public, s-maxage=600');
      }
    }
  } catch {}

  return json({
    ok: false,
    reason: sawRefusal ? 'refused' : lastReason,
    url: targetStr,
    ms: Date.now() - started
  });
}
