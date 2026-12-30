/* ================= كتب الأحاديث ================= */
const fetchJSONProgress = (url, onProgress) => new Promise((resolve, reject) => {
  const xhr = new XMLHttpRequest();
  xhr.open('GET', url, true);
  xhr.responseType = 'text';
  xhr.onprogress = e => { if (e.lengthComputable && onProgress) onProgress(e.loaded, e.total); };
  xhr.onload = () => {
    if (xhr.status >= 200 && xhr.status < 300) {
      try { resolve(JSON.parse(xhr.responseText)); } catch (err) { reject(err); }
    } else reject(new Error('HTTP ' + xhr.status));
  };
  xhr.onerror = () => reject(new Error('network'));
  xhr.send();
});

const Hadith = {
  index: null,
  books: new Map(),
  q: '',

  async loadIndex() {
    if (this.index) return this.index;
    this.index = await loadJSON('./data/hadith/index.json');
    return this.index;
  },

  async renderList(view) {
    view.innerHTML = '<div class="loader"><div class="spin"></div>جارٍ تحميل قائمة الكتب…</div>';
    const idx = await this.loadIndex();
    const total = idx.reduce((a, b) => a + b.count, 0);
    view.innerHTML = `
      <div class="feature"><div class="f-ico">${I.hadith}</div>
        <div><h3>${arN(total)} حديثًا</h3><p>${arN(idx.length)} كتب في ${arN(idx.reduce((a, b) => a + b.chapters, 0))} بابًا — النص كامل مع التخريج</p></div></div>
      <div class="section-head"><h2>الكتب</h2><span class="count">${arN(idx.length)}</span></div>
      <div class="rows">${idx.map(b => `
        <div class="row" data-b="${b.slug}">
          <div class="row-art">${I.book}</div>
          <div class="row-main"><p class="t">${esc(b.name)}</p>
            <p class="s">${arN(b.count)} حديثًا • ${arN(b.chapters)} بابًا${b.slug === 'ahmed' ? ' • مختصر' : ''}</p></div>
          <span class="round-arrow">${I.chevron}</span></div>`).join('')}</div>
      <p class="small muted" style="margin-top:14px;line-height:1.8">المصدر: sunnah.com عبر مجموعتي AhmedBaset/hadith-json و fawazahmed0/hadith-api. الأحكام والتخريج معروضة كما وردت في المصدر.</p>`;
    $$('#view [data-b]').forEach(r => r.onclick = () => go('#/hadith/' + r.dataset.b));
  },

  async getBook(slug, view) {
    if (this.books.has(slug)) return this.books.get(slug);
    const box = el('div', 'loader');
    box.innerHTML = '<div class="spin"></div><span id="bkTxt">جارٍ تحميل الكتاب…</span><div class="bar" style="width:200px"><i id="bkBar"></i></div>';
    view.prepend(box);
    const b = await fetchJSONProgress('./data/hadith/' + slug + '.json', (l, t) => {
      const bar = document.getElementById('bkBar'); const txt = document.getElementById('bkTxt');
      if (bar) bar.style.width = Math.round(100 * l / t) + '%';
      if (txt) txt.textContent = 'جارٍ تحميل الكتاب… ' + fmtBytes(l);
    });
    box.remove();
    this.books.set(slug, b);
    return b;
  },

  async renderBook(view, params) {
    const slug = params[0];
    view.innerHTML = '<div class="loader"><div class="spin"></div>جارٍ تحميل الكتاب…</div>';
    let b;
    try { b = await this.getBook(slug, view); }
    catch (e) { view.innerHTML = '<div class="empty">تعذّر تحميل الكتاب.<br><span class="small">اتصل بالإنترنت وأعد المحاولة.</span></div>'; return; }
    const draw = (q) => {
      view.innerHTML = `
        <div class="section-head"><button class="round-arrow" id="hb">${I.chevronL}</button>
          <h2 style="font-size:19px">${esc(b.name)}</h2></div>
        <p class="small muted" style="margin:0 4px 10px">${esc(b.author)} • ${arN(b.count)} حديثًا${slug === 'ahmed' ? ' • مختصر' : ''}</p>
        <div class="search">${I.search}<input id="hSearch" placeholder="ابحث داخل ${esc(b.name)}…" value="${esc(q || '')}"></div>
        <div id="hBody"></div>`;
      $('#hb').onclick = () => go('#/hadith');
      const body = $('#hBody');
      const showChapters = () => {
        body.innerHTML = `<div class="section-head"><h2>الأبواب</h2><span class="count">${arN(b.chapters.length)}</span></div>
          <div class="rows">${b.chapters.map((c, i) => `
            <div class="row" data-c="${i}">
              <div class="row-art"><span class="art-n" style="font-size:15px">${arN(i + 1)}</span></div>
              <div class="row-main"><p class="t" style="font-size:15px">${esc(c.name || 'باب ' + (i + 1))}</p>
                <p class="s">${arN(c.hadiths.length)} حديث</p></div>
              <span class="round-arrow">${I.chevron}</span></div>`).join('')}</div>`;
        $$('#hBody [data-c]').forEach(r => r.onclick = () => go('#/hadith/' + slug + '/' + r.dataset.c));
      };
      const search = (term) => {
        const nq = normalizeAr(term);
        if (nq.length < 2) return showChapters();
        const out = [];
        for (const c of b.chapters) {
          for (const h of c.hadiths) {
            if (normalizeAr(h.t).includes(nq)) out.push({ c, h });
            if (out.length >= 150) break;
          }
          if (out.length >= 150) break;
        }
        body.innerHTML = out.length ? `<div class="section-head"><h2>نتائج البحث</h2><span class="count">${arN(out.length)}${out.length >= 150 ? '+' : ''}</span></div>` +
          out.map(x => this.html(x.h, x.c, term)).join('')
          : '<div class="empty">لا توجد نتائج.</div>';
      };
      $('#hSearch').oninput = e => { clearTimeout(this._t); this._t = setTimeout(() => search(e.target.value), 240); };
      showChapters();
    };
    draw(this.q);
  },

  html(h, ch, term) {
    const txt = term ? hl(h.t, term) : esc(h.t);
    return `<div class="hadith">
      <div class="h-n"><span>حديث ${arN(h.n)}</span>${ch ? `<span class="tag">${esc((ch.name || '').replace(/^(كتاب|باب)\s*/, ''))}</span>` : ''}</div>
      <div class="h-t">${txt}</div>
      ${h.g ? `<div class="h-g">${esc(h.g)}</div>` : ''}</div>`;
  },

  async renderChapter(view, params) {
    const [slug, ci] = params;
    view.innerHTML = '<div class="loader"><div class="spin"></div>جارٍ التحميل…</div>';
    const b = await this.getBook(slug, view).catch(() => null);
    if (!b) { view.innerHTML = '<div class="empty">تعذّر تحميل الكتاب.</div>'; return; }
    const c = b.chapters[+ci];
    if (!c) { view.innerHTML = '<div class="empty">هذا الباب غير موجود.</div>'; return; }
    view.innerHTML = `
      <div class="section-head"><button class="round-arrow" id="cb">${I.chevronL}</button>
        <h2 style="font-size:17px">${esc(c.name || 'باب')}</h2><span class="count">${arN(c.hadiths.length)}</span></div>
      <p class="small muted" style="margin:0 4px 12px">${esc(b.name)}</p>
      ${c.hadiths.map(h => this.html(h, null)).join('')}`;
    $('#cb').onclick = () => go('#/hadith/' + slug);
    window.scrollTo(0, 0);
  }
};

route('hadith', {
  title: 'كتب <span class="accent">الأحاديث</span>', sub: 'البخاري • مسلم • السنن',
  render: (v, p) => {
    if (!p || !p[0]) return Hadith.renderList(v);
    if (p.length === 1) return Hadith.renderBook(v, p);
    return Hadith.renderChapter(v, p);
  }
});
