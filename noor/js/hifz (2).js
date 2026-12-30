/* ================= الحفظ والمراجعة ================= */
const Hifz = {
  STEPS: [1, 3, 7, 16],
  st: null,
  quran: null,
  today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); },
  addDays(n) { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); },

  state() {
    if (!this.st) {
      this.st = store.get('hifz', { scopes: [], prog: {} });
      if (!this.st.scopes) this.st.scopes = [];
      if (!this.st.prog) this.st.prog = {};
    }
    return this.st;
  },
  save() { store.set('hifz', this.st); },

  prog(k) { const s = this.state(); if (!s.prog[k]) s.prog[k] = { box: 0, due: this.today(), reps: 0, lapses: 0, seen: 0 }; return s.prog[k]; },

  grade(scopeId, key, ok) {
    const p = this.prog(key);
    p.seen = (p.seen || 0) + 1;
    p.reps = (p.reps || 0) + 1;
    if (ok) { p.box = Math.min((p.box || 0) + 1, this.STEPS.length); p.due = this.addDays(this.STEPS[Math.min(p.box, this.STEPS.length) - 1]); }
    else { p.lapses = (p.lapses || 0) + 1; p.box = 0; p.due = this.addDays(1); }
    this.save();
  },

  isDue(p) { return !p || p.due <= this.today(); },

  scopeStats(sc) {
    const s = this.state();
    let done = 0, due = 0, weak = 0;
    sc.items.forEach(it => {
      const p = s.prog[it.k];
      if (p && p.box > 0) done++;
      if (this.isDue(p)) due++;
      if (p && (p.lapses >= 2 || (p.box === 0 && p.seen > 0))) weak++;
    });
    return { done, due, weak, total: sc.items.length };
  },

  dueList() {
    const s = this.state(), out = [];
    s.scopes.forEach(sc => sc.items.forEach(it => {
      if (this.isDue(s.prog[it.k])) out.push({ sc, it });
    }));
    return out;
  },

  async quranData() {
    if (!this.quran) this.quran = await loadJSON('./data/quran.json');
    return this.quran;
  },

  /* ---------- لوحة الحفظ ---------- */
  async render(view) {
    const s = this.state();
    const due = this.dueList();
    const all = s.scopes.reduce((a, sc) => a + sc.items.length, 0);
    const done = s.scopes.reduce((a, sc) => a + this.scopeStats(sc).done, 0);
    view.innerHTML = `
      <div class="feature"><div class="f-ico">${I.book}</div>
        <div><h3>${arN(all)} وحدة حفظ</h3><p>${arN(done)} ثبتت • ${arN(due.length)} مستحقة اليوم</p></div></div>
      ${due.length ? `<div class="section-head"><h2>مراجعة اليوم</h2><span class="count">${arN(due.length)}</span></div>
        <div class="rows">${due.slice(0, 12).map(d => `
          <div class="row" data-go="#/hifzi/${d.sc.id}/${encodeURIComponent(d.it.k)}">
            <div class="row-art">${I.beads}</div>
            <div class="row-main"><p class="t">${esc(d.it.label)}</p><p class="s">${esc(d.sc.label)} • ${esc(d.it.ref)}</p></div>
            <span class="round-arrow">${I.chevron}</span></div>`).join('')}</div>
        ${due.length > 12 ? `<p class="small muted">و${arN(due.length - 12)} غيرها في نطاقاتك.</p>` : ''}` : ''}
      <div class="section-head"><h2>نطاقاتك</h2><span class="count">${arN(s.scopes.length)}</span></div>
      ${s.scopes.length ? `<div class="rows">${s.scopes.map(sc => {
      const st = this.scopeStats(sc);
      return `<div class="row" data-go="#/hifzs/${sc.id}">
          <div class="row-art">${sc.type === 'quran' ? I.book : I.hadith}</div>
          <div class="row-main"><p class="t">${esc(sc.label)}</p>
            <p class="s">${arN(st.done)}/${arN(st.total)} ثبت • ${arN(st.due)} مستحق${st.weak ? ' • ' + arN(st.weak) + ' متعثر' : ''}</p></div>
          <span class="round-arrow">${I.chevron}</span></div>`;
    }).join('')}</div>` : `<div class="card"><p class="small muted" style="margin:0;line-height:1.9">لا يوجد نطاق حفظ بعد. اختر سورة أو صفحة من القرآن، أو بابًا من كتب الحديث.</p></div>`}
      <button class="pill-btn" id="hifzNew" style="margin:16px auto">نطاق حفظ جديد</button>
      <p class="small muted" style="margin-top:14px;line-height:1.9">المراجعة على فترات: يوم، ٣ أيام، ٧ أيام، ١٦ يومًا. «ثبت» يرفعك درجة، و«متعثر» يعيدك إلى الغد. كل شيء محفوظ على جهازك ويعمل بلا إنترنت.</p>`;
    $$('#view [data-go]').forEach(r => r.onclick = () => go(r.dataset.go));
    $('#hifzNew').onclick = () => go('#/hifznew');
  },

  /* ---------- اختيار النطاق ---------- */
  async renderNew(view) {
    const q = await this.quranData();
    view.innerHTML = `
      <div class="seg" id="hSeg"><button class="on" data-t="quran">قرآن</button><button data-t="hadith">حديث</button></div>
      <div id="hBody"></div>`;
    const body = $('#hBody');
    const drawQuran = () => {
      body.innerHTML = `
        <div class="card">
          <h3>نطاق من القرآن</h3>
          <label class="small muted">السورة</label>
          <select id="hSura" class="sel">${q.surahs.map((s, i) => `<option value="${i}">${arN(s.n)} — ${esc(s.name)} (${arN(s.ayahs.length)} آية)</option>`).join('')}</select>
          <div style="display:flex;gap:8px;margin-top:10px">
            <div style="flex:1"><label class="small muted">من آية</label><input id="hFrom" class="inp" inputmode="numeric" value="1"></div>
            <div style="flex:1"><label class="small muted">إلى آية</label><input id="hTo" class="inp" inputmode="numeric" value="10"></div>
          </div>
          <button class="pill-btn" id="hAdd" style="margin:14px auto 0">أضف النطاق</button>
        </div>`;
      const suraSel = $('#hSura');
      const sync = () => { const s = q.surahs[+suraSel.value]; $('#hTo').value = s.ayahs.length; $('#hFrom').value = 1; };
      suraSel.onchange = sync; sync();
      $('#hAdd').onclick = () => {
        const s = q.surahs[+suraSel.value];
        let a = Math.max(1, +$('#hFrom').value || 1), b = Math.min(s.ayahs.length, +$('#hTo').value || s.ayahs.length);
        if (b < a) { const t = a; a = b; b = t; }
        const items = [];
        for (let i = a; i <= b; i++) {
          const ay = s.ayahs[i - 1];
          items.push({ k: 'q:' + s.n + ':' + ay.n, ref: 'الآية ' + arN(ay.n), label: s.name, text: ay.t, sub: 'ص ' + arN(ay.p) });
        }
        this.addScope({ type: 'quran', label: s.name + ' • ' + arN(a) + '–' + arN(b), items });
        toast('أُضيف النطاق: ' + arN(items.length) + ' آية');
        go('#/hifz');
      };
    };
    const drawHadith = async () => {
      body.innerHTML = '<div class="loader"><div class="spin"></div>جارٍ تحميل الكتب…</div>';
      const idx = await loadJSON('./data/hadith/index.json');
      body.innerHTML = `
        <div class="card">
          <h3>نطاق من الحديث</h3>
          <label class="small muted">الكتاب</label>
          <select id="hBook" class="sel">${idx.map(b => `<option value="${b.slug}">${esc(b.name)} (${arN(b.count)})</option>`).join('')}</select>
          <label class="small muted" style="display:block;margin-top:10px">الباب</label>
          <select id="hChap" class="sel"></select>
          <div style="display:flex;gap:8px;margin-top:10px">
            <div style="flex:1"><label class="small muted">من حديث</label><input id="hN1" class="inp" inputmode="numeric" value="1"></div>
            <div style="flex:1"><label class="small muted">العدد</label><input id="hN2" class="inp" inputmode="numeric" value="5"></div>
          </div>
          <button class="pill-btn" id="hAddH" style="margin:14px auto 0">أضف النطاق</button>
        </div>`;
      const loadBook = async () => {
        const slug = $('#hBook').value;
        const bk = await loadJSON('./data/hadith/' + slug + '.json');
        this._bk = bk; this._slug = slug;
        const chaps = bk.kitabs ? bk.kitabs.flatMap(k => k.chapters.map(c => ({ ...c, kitab: k.name }))) : bk.chapters;
        this._chaps = chaps;
        $('#hChap').innerHTML = chaps.map((c, i) => `<option value="${i}">${esc(c.name)} (${arN(c.hadiths.length)})</option>`).join('');
      };
      $('#hBook').onchange = loadBook;
      await loadBook();
      $('#hAddH').onclick = () => {
        const c = this._chaps[+$('#hChap').value];
        const start = Math.max(1, +$('#hN1').value || 1);
        const cnt = Math.max(1, +$('#hN2').value || 5);
        const items = c.hadiths.slice(start - 1, start - 1 + cnt).map(h => ({
          k: 'h:' + this._slug + ':' + h.n, ref: 'حديث ' + arN(h.n), label: c.name, text: h.t
        }));
        if (!items.length) { toast('لا أحاديث في هذا النطاق'); return; }
        this.addScope({ type: 'hadith', label: this._bk.name + ' • ' + c.name + ' • ' + arN(items.length) + ' حديثًا', items });
        toast('أُضيف النطاق: ' + arN(items.length) + ' حديثًا');
        go('#/hifz');
      };
    };
    drawQuran();
    $$('#hSeg button').forEach(b => b.onclick = () => {
      $$('#hSeg button').forEach(x => x.classList.remove('on')); b.classList.add('on');
      b.dataset.t === 'quran' ? drawQuran() : drawHadith();
    });
  },

  addScope(sc) {
    const s = this.state();
    sc.id = 's' + Date.now().toString(36);
    sc.created = this.today();
    s.scopes.push(sc);
    this.save();
  },

  /* ---------- صفحة النطاق ---------- */
  async renderScope(view, params) {
    const s = this.state();
    const sc = s.scopes.find(x => x.id === params[0]);
    if (!sc) { view.innerHTML = '<div class="empty">النطاق غير موجود.</div>'; return; }
    const st = this.scopeStats(sc);
    const pct = st.total ? Math.round(100 * st.done / st.total) : 0;
    view.innerHTML = `
      <div class="card">
        <h3>${esc(sc.label)}</h3>
        <div class="bar" style="margin:10px 0"><i style="width:${pct}%"></i></div>
        <p class="small muted" style="margin:0">${arN(st.done)} من ${arN(st.total)} ثبت (${arN(pct)}٪) • ${arN(st.due)} مستحق اليوم • ${arN(st.weak)} متعثر</p>
        <div style="display:flex;gap:8px;margin-top:12px">
          <button class="pill-btn ghost" id="hReview" style="flex:1">راجع المستحق</button>
          <button class="pill-btn" id="hTest" style="flex:1">اختبر نفسك</button>
        </div>
      </div>
      <div class="section-head"><h2>الوحدات</h2><span class="count">${arN(sc.items.length)}</span></div>
      <div class="rows">${sc.items.map((it, i) => {
      const p = s.prog[it.k];
      const state = !p || !p.seen ? 'لم يُختبر' : (p.box > 0 ? 'ثبت • ' + arN(p.box) + '/٤' : 'متعثر');
      const due = this.isDue(p) ? ' • مستحق' : ' • ' + p.due;
      return `<div class="row" data-i="${i}">
          <div class="row-art">${p && p.box > 0 ? I.check || I.beads : I.beads}</div>
          <div class="row-main"><p class="t">${esc(it.ref)}</p><p class="s">${state}${due}</p></div>
          <span class="round-arrow">${I.chevron}</span></div>`;
    }).join('')}</div>
      <button class="pill-btn ghost" id="hDel" style="margin:16px auto;border-color:#7a2b2b;color:#e08a8a">حذف النطاق</button>`;
    $$('#view [data-i]').forEach(r => r.onclick = () => go('#/hifzi/' + sc.id + '/' + encodeURIComponent(sc.items[+r.dataset.i].k)));
    $('#hReview').onclick = () => { const d = sc.items.find(it => this.isDue(s.prog[it.k])); go('#/hifzi/' + sc.id + '/' + encodeURIComponent((d || sc.items[0]).k)); };
    $('#hTest').onclick = () => go('#/hifzi/' + sc.id + '/' + encodeURIComponent(sc.items[0].k) + '/hide');
    $('#hDel').onclick = () => { s.scopes = s.scopes.filter(x => x.id !== sc.id); this.save(); toast('حُذف النطاق'); go('#/hifz'); };
  },

  /* ---------- شاشة الحفظ ---------- */
  async renderItem(view, params) {
    const s = this.state();
    const sc = s.scopes.find(x => x.id === params[0]);
    if (!sc) { view.innerHTML = '<div class="empty">النطاق غير موجود.</div>'; return; }
    const key = params[1] ? decodeURIComponent(params[1]) : '';
    let i = sc.items.findIndex(x => x.k === key);
    if (i < 0) i = 0;
    const it = sc.items[i];
    const words = it.text.split(/(\s+)/);
    let hidden = new Set();
    let showAll = params[2] !== 'hide';

    const paint = () => {
      const wrap = $('#hzText');
      wrap.innerHTML = words.map((w, wi) => /\s/.test(w) ? w
        : `<span class="hz-w${hidden.has(wi) && !showAll ? ' hz-hid' : ''}" data-w="${wi}">${showAll || !hidden.has(wi) ? esc(w) : '<i>•••</i>'}</span>`).join('');
      $$('#hzText .hz-w').forEach(sp => sp.onclick = () => {
        const wi = +sp.dataset.w;
        if (hidden.has(wi)) hidden.delete(wi); else hidden.add(wi);
        paint();
      });
      $('#hzCount').textContent = arN(hidden.size) + ' كلمة مخفية من ' + arN(words.filter(w => !/\s/.test(w)).length);
    };

    view.innerHTML = `
      <div class="card">
        <p class="small muted" style="margin:0 0 6px">${esc(sc.label)} • ${esc(it.ref)}${it.sub ? ' • ' + esc(it.sub) : ''}</p>
        <div class="hz-text" id="hzText" dir="rtl"></div>
        <p class="small muted" id="hzCount" style="margin:10px 0 0"></p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
        <button class="pill-btn ghost" id="hzWord">أخفِ كلمة</button>
        <button class="pill-btn ghost" id="hzAll">أخفِ الكل</button>
        <button class="pill-btn" id="hzShow">أظهر</button>
      </div>
      <div class="card" style="margin-top:14px">
        <h3>قيّم نفسك</h3>
        <div style="display:flex;gap:8px">
          <button class="pill-btn" id="hzOk" style="flex:1">ثبت</button>
          <button class="pill-btn ghost" id="hzBad" style="flex:1">متعثر</button>
        </div>
        <p class="small muted" style="margin:10px 0 0;line-height:1.9">«ثبت» ينقلك للفترة التالية (١ ← ٣ ← ٧ ← ١٦ يومًا)، و«متعثر» يعيد الوحدة إلى الغد.</p>
      </div>
      <div style="display:flex;gap:8px;justify-content:center;margin-top:10px">
        <button class="pill-btn ghost" id="hzPrev">السابق</button>
        <button class="pill-btn ghost" id="hzNext">التالي</button>
      </div>`;

    $('#hzWord').onclick = () => {
      const vis = words.map((w, wi) => wi).filter(wi => !/\s/.test(words[wi]) && !hidden.has(wi));
      if (!vis.length) return;
      hidden.add(vis[Math.floor(Math.random() * vis.length)]);
      showAll = false; paint();
    };
    $('#hzAll').onclick = () => { words.forEach((w, wi) => { if (!/\s/.test(w)) hidden.add(wi); }); showAll = false; paint(); };
    $('#hzShow').onclick = () => { showAll = true; paint(); };
    $('#hzOk').onclick = () => { this.grade(sc.id, it.k, true); toast('ثبت — ' + (this.prog(it.k).due)); this.next(sc, i); };
    $('#hzBad').onclick = () => { this.grade(sc.id, it.k, false); toast('متعثر — مراجعته غدًا'); this.next(sc, i); };
    $('#hzPrev').onclick = () => { if (i > 0) go('#/hifzi/' + sc.id + '/' + encodeURIComponent(sc.items[i - 1].k)); };
    $('#hzNext').onclick = () => this.next(sc, i);
    paint();
  },

  next(sc, i) {
    if (i + 1 < sc.items.length) go('#/hifzi/' + sc.id + '/' + encodeURIComponent(sc.items[i + 1].k));
    else { toast('انتهى النطاق'); go('#/hifzs/' + sc.id); }
  }
};

route('hifz', { title: 'الحفظ <span class="accent">والمراجعة</span>', sub: 'قرآن وحديث • على جهازك', render: (v, p) => Hifz.render(v, p) });
route('hifznew', { title: 'نطاق <span class="accent">جديد</span>', sub: 'قرآن أو حديث', render: (v, p) => Hifz.renderNew(v, p) });
route('hifzs', { title: 'نطاق <span class="accent">الحفظ</span>', sub: 'تقدّمك', render: (v, p) => Hifz.renderScope(v, p) });
route('hifzi', { title: 'حفظ', sub: 'إخفاء تدريجي', render: (v, p) => Hifz.renderItem(v, p) });
