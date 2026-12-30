/* ================= البحث الشامل ================= */
const GSearch = {
  q: '',
  cache: null,
  async load() {
    if (this.cache) return this.cache;
    const q = await loadJSON('./data/quran.json');
    const a = await loadJSON('./data/adhkar.json');
    let fiqh = null, dreams = null;
    try { fiqh = await loadJSON('./data/fiqh.json'); } catch (e) { }
    try { dreams = await loadJSON('./data/dreams.json'); } catch (e) { }
    this.cache = { q, a, fiqh, dreams };
    return this.cache;
  },
  search(term) {
    const n = normalizeAr(term);
    if (n.length < 2) return [];
    const d = this.cache;
    const out = [];
    const hit = (t) => normalizeAr(t || '').includes(n);
    /* القرآن */
    const qs = [];
    d.q.surahs.forEach(s => s.ayahs.forEach(ay => { if (hit(ay.t)) qs.push({ t: ay.t, s: 'سورة ' + s.name + ' — الآية ' + arN(ay.n), go: '#/quran/' + s.n + '?a=' + ay.n }); }));
    out.push({ k: 'القرآن', items: qs });
    /* الأذكار */
    const as = [];
    (d.a.categories || []).forEach(c => (c.items || []).forEach(it => { if (hit(it.t) || hit(c.name)) as.push({ t: it.t, s: c.name, go: '#/adhkar' }); }));
    (d.a.duas || []).forEach(it => { if (hit(it.t)) as.push({ t: it.t, s: 'أدعية', go: '#/adhkar' }); });
    out.push({ k: 'الأذكار والأدعية', items: as });
    /* الفقه */
    const fs = [];
    if (d.fiqh) {
      (d.fiqh.chapters || []).forEach(c => {
        (c.paras || []).forEach(p => { const t = typeof p === 'string' ? p : (p.t || ''); if (hit(t)) fs.push({ t, s: (c.title || '') + (c.group ? ' • ' + c.group : ''), go: '#/fiqh' }); });
      });
    }
    out.push({ k: 'الفقه والتعاليم', items: fs });
    /* الأحلام */
    const ds = [];
    if (d.dreams) {
      (d.dreams.chapters || []).forEach(c => (c.paras || []).forEach(p => {
        const t = typeof p === 'string' ? p : (p.t || '');
        if (hit(t)) ds.push({ t, s: c.title || '', go: '#/dreams' });
      }));
    }
    out.push({ k: 'تفسير الأحلام', items: ds });
    return out;
  },
  async render(view, params) {
    view.innerHTML = '<div class="loader"><div class="spin"></div>جارٍ تحضير البحث…</div>';
    await this.load();
    const draw = () => {
      const res = this.search(this.q);
      const total = res.reduce((a, r) => a + r.items.length, 0);
      view.innerHTML = `<div class="search">${I.search}<input id="gsIn" placeholder="ابحث في التطبيق كله…" value="${esc(this.q)}"></div>
        ${this.q.length < 2 ? '<p class="small muted" style="margin:12px 4px">اكتب حرفين على الأقل.</p>' : `
        <p class="small muted" style="margin:10px 4px">${arN(total)} نتيجة في ${arN(res.filter(r => r.items.length).length)} أقسام</p>
        ${res.map(r => r.items.length ? `<div class="section-head"><h2>${r.k}</h2><span class="count">${arN(r.items.length)}</span></div>
          <div class="rows">${r.items.slice(0, 6).map(it => `
            <div class="row" data-go="${it.go}">
              <div class="row-main"><p class="t" style="font-size:14px;line-height:1.8">${esc((it.t || '').slice(0, 120))}</p><p class="s">${esc(it.s)}</p></div>
              <span class="round-arrow">${I.chevron}</span></div>`).join('')}</div>` : '').join('')}
        <div class="card" style="margin-top:12px"><p class="small muted" style="margin:0;line-height:1.9">البحث في الأحاديث (٤٢٨٣٩ حديثًا) منفصل لأنه يحتاج تحميل الكتاب أولًا — <a href="#/hadith" style="color:var(--orange)">ابحث داخل كتب الحديث</a>.</p></div>`}`;
      const inp = $('#gsIn');
      inp.oninput = e => { this.q = e.target.value; draw(); const i = $('#gsIn'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); };
      $$('#view [data-go]').forEach(r => r.onclick = () => go(r.dataset.go));
    };
    draw();
  }
};
route('gsearch', { title: 'البحث <span class="accent">الشامل</span>', sub: 'كل الأقسام مرة واحدة', render: (v, p) => GSearch.render(v, p) });
