/* ================= الفقه والتعاليم ================= */
const FIQH_SOURCES = {
  shafii: { file: './data/fiqh.json', label: 'عمدة السالك', madhhab: 'شافعي' },
  hanbali: { file: './data/rawd.json', label: 'زاد المستقنع + الروض المربع', madhhab: 'حنبلي' }
};
const Fiqh = {
  cache: {},
  q: '',
  async load(src) {
    if (this.cache[src]) return this.cache[src];
    const d = await loadJSON(FIQH_SOURCES[src].file);
    this.cache[src] = d;
    return d;
  },
  async render(view, params) {
    let src = 'shafii', idx = null;
    if (params && params[0]) {
      if (FIQH_SOURCES[params[0]]) { src = params[0]; idx = params[1] != null ? +params[1] : null; }
      else idx = +params[0];
    }
    view.innerHTML = '<div class="loader"><div class="spin"></div>جارٍ تحميل الكتاب…</div>';
    const d = await this.load(src);
    if (idx != null) return this.renderChapter(view, src, d, idx);
    const draw = () => {
      const q = normalizeAr(this.q);
      const chs = d.chapters.map((c, i) => ({ c, i })).filter(x => !q ||
        normalizeAr(x.c.title).includes(q) ||
        x.c.paras.some(p => normalizeAr(p).includes(q)));
      const groups = [];
      chs.forEach(x => {
        let g = groups.find(y => y.name === x.c.group);
        if (!g) { g = { name: x.c.group, items: [] }; groups.push(g); }
        g.items.push(x);
      });
      view.innerHTML = `
        <div class="seg">
          ${Object.keys(FIQH_SOURCES).map(k => `<button class="${k === src ? 'on' : ''}" data-s="${k}">${esc(FIQH_SOURCES[k].madhhab)}</button>`).join('')}
        </div>
        <div class="search">${I.search}<input id="fSearch" placeholder="ابحث في الأبواب…" value="${esc(this.q)}"></div>
        <div class="feature"><div class="f-ico">${I.book}</div>
          <div><h3>${esc(d.meta.title)}</h3><p>${esc(d.meta.author)}</p></div></div>
        ${groups.map(g => `<div class="section-head"><h2>${esc(g.name)}</h2><span class="count">${arN(g.items.length)}</span></div>
          <div class="rows">${g.items.map(x => `
            <div class="row" data-c="${x.i}">
              <div class="row-art"><span class="art-n" style="font-size:14px">${arN(x.i + 1)}</span></div>
              <div class="row-main"><p class="t" style="font-size:15px">${esc(x.c.title)}</p>
              <p class="s">${arN(x.c.paras.length)} نصًّا</p></div>
              <span class="round-arrow">${I.chevron}</span></div>`).join('')}</div>`).join('')}
        <div class="card" style="margin-top:14px">
          <h3>${I.info} عن المصدر</h3>
          <p class="small muted" style="line-height:1.9;margin:0">${esc(d.meta.source)}.</p>
          <p class="small muted" style="line-height:1.9;margin:8px 0 0">النص كما ورد في المصدر بدون إضافة أو شرح من عندنا. للفتوى في مسألة معينة ارجع لدار الإفتاء أو عالم موثوق.</p>
        </div>`;
      $('#fSearch').oninput = e => { this.q = e.target.value; clearTimeout(this._t); this._t = setTimeout(draw, 240); };
      $$('#view [data-s]').forEach(b => b.onclick = () => { this.q = ''; go('#/fiqh/' + b.dataset.s); });
      $$('#view [data-c]').forEach(r => r.onclick = () => go('#/fiqh/' + src + '/' + r.dataset.c));
    };
    draw();
  },
  async renderChapter(view, src, d, i) {
    const c = d.chapters[i];
    if (!c) { view.innerHTML = '<div class="empty">هذا الباب غير موجود</div>'; return; }
    const scale = store.get('bodyScale', 1);
    view.innerHTML = `
      <div class="section-head"><button class="round-arrow" id="fb">${I.chevronL}</button>
        <h2 style="font-size:16px">${esc(c.title)}</h2></div>
      <div class="fp-extra" style="margin:0 0 12px">
        <button class="pill-btn ghost" id="fMinus">أ −</button>
        <button class="pill-btn ghost" id="fPlus">أ +</button>
      </div>
      <p class="small muted" style="margin:0 4px 12px">${esc(FIQH_SOURCES[src].madhhab)} • ${esc(d.meta.title)}</p>
      <div id="fBody" style="--body:${Math.round(19 * scale)}px">
      ${c.paras.map(p => p.startsWith('§§ ')
        ? `<p class="dream-h">${esc(p.slice(3))}</p>`
        : `<p class="dream-p">${esc(p)}</p>`).join('')}
      </div>
      <div class="card" style="margin-top:14px"><p class="small muted" style="margin:0;line-height:1.9">المصدر: ${esc(d.meta.source)}</p></div>`;
    $('#fb').onclick = () => go('#/fiqh/' + src);
    const setScale = (v) => {
      const sc = Math.max(0.8, Math.min(1.8, Math.round(v * 10) / 10));
      store.set('bodyScale', sc);
      $('#fBody').style.setProperty('--body', Math.round(19 * sc) + 'px');
      toast('حجم الخط ' + Math.round(sc * 100) + '%', 1200);
    };
    $('#fPlus').onclick = () => setScale(store.get('bodyScale', 1) + 0.1);
    $('#fMinus').onclick = () => setScale(store.get('bodyScale', 1) - 0.1);
    window.scrollTo(0, 0);
  }
};
route('fiqh', { title: 'الفقه <span class="accent">والتعاليم</span>', sub: 'شافعي وحنبلي • بمصدر', render: (v, p) => Fiqh.render(v, p) });
