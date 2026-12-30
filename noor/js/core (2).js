/* ================= core: helpers, store, router, shell ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const el = (tag, cls, html) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
};
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* arabic-indic digits for content counts, western for clocks */
const AR_D = '٠١٢٣٤٥٦٧٨٩';
const arN = (n) => String(n).replace(/\d/g, d => AR_D[+d]);
const fmtTime = (s) => {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60), x = Math.floor(s % 60);
  return m + ':' + String(x).padStart(2, '0');
};
const fmtBytes = (b) => b > 1048576 ? (b / 1048576).toFixed(1) + ' م.ب' : Math.max(1, Math.round(b / 1024)) + ' ك.ب';
const normalizeAr = (s) => String(s || '')
  .replace(/[\u0610-\u061A\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ة/g, 'ه')
  .replace(/\s+/g, ' ').trim();

const store = {
  get(k, d) { try { const v = localStorage.getItem('noor:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('noor:' + k, JSON.stringify(v)); } catch (e) { } },
  del(k) { try { localStorage.removeItem('noor:' + k); } catch (e) { } }
};

const toast = (msg, ms = 2200) => {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.hidden = true; }, ms);
};

/* ---------- bottom sheet ---------- */
const sheet = {
  open(html) {
    const s = $('#sheet');
    $('#sheet-body').innerHTML = html;
    s.hidden = false;
    document.body.style.overflow = 'hidden';
  },
  close() {
    $('#sheet').hidden = true;
    document.body.style.overflow = '';
  }
};
document.addEventListener('click', e => {
  if (e.target.id === 'sheet') sheet.close();
});

/* ---------- icons ---------- */
const I = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/></svg>',
  beads: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><circle cx="19" cy="9" r="2"/><circle cx="19" cy="17" r="2"/><circle cx="12" cy="20" r="2"/><circle cx="5" cy="17" r="2"/><circle cx="5" cy="9" r="2"/></svg>',
  hadith: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.53.85l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="3.6" height="14" rx="1.4"/><rect x="13.9" y="5" width="3.6" height="14" rx="1.4"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5.5v13a1 1 0 0 0 1.6.8l8.4-6.5a1 1 0 0 0 0-1.6L7.6 4.7A1 1 0 0 0 6 5.5z"/><rect x="17" y="5" width="2.4" height="14" rx="1.2"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 5.5v13a1 1 0 0 1-1.6.8L8 12.8a1 1 0 0 1 0-1.6l8.4-6.5A1 1 0 0 1 18 5.5z"/><rect x="4.6" y="5" width="2.4" height="14" rx="1.2"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M4 20h16"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 6.5"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m14 6-6 6 6 6"/></svg>',
  chevronL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m10 6 6 6-6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  repeat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2.5 20.5 6 17 9.5"/><path d="M20.5 6H7A3.5 3.5 0 0 0 3.5 9.5V11"/><path d="M7 21.5 3.5 18 7 14.5"/><path d="M3.5 18H17a3.5 3.5 0 0 0 3.5-3.5V13"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3.5 20 7l-4 3.5"/><path d="M16 13.5 20 17l-4 3.5"/><path d="M4 7h3.5c1.6 0 2.7.8 3.6 2l2.8 4c.9 1.2 2 2 3.6 2H20"/><path d="M4 17h3.5c1.6 0 2.7-.8 3.6-2"/><path d="M14 9c.9-1.2 2-2 3.6-2H20"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  qibla: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>',
  dreams: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/><path d="M15 4.5 15.6 6l1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z"/></svg>',
  apps: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.1-1.55 1.7 1.7 0 0 0-1.88.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.9a1.7 1.7 0 0 0-.34-1.88l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9v.09a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/></svg>',
  duas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/></svg>',
  bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>'
};

/* ---------- data loading with cache ---------- */
const cacheMem = new Map();
const loadJSON = async (path) => {
  if (cacheMem.has(path)) return cacheMem.get(path);
  const r = await fetch(path, { cache: 'force-cache' });
  if (!r.ok) throw new Error('تعذّر تحميل ' + path);
  const j = await r.json();
  cacheMem.set(path, j);
  return j;
};

/* ---------- theme ---------- */
const theme = {
  get() { return store.get('theme', 'dark'); },
  apply() {
    const t = this.get();
    document.documentElement.setAttribute('data-theme', t);
    const m = document.querySelector('meta[name=theme-color]');
    if (m) m.setAttribute('content', t === 'dark' ? '#08080C' : '#F6F3EE');
  },
  toggle() {
    store.set('theme', this.get() === 'dark' ? 'light' : 'dark');
    this.apply();
    renderShell();
  }
};

/* ---------- router ---------- */
const ROUTES = {};
const route = (name, def) => { ROUTES[name] = def; };
let currentRoute = null;

function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const parts = h.split('/').filter(Boolean);
  return { name: parts[0] || 'home', params: parts.slice(1) };
}

function go(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

async function render() {
  const { name, params } = parseHash();
  const def = ROUTES[name] || ROUTES.home;
  currentRoute = { name, params };
  renderShell();
  const view = $('#view');
  view.scrollTop = 0;
  window.scrollTo(0, 0);
  try {
    await def.render(view, params);
  } catch (e) {
    view.innerHTML = '<div class="empty">حصل خطأ في تحميل الصفحة.<br><span class="small">' + esc(e.message) + '</span></div>';
    console.error(e);
  }
}

const TABS = [
  { id: 'home', label: 'الرئيسية', icon: 'home', route: '#/' },
  { id: 'quran', label: 'القرآن', icon: 'book', route: '#/quran' },
  { id: 'adhkar', label: 'الأذكار', icon: 'beads', route: '#/adhkar' },
  { id: 'hadith', label: 'الأحاديث', icon: 'hadith', route: '#/hadith' },
  { id: 'more', label: 'المزيد', icon: 'more', route: '#/more' }
];

function activeTab(name) {
  if (['quran', 'tafsir', 'qsearch'].includes(name)) return 'quran';
  if (['adhkar', 'adhkar-cat'].includes(name)) return 'adhkar';
  if (['hadith', 'hadith-book', 'hadith-ch'].includes(name)) return 'hadith';
  if (['more', 'prayer', 'qibla', 'tasbih', 'dreams', 'dream', 'apps', 'sources', 'settings', 'names', 'duas'].includes(name)) return 'more';
  return 'home';
}

function renderShell() {
  const { name } = currentRoute || { name: 'home' };
  const def = ROUTES[name] || ROUTES.home;
  /* topbar */
  const tb = $('#topbar');
  const showPlay = ['home', 'quran', 'adhkar', 'hadith', 'more'].includes(name);
  tb.innerHTML = `
    <div class="tb-icon"><img src="${CONFIG.icon}" alt=""></div>
    <div class="tb-text">
      <h1>${def.title || (CONFIG.appName + ' <span class="accent">' + CONFIG.appSub + '</span>')}</h1>
      <p class="tb-sub">${def.sub || CONFIG.tagline}</p>
    </div>
    <div class="tb-actions">
      ${showPlay ? `<button class="pill-btn" id="tbPlay">${I.play} تشغيل</button>` : ''}
      <a class="icon-btn" id="tbMenu" href="#/menu" aria-label="قائمة الاختصار">${I.list}</a>
      <button class="icon-btn" id="tbTheme">${theme.get() === 'dark' ? I.moon : I.sun}</button>
    </div>`;
  const tp = $('#tbPlay');
  if (tp) tp.onclick = () => { if (typeof Audio2 !== 'undefined') Audio2.resumeLast(); };
  $('#tbTheme').onclick = () => theme.toggle();

  /* tabbar */
  const act = activeTab(name);
  $('#tabbar').innerHTML = TABS.map(t => `
    <a class="tab ${t.id === act ? 'on' : ''}" href="${t.route}">
      ${I[t.icon]}<span>${t.label}</span>
    </a>`).join('');

  /* footer */
  $('#footer').innerHTML = `<div class="ft-in"><span class="mark"></span>
      <span class="logo">الطوفان <b>سوشيال</b></span>
      <span class="small">• ${esc(CONFIG.appName)} ${esc(CONFIG.version)}</span></div>`;
}

window.addEventListener('hashchange', render);
document.addEventListener('DOMContentLoaded', () => {
  theme.apply();
  render();
});
