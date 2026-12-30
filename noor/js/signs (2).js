/* ================= إرشادات وتوعية: أشراط الساعة ================= */
const Signs = {
  data: null,
  async load() {
    if (this.data) return this.data;
    this.data = await loadJSON('./data/signs.json');
    return this.data;
  },
  async render(view, params) {
    view.innerHTML = '<div class="loader"><div class="spin"></div>جارٍ التحميل…</div>';
    await this.load();
    if (params && params[0] != null) return this.renderGroup(view, +params[0]);
    const d = this.data;
    view.innerHTML = `
      <div class="feature"><div class="f-ico">${I.info}</div>
        <div><h3>${esc(d.meta.title)}</h3><p>${arN(d.meta.groups)} موضوعًا • ${arN(d.meta.hadiths)} حديثًا من الصحيحين</p></div></div>
      <div class="rows">${d.groups.map((g, i) => `
        <div class="row" data-g="${i}">
          <div class="row-art"><span class="art-n" style="font-size:14px">${arN(i + 1)}</span></div>
          <div class="row-main"><p class="t" style="font-size:15px">${esc(g.title)}</p>
          <p class="s">${arN(g.hadiths.length)} أحاديث</p></div>
          <span class="round-arrow">${I.chevron}</span></div>`).join('')}</div>
      <div class="card" style="margin-top:14px">
        <h3>${I.info} منهج القسم</h3>
        <p class="small muted" style="line-height:1.9;margin:0">${esc(d.meta.note)}</p>
        <p class="small muted" style="line-height:1.9;margin:8px 0 0">المصدر: ${esc(d.meta.source)}.</p>
      </div>`;
    $$('#view [data-g]').forEach(r => r.onclick = () => go('#/signs/' + r.dataset.g));
  },
  async renderGroup(view, i) {
    await this.load();
    const g = this.data.groups[i];
    if (!g) { view.innerHTML = '<div class="empty">هذا الموضوع غير موجود</div>'; return; }
    view.innerHTML = `
      <div class="section-head"><button class="round-arrow" id="sb">${I.chevronL}</button>
        <h2 style="font-size:17px">${esc(g.title)}</h2></div>
      ${g.hadiths.map(h => `<div class="hadith">
          <div class="h-n"><span>${esc(h.b)} • حديث ${arN(h.n)}</span>${h.g ? `<span class="tag">${esc(h.g)}</span>` : ''}</div>
          <div class="h-t">${esc(h.t)}</div></div>`).join('')}
      <div class="card"><p class="small muted" style="margin:0;line-height:1.9">المصدر: ${esc(this.data.meta.source)}. النص معروض كما ورد، والترتيب والتفسير موكولان لأهل العلم.</p></div>`;
    $('#sb').onclick = () => go('#/signs');
    window.scrollTo(0, 0);
  }
};
route('signs', { title: 'إرشادات <span class="accent">وتوعية</span>', sub: 'أشراط الساعة في الصحيحين', render: (v, p) => Signs.render(v, p) });
