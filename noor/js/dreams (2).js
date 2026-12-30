/* ================= تفسير الأحلام ================= */
const Dreams = {
  data: null,
  q: '',

  async load() {
    if (this.data) return this.data;
    this.data = await loadJSON('./data/dreams.json');
    return this.data;
  },

  async render(view, params) {
    view.innerHTML = '<div class="loader"><div class="spin"></div>جارٍ تحميل الكتاب…</div>';
    await this.load();
    if (params && params[0]) return this.renderChapter(view, +params[0]);
    const draw = () => {
      const q = normalizeAr(this.q);
      let results = [];
      if (q.length >= 2) {
        for (const c of this.data.chapters) {
          for (const p of c.paras) {
            const txt = typeof p === 'string' ? p : p.h;
            if (txt && normalizeAr(txt).includes(q)) results.push({ c, p: txt });
            if (results.length >= 200) break;
          }
          if (results.length >= 200) break;
        }
      }
      view.innerHTML = `
        <div class="feature"><div class="f-ico">${I.dreams}</div>
          <div><h3>${esc(this.data.meta.title)}</h3>
          <p>${arN(this.data.meta.chapters)} بابًا • ${arN(this.data.meta.paragraphs)} نصًّا</p></div></div>
        <div class="search">${I.search}<input id="dSearch" placeholder="اكتب رمزًا من حلمك… مثل: ماء، ثعبان، طير" value="${esc(this.q)}"></div>
        <div id="dBody"></div>
        <div class="card" style="margin-top:14px">
          <h3>${I.info} عن المصدر</h3>
          <p class="small muted" style="line-height:1.9;margin:0">${esc(this.data.meta.attribution)}.</p>
          <p class="small muted" style="line-height:1.9;margin:8px 0 0">المصدر: ${esc(this.data.meta.source)}.</p>
          <p class="small muted" style="line-height:1.9;margin:8px 0 0">التعبير ظنٌّ واحتمال، والله أعلم.</p>
        </div>`;
      $('#dSearch').oninput = e => { this.q = e.target.value; clearTimeout(this._t); this._t = setTimeout(draw, 240); const i = $('#dSearch'); };
      const body = $('#dBody');
      if (q.length >= 2) {
        body.innerHTML = results.length
          ? `<div class="section-head"><h2>نتائج البحث</h2><span class="count">${arN(results.length)}${results.length >= 200 ? '+' : ''}</span></div>` +
          results.map(r => `<div class="hadith" data-go="#/dreams/${r.c.i}">
              <div class="h-n">${esc(r.c.title)}</div>
              <div class="h-t" style="font-size:17px">${hl(r.p, this.q)}</div></div>`).join('')
          : '<div class="empty">لا توجد نتائج لهذه الكلمة.</div>';
        $$('#dBody [data-go]').forEach(x => x.onclick = () => go(x.dataset.go));
      } else {
        body.innerHTML = `<div class="section-head"><h2>الأبواب</h2><span class="count">${arN(this.data.chapters.length)}</span></div>
          <div class="rows">${this.data.chapters.map(c => `
            <div class="row" data-c="${c.i}">
              <div class="row-art"><span class="art-n" style="font-size:14px">${arN(c.i)}</span></div>
              <div class="row-main"><p class="t" style="font-size:15px">${esc(c.title)}</p>
              <p class="s">${arN(c.paras.filter(x => typeof x === 'string').length)} نصًّا</p></div>
              <span class="round-arrow">${I.chevron}</span></div>`).join('')}</div>`;
        $$('#dBody [data-c]').forEach(x => x.onclick = () => go('#/dreams/' + x.dataset.c));
      }
    };
    draw();
  },

  async renderChapter(view, i) {
    await this.load();
    const c = this.data.chapters.find(x => x.i === i) || this.data.chapters[i - 1];
    if (!c) { view.innerHTML = '<div class="empty">هذا الباب غير موجود</div>'; return; }
    view.innerHTML = `
      <div class="section-head"><button class="round-arrow" id="db">${I.chevronL}</button>
        <h2 style="font-size:16px">${esc(c.title)}</h2></div>
      <p class="small muted" style="margin:0 4px 12px">منتخب الكلام في تفسير الأحلام — الباب ${arN(c.i)}</p>
      ${c.paras.map(p => typeof p === 'string'
      ? `<p class="dream-p">${esc(p)}</p>`
      : `<p class="dream-h">${esc(p.h)}</p>`).join('')}`;
    $('#db').onclick = () => go('#/dreams');
    window.scrollTo(0, 0);
  }
};

route('dreams', {
  title: 'تفسير <span class="accent">الأحلام</span>', sub: 'منتخب الكلام • ابن سيرين',
  render: (v, p) => Dreams.render(v, p)
});
