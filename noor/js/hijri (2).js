/* ================= التقويم الهجري والمناسبات ================= */
const Hijri = {
  fmt: null,
  init() {
    try { this.fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }); }
    catch (e) { this.fmt = null; }
  },
  parts(d) {
    if (!this.fmt) return null;
    const o = {};
    this.fmt.formatToParts(d).forEach(p => { if (p.type !== 'literal') o[p.type] = +p.value; });
    return { y: o.year, m: o.month, d: o.day };
  },
  arMonth(m) {
    return ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
      'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'][m - 1] || '';
  },
  occasions: [
    { m: 1, d: 1, t: 'رأس السنة الهجرية' },
    { m: 1, d: 10, t: 'يوم عاشوراء' },
    { m: 3, d: 12, t: 'المولد النبوي', note: 'مختلف في تعيينه' },
    { m: 7, d: 27, t: 'ليلة الإسراء والمعراج', note: 'مختلف في تعيينها' },
    { m: 9, d: 1, t: 'بداية شهر رمضان' },
    { m: 9, d: 27, t: 'ليلة القدر (المرجّحة)', note: 'مختلف في تعيينها، وتُطلب في العشر الأواخر' },
    { m: 10, d: 1, t: 'عيد الفطر' },
    { m: 12, d: 9, t: 'يوم عرفة' },
    { m: 12, d: 10, t: 'عيد الأضحى' }
  ],
  whiteDays: [13, 14, 15],
  todayLine() {
    if (!this.fmt) this.init();
    const p = this.parts(this.shifted(new Date()));
    if (!p) return '';
    return arN(p.d) + ' ' + this.arMonth(p.m) + ' ' + arN(p.y) + 'هـ';
  },
  adj() { return store.get('hijriAdj', 0) || 0; },
  setAdj(n) { store.set('hijriAdj', Math.max(-2, Math.min(2, n))); },
  shifted(d) { const x = new Date(d); x.setDate(x.getDate() + this.adj()); return x; },
  toHijri(g) { return this.parts(this.shifted(g)); },
  fromHijri(hy, hm, hd) {
    let guess = new Date(2024, 0, 1);
    for (let i = 0; i < 1500; i++) {
      const q = this.parts(this.shifted(guess));
      if (!q) return null;
      const diff = ((hy - q.y) * 12 + (hm - q.m));
      if (diff === 0 && q.d === hd) return guess;
      if (diff === 0 && q.d < hd) { guess.setDate(guess.getDate() + 1); continue; }
      if (diff === 0 && q.d > hd) { guess.setDate(guess.getDate() - 1); continue; }
      guess.setDate(guess.getDate() + Math.round(diff * 29.53));
    }
    return null;
  },
  monthDays(hy, hm) {
    const today = new Date();
    const p = this.parts(today);
    if (!p) return [];
    let start = new Date(today);
    start.setDate(start.getDate() - (p.d - 1));
    const days = [];
    for (let i = 0; i < 31; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const q = this.parts(d);
      if (!q || q.m !== hm || q.y !== hy) break;
      days.push({ g: d, h: q.d, wd: d.getDay() });
    }
    return days;
  },
  render(view) {
    if (!this.fmt) this.init();
    const today = new Date();
    const p = this.parts(this.shifted(today));
    if (!p) { view.innerHTML = '<div class="empty">التقويم الهجري غير متاح على هذا الجهاز.</div>'; return; }
    const days = this.monthDays(p.y, p.m);
    const firstWd = days.length ? days[0].wd : 0;
    const monthOcc = this.occasions.filter(o => o.m === p.m);
    const upcoming = [];
    const seen = new Set();
    const cur = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    for (let i = 0; i < 420 && upcoming.length < 8; i++) {
      const d = new Date(cur); d.setDate(cur.getDate() + i);
      const q = this.parts(this.shifted(d));
      if (!q) break;
      for (const o of this.occasions) {
        const key = o.m + ':' + o.d;
        if (q.m === o.m && q.d === o.d && !seen.has(key)) { seen.add(key); upcoming.push({ ...o, date: d }); }
      }
    }
    upcoming.sort((a, b) => a.date - b.date);
    const adj = this.adj();
    view.innerHTML = `
      <div class="prayer-next">
        <div class="lbl">التاريخ الهجري اليوم <span class="tag">تقديري</span></div>
        <div class="nm" style="font-size:24px">${arN(p.d)} ${this.arMonth(p.m)} ${arN(p.y)}هـ</div>
        <div class="lbl">${today.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
        <div style="display:flex;gap:8px;justify-content:center;align-items:center;margin-top:12px">
          <button class="pill-btn ghost" id="hAdjM" style="padding:6px 14px">− يوم</button>
          <span class="small" style="min-width:96px">التعديل: ${adj === 0 ? 'بدون' : (adj > 0 ? '+' + arN(adj) : '−' + arN(-adj))}</span>
          <button class="pill-btn ghost" id="hAdjP" style="padding:6px 14px">+ يوم</button>
        </div>
      </div>
      <div class="card">
        <h3>${this.arMonth(p.m)} ${arN(p.y)}هـ</h3>
        <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-top:10px;text-align:center">
          ${['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'].map(d => `<div class="small muted">${d}</div>`).join('')}
          ${Array(firstWd).fill('<div></div>').join('')}
          ${days.map(d => {
      const isToday = d.h === p.d;
      const occ = monthOcc.find(o => o.d === d.h);
      const white = this.whiteDays.includes(d.h);
      const bg = isToday ? 'background:var(--orange);color:#1A1206;font-weight:800'
        : occ ? 'background:var(--orange-bg);color:var(--orange-soft);font-weight:700'
          : white ? 'background:var(--card2);color:var(--text)' : '';
      return `<div style="padding:8px 0;border-radius:10px;${bg}">
              <div style="font-size:14px">${arN(d.h)}</div>
              <div style="font-size:9px;opacity:.7">${arN(d.g.getDate())}</div></div>`;
    }).join('')}
        </div>
        <p class="small muted" style="margin:10px 0 0;line-height:1.8">الخانات الفاتحة: أيام البيض (١٣ و١٤ و١٥). الخانات البرتقالية: مناسبات — تقديرية مثل التاريخ نفسه.</p>
      </div>
      <div class="card">
        <h3>تحويل التاريخ</h3>
        <div style="display:flex;gap:8px;margin-top:8px">
          <div style="flex:1"><label class="small muted">يوم</label><input id="cD" type="text" inputmode="numeric" value="${p.d}"></div>
          <div style="flex:1.4"><label class="small muted">شهر</label>
            <select id="cM">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(m => `<option value="${m}" ${m === p.m ? 'selected' : ''}>${this.arMonth(m)}</option>`).join('')}</select></div>
          <div style="flex:1"><label class="small muted">سنة</label><input id="cY" type="text" inputmode="numeric" value="${p.y}"></div>
        </div>
        <button class="pill-btn ghost" id="cGo" style="margin:10px auto 0">حوّل إلى ميلادي</button>
        <p class="small" id="cOut" style="margin:10px 0 0;line-height:1.9"></p>
        <div style="display:flex;gap:8px;margin-top:12px">
          <div style="flex:1"><label class="small muted">ميلادي (يوم/شهر/سنة)</label><input id="gIn" type="text" inputmode="numeric" placeholder="${today.getDate()}/${today.getMonth() + 1}/${today.getFullYear()}"></div>
          <button class="pill-btn ghost" id="gGo" style="align-self:flex-end">حوّل إلى هجري</button>
        </div>
        <p class="small" id="gOut" style="margin:10px 0 0;line-height:1.9"></p>
      </div>
      <div class="section-head"><h2>المناسبات القادمة</h2></div>
      <div class="rows">${upcoming.map(o => `
        <div class="row">
          <div class="row-art"><span class="art-n" style="font-size:13px">${arN(o.d)}/${arN(o.m)}</span></div>
          <div class="row-main"><p class="t" style="font-size:15px">${esc(o.t)}${o.note ? ' <span class="tag">مختلف فيه</span>' : ''}</p>
          <p class="s">${o.date.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })}${o.note ? ' • ' + esc(o.note) : ''}</p></div>
        </div>`).join('')}</div>
      <div class="card">
        <h3>تنبيه</h3>
        <p class="small muted" style="margin:0;line-height:1.9">كل التواريخ هنا <b>تقديرية</b> ومحسوبة على تقويم أم القرى داخل جهازك، وليست إعلانًا رسميًا. بداية الشهر في مصر تُثبت بالرؤية من دار الإفتاء المصرية، فقد تختلف يومًا عن الحساب، ولهذا يوجد تعديل ± يوم أعلاه. المناسبات نفسها تقديرية لنفس السبب. التطبيق لا يفتيك في الصيام أو العيد — <a href="https://www.dar-alifta.org" target="_blank" rel="noopener" style="color:var(--orange)">تحقق من دار الإفتاء</a>.</p>
      </div>`;
    $('#hAdjM').onclick = () => { this.setAdj(this.adj() - 1); this.render(view); };
    $('#hAdjP').onclick = () => { this.setAdj(this.adj() + 1); this.render(view); };
    $('#cGo').onclick = () => {
      const d = +$('#cD').value, m = +$('#cM').value, y = +$('#cY').value;
      const g = this.fromHijri(y, m, d);
      $('#cOut').textContent = g ? ('≈ ' + g.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' (تقديري)') : 'لم أستطع التحويل بهذه القيم.';
    };
    $('#gGo').onclick = () => {
      const v = ($('#gIn').value || '').split(/[\/\-.]/).map(x => +x).filter(x => x);
      if (v.length !== 3) { $('#gOut').textContent = 'اكتب التاريخ كأرقام: يوم/شهر/سنة'; return; }
      const g = new Date(v[2], v[1] - 1, v[0]);
      const q = this.parts(this.shifted(g));
      $('#gOut').textContent = q ? ('≈ ' + arN(q.d) + ' ' + this.arMonth(q.m) + ' ' + arN(q.y) + 'هـ (تقديري)') : 'تعذّر التحويل.';
    };
  },
};
route('hijri', { title: 'التقويم <span class="accent">الهجري</span>', sub: 'الشهر والمناسبات', render: v => Hijri.render(v) });
