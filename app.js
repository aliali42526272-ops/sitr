'use strict';

/* ---------------- strings ---------------- */
const STR = {
  ar: {
    placeholder: 'لينك أو سؤال',
    askPlaceholder: 'اكتب سؤالك عن الصفحة',
    home: 'Sitr',
    lede: 'متصفح بيقرا الصفحة على السيرفر، وبيبعتلك النص بس. الإعلانات والمتتبعات ما بتوصلش جهازك أصلاً.',
    search: 'دوّر',
    fact1t: 'الحجب من الأصل',
    fact1b: 'السيرفر بيفتح الصفحة، بيشيل كل سكربت وإعلان وإطار، وبيبعتلك النص.',
    fact2t: 'مفيش حاجة من بره',
    fact2b: 'التطبيق نفسه مش بيحمّل خط ولا سكربت ولا تحليل من أي حد تاني.',
    fact3t: 'مفيش حساب ومفيش سجل',
    fact3b: 'مش بنسألك عن اسمك، ومش بنسجّل الصفحات اللي بتزورها.',
    honestT: 'الحد الحقيقي',
    honestB: 'مواقع كتير بتمنع القراءة من السيرفر، أو بتطلب تسجيل دخول، أو بتبني نفسها بالجافاسكريبت. دي مش هتتعرض هنا، وهنقولك بصراحة ونوديك للمتصفح العادي.',
    askFab: 'اسأل عن الصفحة',
    askTitle: 'اسأل عن الصفحة',
    askHint: 'بندور في نص الصفحة اللي وصلّك، ونجيب المقطع اللي بيجاوب بنصه. لو مش موجود، بنقول.',
    askNone: 'السؤال ده مش متغطي في نص الصفحة دي. مفيش مقطع بيجاوب عليه، ومش هخترع إجابة.',
    askFound: 'أقرب مقطع في الصفحة:',
    askEmpty: 'اكتب سؤال الأول.',
    searching: 'بندور...',
    askResults: 'نتايج البحث',
    noResults: 'مفيش نتايج.',
    receipt: (r) => `قبل ما توصل جهازك: اتشال ${r.scripts} سكربت، ${r.iframes} إطار، و${r.hosts} مضيف خارجي.`,
    receipt2: 'الصفحة وصلت كنص بس، من غير أي طلب لموقع تاني.',
    blockedRefused: 'الموقع رفض يقرا من السيرفر',
    blockedRefusedB: 'بعض المواقع بتمنع أي حد غير متصفح حقيقي. مفيش نص نقدر نعرضه، ومش هنعرضلك صفحة مكسورة.',
    blockedJs: 'الصفحة دي بتتبني بالجافاسكريبت',
    blockedJsB: 'مفيش نص في الصفحة قبل ما تشتغل السكربتات، وإحنا مش بنشغّلها عندك ولا عندنا.',
    blockedLogin: 'الصفحة دي ورا تسجيل دخول',
    blockedLoginB: 'سِتر مش بيسجّل دخول ولا بياخد كلمات سر، فالصفحة دي مش هتفتح هنا.',
    blockedEmpty: 'مفيش نص نقراه في الصفحة دي',
    blockedEmptyB: 'الصفحة وصلت فاضية أو من غير محتوى مقروء.',
    blockedHttp: (s) => `الموقع رجّع خطأ ${s}`,
    blockedHttpB: 'الصفحة مش موجودة أو الموقع رفض الطلب.',
    blockedNotHtml: 'ده مش صفحة ويب',
    blockedNotHtmlB: 'ملفات PDF والصور مش بتتعرض جوه سر.',
    blockedTimeout: 'الموقع اتأخر في الرد',
    blockedTimeoutB: 'استنينا ٨ ثواني والموقع مردّش.',
    blockedNetwork: 'مش قادر أوصل للموقع',
    blockedNetworkB: 'يمكن اللينك غلط أو الموقع واقف.',
    blockedBad: 'اللينك مش صح',
    blockedBadB: 'اكتب لينك كامل زي example.com أو اسأل سؤال.',
    openNormal: 'افتح في المتصفح العادي',
    trySearch: 'دوّر عن اللينك ده',
    about: 'عن Sitr',
    aboutBody: 'Sitr بيقرا الصفحة على السيرفر قبل ما توصلك: بيشيل السكربتات والإطارات والإعلانات، وبيبعتلك النص والصور من خلال سر نفسه. يعني الإعلان والمتتبع مش بيتحجبوا عندك، هما أصلاً ما وصلوش.\n\nاللي السيرفر بيشوفه: اللينك اللي طلبته. اللي مش بنعمله: مش بنسجّل الصفحات، ومفيش حسابات، ومفيش كوكيز، ومفيش تحليل زيارات.\n\nاللي الموقع الأصلي بيشوفه: السيرفر بتاعنا، مش انت.',
    lang: 'English',
    install: 'ثبّت على الشاشة',
    tab: 'تبويب',
    newTab: 'تبويب جديد',
    back: 'رجوع',
    privacy: 'الصفحة دي وصلتك كنص بس.',
    settings: 'الإعدادات',
    theme: 'المظهر',
    themeSystem: 'النظام',
    themeLight: 'فاتح',
    themeDark: 'غامق',
    textSize: 'حجم النص',
    engine: 'محرك البحث',
    language: 'اللغة',
    data: 'بياناتي',
    clear: 'امسح بيانات التصفح',
    privacyLine: 'مفيش حساب، ومفيش سجل للصفحات اللي بتزورها، والسيرفر بيشوف اللينك اللي طلبته بس.',
    blockedTitle: 'اللي اتحجب قبل ما يوصل جهازك',
  },
  en: {
    placeholder: 'Link or question',
    askPlaceholder: 'Ask about this page',
    home: 'Sitr',
    lede: 'A browser that reads the page on the server and sends you only the text. Ads and trackers never reach your device.',
    search: 'Search',
    fact1t: 'Blocked at the source',
    fact1b: 'The server opens the page, strips every script, ad and frame, and sends you the text.',
    fact2t: 'Nothing from outside',
    fact2b: 'The app loads no font, script or analytics from anyone else.',
    fact3t: 'No account, no history',
    fact3b: 'We never ask who you are, and we do not log the pages you visit.',
    honestT: 'The real limit',
    honestB: 'Many sites refuse server-side reading, require a login, or build themselves with JavaScript. Those will not render here. We say so plainly and hand you your normal browser.',
    askFab: 'Ask about this page',
    askTitle: 'Ask about this page',
    askHint: 'We look in the text that reached you and quote the passage that answers. If it is not there, we say so.',
    askNone: 'That question is not covered in this page text. There is no passage that answers it, and I will not invent one.',
    askFound: 'Closest passage in the page:',
    askEmpty: 'Type a question first.',
    searching: 'Searching...',
    askResults: 'Results',
    noResults: 'No results.',
    receipt: (r) => `Never reached your device: ${r.scripts} scripts, ${r.iframes} frames, ${r.hosts} external hosts.`,
    receipt2: 'The page arrived as text only, with no request to any other site.',
    blockedRefused: 'The site refused to be read from the server',
    blockedRefusedB: 'Some sites block anything that is not a real browser. There is no text to show, and we will not show you a broken page.',
    blockedJs: 'This page is built with JavaScript',
    blockedJsB: 'There is no text before the scripts run, and we do not run them.',
    blockedLogin: 'This page is behind a login',
    blockedLoginB: 'Sitr does not sign in or take passwords, so this page will not open here.',
    blockedEmpty: 'No readable text on this page',
    blockedEmptyB: 'The page arrived empty or with no readable content.',
    blockedHttp: (s) => `The site returned an error ${s}`,
    blockedHttpB: 'The page is gone or the site refused the request.',
    blockedNotHtml: 'This is not a web page',
    blockedNotHtmlB: 'PDFs and images do not render inside Sitr.',
    blockedTimeout: 'The site took too long',
    blockedTimeoutB: 'We waited 8 seconds and it did not answer.',
    blockedNetwork: 'Could not reach the site',
    blockedNetworkB: 'The link may be wrong or the site may be down.',
    blockedBad: 'That link is not valid',
    blockedBadB: 'Enter a full link like example.com, or ask a question.',
    openNormal: 'Open in your normal browser',
    trySearch: 'Search for this instead',
    about: 'About Sitr',
    aboutBody: 'Sitr reads the page on the server before it reaches you: it strips scripts, frames and ads, and sends you the text and images through Sirr itself. The ad and the tracker are not blocked on your device, they never arrive.\n\nWhat the server sees: the link you asked for. What it does not do: log pages, keep accounts, set cookies, or run analytics.\n\nWhat the original site sees: our server, not you.',
    lang: 'العربية',
    install: 'Install to home screen',
    tab: 'Tab',
    newTab: 'New tab',
    back: 'Back',
    privacy: 'This page reached you as text only.',
    settings: 'Settings',
    theme: 'Appearance',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
    textSize: 'Text size',
    engine: 'Search engine',
    language: 'Language',
    data: 'My data',
    clear: 'Clear browsing data',
    privacyLine: 'No account, no log of the pages you visit, and the server only sees the link you asked for.',
    blockedTitle: 'Blocked before it reached you',
  }
};

/* ---------------- helpers ---------------- */
const $ = (sel, root = document) => root.querySelector(sel);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

/* One interface, two hosts: /api/page on the Node host, /api/page.php on a PHP host.
   We try the clean path first and remember which one answered. */
let apiSuffix = null;

async function apiGet(name, params) {
  const tries = apiSuffix === null ? ['', '.php'] : [apiSuffix];
  for (const s of tries) {
    try {
      const r = await fetch('/api/' + name + s + '?' + new URLSearchParams(params), { headers: { accept: 'application/json' } });
      const ct = r.headers.get('content-type') || '';
      if (!ct.includes('application/json')) continue;
      const d = await r.json();
      apiSuffix = s;
      return d;
    } catch {}
  }
  return null;
}

async function apiPost(name, body) {
  const tries = apiSuffix === null ? ['', '.php'] : [apiSuffix];
  for (const s of tries) {
    try {
      const r = await fetch('/api/' + name + s, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(body)
      });
      const ct = r.headers.get('content-type') || '';
      if (!ct.includes('application/json')) continue;
      const d = await r.json();
      apiSuffix = s;
      return d;
    } catch {}
  }
  return null;
}

const DEFAULTS = { theme: 'system', size: 2, engine: 'bing', lang: 'ar' };

function loadSettings() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem('sitr:settings') || '{}') || {}; } catch { s = {}; }
  return Object.assign({}, DEFAULTS, s);
}

const state = {
  tabs: [],
  active: -1,
  settings: loadSettings(),
  installPrompt: null
};
state.lang = state.settings.lang;

function saveSettings() {
  try { localStorage.setItem('sitr:settings', JSON.stringify(state.settings)); } catch {}
}

function applySettings() {
  const r = document.documentElement;
  r.setAttribute('data-theme', state.settings.theme);
  r.setAttribute('data-size', String(state.settings.size));
  r.lang = state.settings.lang;
  r.dir = state.settings.lang === 'ar' ? 'rtl' : 'ltr';
}

const T = (key, ...args) => {
  const v = STR[state.lang][key];
  return typeof v === 'function' ? v(...args) : v;
};

function host(u) {
  try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; }
}

function looksLikeUrl(v) {
  const s = v.trim();
  if (!s || /\s/.test(s)) return false;
  if (/^https?:\/\//i.test(s)) return true;
  if (/^[\w-]+(\.[\w-]+)+(\/|$|\?|#|:)/.test(s) && !/^[^.]+$/.test(s)) return true;
  return false;
}

function normalize(v) {
  const s = v.trim();
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[\w-]+(\.[\w-]+)+/.test(s)) return 'https://' + s;
  return null;
}

/* ---------------- tabs ---------------- */
function activeTab() { return state.tabs[state.active]; }

function newTab(url, activate = true) {
  const t = {
    id: 't' + Math.random().toString(36).slice(2, 8),
    title: '', url: '', hist: [], idx: -1,
    view: 'home', doc: null, error: null, results: null, query: '', loading: false
  };
  state.tabs.push(t);
  if (activate) state.active = state.tabs.length - 1;
  if (url) load(t, url);
  else render();
  return t;
}

function closeTab(t) {
  const i = state.tabs.indexOf(t);
  if (i < 0) return;
  state.tabs.splice(i, 1);
  if (!state.tabs.length) { newTab(null); return; }
  if (state.active >= state.tabs.length) state.active = state.tabs.length - 1;
  render();
}

/* ---------------- loading ---------------- */
function setLoading(on) {
  let bar = $('.loadbar');
  if (on && !bar) {
    bar = el('div', 'loadbar on');
    document.body.appendChild(bar);
  } else if (!on && bar) {
    bar.remove();
  }
}

async function load(t, input, opts = {}) {
  const push = opts.push !== false;
  const q = input.trim();
  if (!q) return;
  t.error = null;
  t.loading = true;
  setLoading(true);

  const target = looksLikeUrl(q) ? normalize(q) : null;
  if (push) {
    t.hist = t.hist.slice(0, t.idx + 1);
    t.hist.push({ kind: target ? 'url' : 'search', value: target || q });
    t.idx = t.hist.length - 1;
  }
  if (target) { t.url = target; t.title = host(target); } else { t.query = q; t.title = q; }
  render();

  try {
    if (target) {
      const d = await apiGet('page', { url: target });
      if (d && d.ok) {
        t.view = 'page';
        t.doc = d;
        t.error = null;
        t.title = d.title || host(d.finalUrl || target);
        t.url = d.finalUrl || target;
      } else {
        t.view = 'blocked';
        t.error = d || { reason: 'network' };
        t.doc = null;
      }
    } else {
      const d = await apiGet('search', { q, engine: state.settings.engine });
      t.view = 'search';
      t.results = (d && d.results) || [];
      t.title = q;
      t.error = null;
    }
  } catch {
    t.view = 'blocked';
    t.error = { reason: 'network', url: target || '' };
    t.doc = null;
  }
  t.loading = false;
  setLoading(false);
  render();
}

function goBack(t) {
  if (t.idx <= 0) return;
  t.idx -= 1;
  const h = t.hist[t.idx];
  load(t, h.value, { push: false });
}

function goForward(t) {
  if (t.idx >= t.hist.length - 1) return;
  t.idx += 1;
  const h = t.hist[t.idx];
  load(t, h.value, { push: false });
}

/* ---------------- render ---------------- */
function render() {
  const t = activeTab();
  if (!t) return;
  const view = $('#view');
  view.innerHTML = '';
  state.lang = state.settings.lang;
  applySettings();
  $('#addr').placeholder = T('placeholder');
  $('#addr').value = t.view === 'home' ? '' : (t.view === 'search' ? t.query : t.url);
  $('#btn-back').disabled = t.idx <= 0;
  $('#btn-fwd').disabled = t.idx >= t.hist.length - 1;
  const shield = $('#btn-shield');
  const n = t.view === 'page' && t.doc && t.doc.removed
    ? (t.doc.removed.scripts || 0) + (t.doc.removed.iframes || 0) + (t.doc.removed.hosts || 0)
    : 0;
  $('#shieldcount').textContent = String(n);
  shield.classList.toggle('off', n === 0);
  shield.title = T('blockedTitle');
  renderTabs();

  if (t.loading) {
    const w = el('div', 'wrap');
    const sk = el('div', 'skel');
    for (let i = 0; i < 5; i++) sk.appendChild(el('i'));
    w.appendChild(sk);
    view.appendChild(w);
    return;
  }
  if (t.view === 'home') renderHome(view);
  else if (t.view === 'page') renderPage(view, t);
  else if (t.view === 'search') renderSearch(view, t);
  else renderBlocked(view, t);
}

function renderTabs() {
  const bar = $('#tabbar');
  bar.innerHTML = '';
  state.tabs.forEach((t, i) => {
    const chip = el('div', 'tabchip' + (i === state.active ? ' on' : ''));
    const label = el('span', null, t.title || T('newTab'));
    chip.appendChild(label);
    const x = el('b', null, '×');
    x.setAttribute('role', 'button');
    x.setAttribute('aria-label', 'close');
    x.addEventListener('click', (e) => { e.stopPropagation(); closeTab(t); });
    chip.appendChild(x);
    chip.addEventListener('click', () => { state.active = i; render(); });
    bar.appendChild(chip);
  });
}

function renderHome(view) {
  const home = el('div', 'home');
  home.appendChild(el('h1', 'mark', T('home')));
  home.appendChild(el('p', 'lede', T('lede')));

  const box = el('form', 'searchbox');
  const input = el('input');
  input.type = 'text';
  input.placeholder = T('placeholder');
  input.setAttribute('dir', 'auto');
  input.setAttribute('autocomplete', 'off');
  box.appendChild(input);
  const btn = el('button', null, T('search'));
  btn.type = 'submit';
  box.appendChild(btn);
  box.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value.trim();
    if (v) load(activeTab(), v);
  });
  home.appendChild(box);

  const facts = el('ul', 'facts');
  [['fact1t', 'fact1b'], ['fact2t', 'fact2b'], ['fact3t', 'fact3b']].forEach(([a, b]) => {
    const li = el('li');
    li.appendChild(el('span', 'dot'));
    const div = el('div');
    div.appendChild(el('b', null, T(a)));
    div.appendChild(document.createTextNode(' ' + T(b)));
    li.appendChild(div);
    facts.appendChild(li);
  });
  home.appendChild(facts);

  const honest = el('div', 'honest');
  honest.appendChild(el('b', null, T('honestT')));
  honest.appendChild(document.createTextNode(' — ' + T('honestB')));
  home.appendChild(honest);

  view.appendChild(home);
  if (window.innerWidth > 700) setTimeout(() => input.focus(), 60);
}

function renderPage(view, t) {
  const d = t.doc;
  const wrap = el('div', 'wrap');

  const head = el('div', 'dochead');
  head.appendChild(el('div', 'site', d.siteName || host(d.finalUrl)));
  head.appendChild(el('h1', null, d.title));
  const meta = el('div', 'docmeta');
  if (d.byline) meta.appendChild(el('span', null, d.byline));
  if (d.dir) meta.appendChild(el('span', null, d.dir === 'rtl' ? 'عربي' : 'EN'));
  meta.appendChild(el('span', null, (d.chars || 0).toLocaleString('en') + ' chars'));
  head.appendChild(meta);
  wrap.appendChild(head);

  const prose = el('div', 'prose');
  prose.setAttribute('dir', d.dir || 'auto');
  prose.innerHTML = d.html || '';
  prose.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href) return;
    e.preventDefault();
    if (a.getAttribute('data-out') === 'mailto') { window.location.href = href; return; }
    newTab(href);
  });
  wrap.appendChild(prose);

  const rec = el('div', 'receipt');
  const body = el('div');
  if (d.removed) body.appendChild(el('div', null, T('receipt', d.removed)));
  body.appendChild(el('small', null, T('receipt2')));
  rec.appendChild(body);
  wrap.appendChild(rec);

  view.appendChild(wrap);

  const fab = el('button', 'askfab', T('askFab'));
  fab.addEventListener('click', () => openAsk(t));
  view.appendChild(fab);
}

function renderSearch(view, t) {
  const wrap = el('div', 'wrap sresults');
  wrap.appendChild(el('div', 'q', T('askResults') + ' · ' + t.query));
  if (!t.results.length) {
    wrap.appendChild(el('p', null, T('noResults')));
  }
  t.results.forEach((r) => {
    const b = el('button', 'res');
    b.appendChild(el('div', 'u', host(r.url)));
    b.appendChild(el('div', 't', r.title));
    if (r.snippet) b.appendChild(el('div', 's', r.snippet));
    b.addEventListener('click', () => newTab(r.url));
    wrap.appendChild(b);
  });
  view.appendChild(wrap);
}

function renderBlocked(view, t) {
  const e = t.error || { reason: 'network' };
  const map = {
    refused: ['blockedRefused', 'blockedRefusedB'],
    js: ['blockedJs', 'blockedJsB'],
    login: ['blockedLogin', 'blockedLoginB'],
    empty: ['blockedEmpty', 'blockedEmptyB'],
    nothtml: ['blockedNotHtml', 'blockedNotHtmlB'],
    timeout: ['blockedTimeout', 'blockedTimeoutB'],
    network: ['blockedNetwork', 'blockedNetworkB'],
    badurl: ['blockedBad', 'blockedBadB']
  };
  const box = el('div', 'blocked');
  let title;
  let sub;
  if (e.reason === 'http') {
    title = T('blockedHttp', e.status || '');
    sub = T('blockedHttpB');
  } else {
    const [a, b] = map[e.reason] || map.network;
    title = T(a);
    sub = T(b);
  }
  box.appendChild(el('h2', null, title));
  box.appendChild(el('p', null, sub));
  if (e.url) box.appendChild(el('div', 'u', e.url));

  const row = el('div', 'btnrow');
  if (e.url) {
    const open = el('a', 'btn', T('openNormal'));
    open.href = e.url;
    open.target = '_blank';
    open.rel = 'noopener noreferrer';
    row.appendChild(open);

    const again = el('button', 'btn ghost', T('trySearch'));
    again.addEventListener('click', () => load(activeTab(), host(e.url)));
    row.appendChild(again);
  }
  box.appendChild(row);
  view.appendChild(box);
}

/* ---------------- ask ---------------- */
function openAsk(t) {
  const sheet = $('#sheet');
  sheet.hidden = false;
  $('#sheet-title').textContent = T('askTitle');
  const body = $('#sheet-body');
  body.innerHTML = '';
  body.appendChild(el('div', 'hint', T('askHint')));
  const input = $('#askinput');
  input.placeholder = T('askPlaceholder');
  input.value = '';
  setTimeout(() => input.focus(), 80);
}

function closeAsk() { $('#sheet').hidden = true; }

const AR_STOP = new Set(('ايه إيه ايش ماذا مين من امتى متى فين أين كام كم ليه ليش ازاي إزاي كيف هل هو هي هما في من على عن مع اللي الذي التي و او أو ما لا ان أن إن يا ده دي كده ذا هذه هذا ذلك كان كانت يكون تكون كل بعض غير بين بعد قبل عند لما حتى قد لقد ثم لكن بس').split(/\s+/));
const EN_STOP = new Set(('the a an of in on at to for from by with and or is are was were be been what who when where how why which that this these those it its as not no do does did can could will would should i you he she they we').split(/\s+/));

function norm(s) {
  return s
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function qTerms(q) {
  return norm(q).split(' ').filter((w) => w.length > 1 && !AR_STOP.has(w) && !EN_STOP.has(w));
}

function splitSentences(text) {
  const out = [];
  const parts = text.split(/(?<=[.!?؟۔…])\s+|\n+/);
  for (const p of parts) {
    const s = p.trim();
    if (s.length < 12) continue;
    out.push(s);
  }
  return out;
}

function termHit(word, term) {
  if (word === term) return 1;
  if (word.length > 3 && term.length > 3) {
    if (word.startsWith(term) || term.startsWith(word)) return 0.8;
    if (word.includes(term) || term.includes(word)) return 0.5;
  }
  return 0;
}

function answer(question, text) {
  const terms = qTerms(question);
  if (!terms.length) return { found: false, reason: 'noq' };
  const sents = splitSentences(text || '');
  if (!sents.length) return { found: false, reason: 'notext' };
  const scored = sents.map((s, i) => {
    const words = norm(s).split(' ');
    let score = 0;
    const hits = new Set();
    for (const term of terms) {
      let best = 0;
      for (const w of words) {
        const h = termHit(w, term);
        if (h > best) best = h;
      }
      if (best > 0) { score += best; hits.add(term); }
    }
    return { i, s, score, hits, len: s.length };
  });
  const best = scored.slice().sort((a, b) => b.score - a.score || a.i - b.i)[0];
  const coverage = best.hits.size / terms.length;
  if (!best || best.score < 1 || coverage < 0.5) return { found: false, reason: 'absent', terms };
  // pull the next sentence if it adds terms
  const idx = best.i;
  const quote = [best.s];
  const hits = new Set(best.hits);
  for (const j of [idx + 1, idx - 1]) {
    if (j < 0 || j >= scored.length) continue;
    if (scored[j].score > 0 && quote.length < 3 && scored[j].len < 400) {
      quote.push(scored[j].s);
      scored[j].hits.forEach((h) => hits.add(h));
    }
  }
  const ordered = idx + 1 < scored.length && quote.length > 1 && scored[idx + 1].score > 0
    ? [best.s, scored[idx + 1].s]
    : quote;
  return { found: true, quote: ordered.join(' '), terms: Array.from(hits) };
}

function renderAnswer(res, question) {
  const body = $('#sheet-body');
  body.innerHTML = '';
  if (res.found) {
    body.appendChild(el('div', null, T('askFound')));
    const q = el('div', 'quote');
    const terms = res.terms.slice().sort((a, b) => b.length - a.length);
    let rest = res.quote;
    const frag = document.createDocumentFragment();
    let guard = 0;
    while (rest && guard < 40) {
      guard++;
      let hitAt = -1;
      let hitLen = 0;
      let hitTerm = '';
      const lowRest = norm(rest);
      for (const term of terms) {
        const at = lowRest.indexOf(term);
        if (at >= 0 && (hitAt === -1 || at < hitAt)) { hitAt = at; hitLen = term.length; hitTerm = term; }
      }
      if (hitAt < 0) { frag.appendChild(document.createTextNode(rest)); break; }
      frag.appendChild(document.createTextNode(rest.slice(0, hitAt)));
      const mark = el('mark', null, rest.slice(hitAt, hitAt + hitLen));
      frag.appendChild(mark);
      rest = rest.slice(hitAt + hitLen);
    }
    q.appendChild(frag);
    body.appendChild(q);
    body.appendChild(el('div', 'src', '— ' + question));
    body.appendChild(el('div', 'hint', T('askHint')));
  } else {
    body.appendChild(el('div', null, T('askNone')));
    body.appendChild(el('div', 'hint', T('askHint')));
  }
}

/* ---------------- settings ---------------- */
function openSettings() {
  const sheet = $('#settings');
  sheet.hidden = false;
  renderSettings();
}

function renderSettings() {
  const box = $('#settings-in');
  box.innerHTML = '';
  const head = el('div', 'sheet-head');
  head.appendChild(el('strong', null, T('settings')));
  const close = el('button', 'ic');
  close.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  close.addEventListener('click', () => { $('#settings').hidden = true; });
  head.appendChild(close);
  box.appendChild(head);

  const wrap = el('div', 'set');

  const themeSec = el('div');
  themeSec.appendChild(el('h4', null, T('theme')));
  const tseg = el('div', 'seg');
  [['system', T('themeSystem')], ['light', T('themeLight')], ['dark', T('themeDark')]].forEach(([v, label]) => {
    const b = el('button', state.settings.theme === v ? 'on' : '', label);
    b.addEventListener('click', () => { state.settings.theme = v; saveSettings(); applySettings(); renderSettings(); });
    tseg.appendChild(b);
  });
  themeSec.appendChild(tseg);
  wrap.appendChild(themeSec);

  const sizeSec = el('div');
  sizeSec.appendChild(el('h4', null, T('textSize')));
  const sseg = el('div', 'seg');
  [1, 2, 3, 4].forEach((v) => {
    const b = el('button', state.settings.size === v ? 'on' : '', 'A');
    b.style.fontSize = (12 + v * 2) + 'px';
    b.addEventListener('click', () => { state.settings.size = v; saveSettings(); applySettings(); renderSettings(); });
    sseg.appendChild(b);
  });
  sizeSec.appendChild(sseg);
  wrap.appendChild(sizeSec);

  const engSec = el('div');
  engSec.appendChild(el('h4', null, T('engine')));
  const eseg = el('div', 'seg');
  [['bing', 'Bing'], ['ddg', 'DuckDuckGo']].forEach(([v, label]) => {
    const b = el('button', state.settings.engine === v ? 'on' : '', label);
    b.addEventListener('click', () => { state.settings.engine = v; saveSettings(); renderSettings(); });
    eseg.appendChild(b);
  });
  engSec.appendChild(eseg);
  wrap.appendChild(engSec);

  const langSec = el('div');
  langSec.appendChild(el('h4', null, T('language')));
  const lseg = el('div', 'seg');
  [['ar', 'العربية'], ['en', 'English']].forEach(([v, label]) => {
    const b = el('button', state.settings.lang === v ? 'on' : '', label);
    b.addEventListener('click', () => { state.settings.lang = v; state.lang = v; saveSettings(); applySettings(); renderSettings(); render(); });
    lseg.appendChild(b);
  });
  langSec.appendChild(lseg);
  wrap.appendChild(langSec);

  const dataSec = el('div');
  dataSec.appendChild(el('h4', null, T('data')));
  const clear = el('button', 'danger', T('clear'));
  clear.addEventListener('click', async () => {
    try {
      localStorage.clear();
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    } catch {}
    state.settings = Object.assign({}, DEFAULTS);
    state.lang = state.settings.lang;
    applySettings();
    state.tabs = [];
    state.active = -1;
    newTab(null);
    $('#settings').hidden = true;
  });
  dataSec.appendChild(clear);
  wrap.appendChild(dataSec);

  wrap.appendChild(el('div', 'privacyline', T('privacyLine')));
  box.appendChild(wrap);
}

function showShieldPop() {
  const pop = $('#shieldpop');
  const t = activeTab();
  if (!pop || !t || !t.doc || !t.doc.removed) {
    if (pop) pop.hidden = true;
    return;
  }
  pop.innerHTML = '';
  pop.appendChild(el('b', null, T('blockedTitle')));
  pop.appendChild(el('div', null, T('receipt', t.doc.removed)));
  pop.appendChild(el('div', null, T('receipt2')));
  pop.hidden = !pop.hidden;
}

/* ---------------- events ---------------- */
function wire() {
  $('#omni').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = $('#addr').value.trim();
    if (v) load(activeTab(), v);
  });
  const home = $('#btn-home');
  if (home) home.addEventListener('click', () => newTab(null));
  $('#btn-back').addEventListener('click', () => goBack(activeTab()));
  $('#btn-fwd').addEventListener('click', () => goForward(activeTab()));
  $('#btn-reload').addEventListener('click', () => {
    const t = activeTab();
    if (!t) return;
    if (t.view === 'search') load(t, t.query, { push: false });
    else if (t.url) load(t, t.url, { push: false });
  });
  $('#btn-newtab').addEventListener('click', () => newTab(null));
  $('#btn-settings').addEventListener('click', openSettings);
  $('#btn-shield').addEventListener('click', (e) => {
    e.stopPropagation();
    showShieldPop();
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#shieldpop') && !e.target.closest('#btn-shield')) $('#shieldpop').hidden = true;
  });
  $('#sheet-close').addEventListener('click', closeAsk);
  $('#sheet').addEventListener('click', (e) => { if (e.target.id === 'sheet') closeAsk(); });
  $('#askform').addEventListener('submit', async (e) => {
    e.preventDefault();
    const t = activeTab();
    const q = $('#askinput').value.trim();
    const body = $('#sheet-body');
    if (!q) { body.innerHTML = ''; body.appendChild(el('div', null, T('askEmpty'))); return; }
    if (!t || !t.doc) return;
    body.innerHTML = '';
    body.appendChild(el('div', 'hint', T('searching')));
    let res = await apiPost('ask', { q, text: (t.doc.text || '').slice(0, 200000) });
    if (!res || typeof res.found !== 'boolean') res = answer(q, t.doc.text || '');
    renderAnswer(res, q);
  });
  $('#addr').addEventListener('focus', (e) => e.target.select());
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); state.installPrompt = e; });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeAsk(); $('#menu') && ($('#menu').hidden = true); $('#settings').hidden = true; $('#shieldpop').hidden = true; }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'l') { e.preventDefault(); $('#addr').focus(); }
  });
}

/* ---------------- boot ---------------- */
function boot() {
  wire();
  newTab(null);
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
