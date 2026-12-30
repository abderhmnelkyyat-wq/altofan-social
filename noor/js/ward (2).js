/* ================= ورد يومي وختمة ================= */
const Ward = {
  TOTAL_PAGES: 604,
  st() {
    return store.get('ward', { target: 4, pages: {}, khatmaPages: 0, khatmas: 0, start: null });
  },
  save(s) { store.set('ward', s); },
  today() { return new Date().toISOString().slice(0, 10); },
  streak(s) {
    let n = 0, d = new Date();
    for (let i = 0; i < 400; i++) {
      const key = d.toISOString().slice(0, 10);
      if ((s.pages[key] || 0) >= s.target) { n++; d.setDate(d.getDate() - 1); }
      else break;
    }
    return n;
  },
  render(view) {
    const s = this.st();
    const t = this.today();
    const done = s.pages[t] || 0;
    const pct = Math.min(100, Math.round(100 * s.khatmaPages / this.TOTAL_PAGES));
    const streak = this.streak(s);
    const last = { s: store.get('lastSurah', 0), a: store.get('lastAyah', 1) };
    view.innerHTML = `
      <div class="card" style="text-align:center">
        <div class="small muted">ختمة القرآن</div>
        <div style="font-size:40px;font-weight:800;margin:6px 0">${arN(s.khatmaPages)}<span style="font-size:16px;color:var(--muted)"> / ${arN(this.TOTAL_PAGES)} صفحة</span></div>
        <div class="bar" style="height:10px"><i style="width:${pct}%"></i></div>
        <div class="small muted" style="margin-top:8px">${arN(pct)}٪ مكتمل${s.khatmas ? ' • أكملت ' + arN(s.khatmas) + ' ختمة' : ''}</div>
      </div>
      <div class="card">
        <h3>ورد اليوم</h3>
        <div class="kv"><span>الهدف اليومي</span><b>${arN(s.target)} صفحات</b></div>
        <div class="kv"><span>قرأت اليوم</span><b>${arN(done)} صفحة</b></div>
        <div class="kv"><span>أيام متتابعة</span><b>${arN(streak)} يوم</b></div>
        <div class="fp-extra" style="margin-top:12px;justify-content:space-between">
          <button class="pill-btn ghost" id="wMinus">− صفحة</button>
          <button class="pill-btn" id="wPlus">+ صفحة قرأتها</button>
        </div>
      </div>
      <div class="fp-extra">
        <button class="pill-btn ghost" id="wTarget">تغيير الهدف اليومي</button>
        ${last.s ? `<a class="pill-btn" href="#/quran/${last.s}/${last.a}">${I.book} أكمل من حيث توقفت</a>` : ''}
      </div>
      <div class="fp-extra" style="margin-top:10px">
        <button class="pill-btn ghost" id="wNew">ابدأ ختمة جديدة</button>
      </div>
      <p class="small muted" style="margin:16px 4px;line-height:1.9">يسجّل العدّاد الصفحات التي تؤكّدها بنفسك، ويُحفظ على جهازك. زر «أكمل من حيث توقفت» يفتح آخر موضع قراءة في المصحف.</p>`;
    const add = (n) => {
      const cur = this.st();
      const day = this.today();
      cur.pages[day] = Math.max(0, (cur.pages[day] || 0) + n);
      cur.khatmaPages = Math.max(0, Math.min(this.TOTAL_PAGES, cur.khatmaPages + n));
      if (cur.khatmaPages >= this.TOTAL_PAGES && n > 0) {
        cur.khatmas++; cur.khatmaPages = 0; cur.pages = {};
        toast('مبارك — تمت الختمة 🎉', 4000);
      }
      this.save(cur);
      this.render(view);
    };
    $('#wPlus').onclick = () => add(1);
    $('#wMinus').onclick = () => add(-1);
    $('#wTarget').onclick = () => {
      sheet.open(`<h3>الهدف اليومي</h3>` + [1, 2, 4, 8, 12, 20].map(n =>
        `<div class="row" data-t="${n}" style="margin-bottom:8px"><div class="row-main"><p class="t" style="font-size:15px">${arN(n)} صفحات في اليوم</p>
         <p class="s">${n === 4 ? 'الورد المعتاد' : ''}</p></div>${this.st().target === n ? `<div class="circle-btn done">${I.check}</div>` : ''}</div>`).join(''));
      $$('#sheet-body .row').forEach(r => r.onclick = () => {
        const cur = this.st(); cur.target = +r.dataset.t; this.save(cur); sheet.close(); this.render(view);
      });
    };
    $('#wNew').onclick = () => {
      const cur = this.st(); cur.khatmaPages = 0; cur.pages = {}; cur.start = Date.now();
      this.save(cur); this.render(view); toast('بدأت ختمة جديدة');
    };
  }
};
route('ward', { title: 'الورد <span class="accent">والختمة</span>', sub: '٦٠٤ صفحة • هدف يومي', render: v => Ward.render(v) });
