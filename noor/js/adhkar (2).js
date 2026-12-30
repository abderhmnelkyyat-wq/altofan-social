/* ================= الأذكار والأدعية ================= */
const Adhkar = {
  data: null,
  tab: 'adhkar',
  q: '',

  async load() {
    if (this.data) return this.data;
    this.data = await loadJSON('./data/adhkar.json');
    return this.data;
  },

  async renderList(view, params) {
    view.innerHTML = '<div class="loader"><div class="spin"></div>جارٍ تحميل الأذكار…</div>';
    await this.load();
    if (params && params[0]) return this.renderCategory(view, +params[0]);
    const draw = () => {
      const q = normalizeAr(this.q);
      const cats = this.data.categories.filter(c => !q || normalizeAr(c.name).includes(q));
      view.innerHTML = `
        <div class="search">${I.search}<input id="aSearch" placeholder="ابحث في الأذكار…" value="${esc(this.q)}"></div>
        <div class="seg" id="aSeg">
          <button class="${this.tab === 'adhkar' ? 'on' : ''}" data-t="adhkar">الأذكار</button>
          <button class="${this.tab === 'duas' ? 'on' : ''}" data-t="duas">الأدعية</button>
          <button class="${this.tab === 'names' ? 'on' : ''}" data-t="names">الأسماء الحسنى</button>
          <button class="${this.tab === 'ruqiya' ? 'on' : ''}" data-t="ruqiya">الرقية</button>
        </div>
        <div id="aBody"></div>`;
      $('#aSearch').oninput = e => { this.q = e.target.value; draw(); const i = $('#aSearch'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } };
      $$('#aSeg button').forEach(b => b.onclick = () => { this.tab = b.dataset.t; draw(); });
      const body = $('#aBody');
      if (this.tab === 'adhkar') {
        body.innerHTML = `<div class="section-head"><h2>أبواب الأذكار</h2><span class="count">${arN(cats.length)} باب</span></div>
          <div class="rows">${cats.map(c => {
          const i = this.data.categories.indexOf(c);
          return `<div class="row" data-c="${i}">
              <div class="row-art">${I.beads}</div>
              <div class="row-main"><p class="t">${esc(c.name)}</p><p class="s">${arN(c.items.length)} ذكر</p></div>
              <span class="round-arrow">${I.chevron}</span></div>`;
        }).join('')}</div>`;
        $$('#aBody [data-c]').forEach(r => r.onclick = () => go('#/adhkar/' + r.dataset.c));
      } else if (this.tab === 'duas') {
        const ds = this.data.duas.filter(d => !q || normalizeAr(d.t).includes(q));
        body.innerHTML = `<div class="section-head"><h2>أدعية</h2><span class="count">${arN(ds.length)} دعاء</span></div>` +
          ds.map(d => `<div class="dhikr"><p class="d-t">${esc(d.t)}</p>
            <div class="d-f"><span class="tag ${d.k === 'قرآنية' ? 'blue' : ''}">${esc(d.k)}</span>
            <span class="d-r">${esc(d.r || '')}</span></div></div>`).join('');
      } else if (this.tab === 'names') {
        const ns = this.data.names.filter(n => !q || normalizeAr(n.n).includes(q));
        body.innerHTML = `<div class="section-head"><h2>أسماء الله الحسنى</h2><span class="count">${arN(ns.length)} اسم</span></div>` +
          ns.map(n => `<div class="dhikr"><p class="d-t" style="font-size:22px;text-align:center;margin-bottom:6px">${esc(n.n)}</p>
            <p class="small muted" style="line-height:1.8">${esc(n.m)}</p></div>`).join('');
      } else {
        const rs = this.data.ruqiya.filter(d => !q || normalizeAr(d.t).includes(q));
        body.innerHTML = `<div class="section-head"><h2>الرقية الشرعية</h2><span class="count">${arN(rs.length)} نص</span></div>` +
          rs.map(d => `<div class="dhikr"><p class="d-t">${esc(d.t)}</p>
            <div class="d-f"><span class="d-r">${esc(d.r || '')}</span></div></div>`).join('');
      }
    };
    draw();
  },

  async renderCategory(view, idx) {
    await this.load();
    const c = this.data.categories[idx];
    if (!c) { view.innerHTML = '<div class="empty">هذا الباب غير موجود</div>'; return; }
    const prog = store.get('adhkarProg', {});
    view.innerHTML = `
      <div class="section-head"><button class="round-arrow" id="back">${I.chevronL}</button>
        <h2 style="font-size:19px">${esc(c.name)}</h2><span class="count">${arN(c.items.length)}</span></div>
      ${c.items.map((it, i) => {
      const key = idx + ':' + i;
      const done = prog[key] || 0;
      return `<div class="dhikr">
          <p class="d-t">${esc(it.t)}</p>
          <div class="d-f">
            ${it.r ? `<span class="d-r">${esc(it.r)}</span>` : '<span class="d-r"></span>'}
            ${it.c > 1 ? `<button class="count-btn ${done >= it.c ? 'done' : ''}" data-k="${key}" data-c="${it.c}">
              ${done >= it.c ? I.check : ''} ${arN(Math.min(done, it.c))}/${arN(it.c)}</button>`
          : `<button class="count-btn" data-k="${key}" data-c="1">${I.check}</button>`}
          </div></div>`;
    }).join('')}`;
    $('#back').onclick = () => go('#/adhkar');
    $$('#view .count-btn').forEach(b => b.onclick = () => {
      const k = b.dataset.k, max = +b.dataset.c;
      const p = store.get('adhkarProg', {});
      const cur = (p[k] || 0) + 1;
      if (cur > max) { p[k] = 0; store.set('adhkarProg', p); b.classList.remove('done'); b.textContent = '٠/' + arN(max); return; }
      p[k] = cur; store.set('adhkarProg', p);
      if (cur >= max) { b.classList.add('done'); b.innerHTML = I.check + ' ' + arN(max) + '/' + arN(max); if (navigator.vibrate) navigator.vibrate(30); }
      else b.textContent = arN(cur) + '/' + arN(max);
    });
  }
};

route('adhkar', {
  title: 'الأذكار <span class="accent">والأدعية</span>', sub: 'حصن المسلم • أدعية • أسماء الله الحسنى',
  render: (v, p) => Adhkar.renderList(v, p)
});
