/**
 * Sirr — ask about the page.
 * POST { q, text } -> { found, quote, terms }
 * Extractive only: it quotes the page and says when the answer is not in it.
 */

const AR_STOP = new Set(('ايه إيه ايش ماذا مين من امتى متى فين أين كام كم ليه ليش ازاي إزاي كيف هل هو هي هما في من على عن مع اللي الذي التي و او أو ما لا ان أن إن يا ده دي كده ذا هذه هذا ذلك كان كانت يكون تكون كل بعض غير بين بعد قبل عند لما حتى قد لقد ثم لكن بس').split(/\s+/));
const EN_STOP = new Set(('the a an of in on at to for from by with and or is are was were be been what who when where how why which that this these those it its as not no do does did can could will would should i you he she they we').split(/\s+/));

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}

function norm(s) {
  return String(s)
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function terms(q) {
  const out = [];
  for (const w of norm(q).split(' ')) {
    if (w.length > 1 && !AR_STOP.has(w) && !EN_STOP.has(w) && !out.includes(w)) out.push(w);
  }
  return out;
}

function sentences(text) {
  return String(text)
    .split(/(?<=[.!?؟۔…])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 12);
}

function hit(word, term) {
  if (word === term) return 1;
  if (word.length > 3 && term.length > 3) {
    if (word.startsWith(term) || term.startsWith(word)) return 0.8;
    if (word.includes(term) || term.includes(word)) return 0.5;
  }
  return 0;
}

function answer(q, text) {
  const ts = terms(q);
  if (!ts.length) return { found: false, reason: 'noq' };
  const ss = sentences(text);
  if (!ss.length) return { found: false, reason: 'notext' };
  const scored = ss.map((s, i) => {
    const words = norm(s).split(' ');
    let score = 0;
    const hits = new Set();
    for (const t of ts) {
      let best = 0;
      for (const w of words) {
        const h = hit(w, t);
        if (h > best) best = h;
      }
      if (best > 0) {
        score += best;
        hits.add(t);
      }
    }
    return { i, s, score, hits: Array.from(hits), len: s.length };
  });
  let bestIdx = -1;
  let bestScore = -1;
  for (const row of scored) {
    if (row.score > bestScore) {
      bestScore = row.score;
      bestIdx = row.i;
    }
  }
  if (bestIdx < 0 || bestScore < 1) return { found: false, reason: 'absent', terms: ts };
  if (scored[bestIdx].hits.length / ts.length < 0.5) return { found: false, reason: 'absent', terms: ts };
  const quote = [scored[bestIdx].s];
  let hits = scored[bestIdx].hits.slice();
  const next = scored[bestIdx + 1];
  if (next && next.score > 0 && next.len < 400) {
    quote.push(next.s);
    hits = Array.from(new Set(hits.concat(next.hits)));
  }
  return { found: true, quote: quote.join(' '), terms: hits };
}

export async function onRequestPost({ request }) {
  let body = {};
  try {
    body = await request.json();
  } catch {}
  const q = String((body && body.q) || '');
  const text = String((body && body.text) || '').slice(0, 200000);
  if (!q.trim()) return json({ found: false, reason: 'noq' }, 400);
  return json(answer(q, text));
}

export async function onRequestGet({ request }) {
  const u = new URL(request.url);
  const q = u.searchParams.get('q') || '';
  const text = (u.searchParams.get('text') || '').slice(0, 200000);
  if (!q.trim()) return json({ found: false, reason: 'noq' }, 400);
  return json(answer(q, text));
}
