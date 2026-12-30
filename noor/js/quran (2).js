/* ================= القرآن ================= */
const Quran = {
  data: null,
  juzMap: null,
  tafsirCache: new Map(),
  filter: 'all',
  q: '',

  async load() {
    if (this.data) return this.data;
    this.data = await loadJSON('./data/quran.json');
    this.juzMap = {};
    for (const s of this.data.surahs) {
      for (const a of s.ayahs) {
        const j = a.j;
        (this.juzMap[j] = this.juzMap[j] || []);
        const last = this.juzMap[j][this.juzMap[j].length - 1];
        if (last && last.s === s.n) last.to = a.n;
        else this.juzMap[j].push({ s: s.n, from: a.n, to: a.n });
      }
    }
    return this.data;
  },

  async renderList(view) {
    view.innerHTML = '<div class="loader"><div class="spin"></div>جارٍ تحميل المصحف…</div>';
    await this.load();
    const last = { s: store.get('lastSurah', 1), a: store.get('lastAyah', 1) };
    const lastS = this.data.surahs[last.s - 1];
    const draw = () => {
      const list = this.data.surahs.filter(s =>
        (this.filter === 'all' || (this.filter === 'makki' ? s.type === 'Meccan' : s.type === 'Medinan')) &&
        (!this.q || normalizeAr(s.name).includes(normalizeAr(this.q)) || String(s.n) === this.q.trim()));
      view.innerHTML = `
        <div class="search">${I.search}<input id="qSearch" placeholder="ابحث عن سورة…" value="${esc(this.q)}"></div>
        <div class="chips">
          <button class="chip ${this.filter === 'all' ? 'on' : ''}" data-f="all">كل السور</button>
          <button class="chip ${this.filter === 'makki' ? 'on' : ''}" data-f="makki">مكية</button>
          <button class="chip ${this.filter === 'medani' ? 'on' : ''}" data-f="medani">مدنية</button>
          <button class="chip" data-f="juz">الأجزاء</button>
          <button class="chip" data-f="search">بحث في الآيات</button>
        </div>
        ${last.s ? `<div class="feature" id="resume">
          <div class="f-ico">${I.book}</div>
          <div><h3>متابعة القراءة</h3><p>${esc(lastS.name)} — آية ${arN(last.a)}</p></div>
          <span class="f-go">${I.chevron}</span></div>` : ''}
        <div class="section-head"><h2>السور</h2><span class="count">${arN(list.length)} سورة</span></div>
        <div class="rows" id="surahRows">
          ${list.map(s => {
        const dl = DL.isDone(Audio2.st.reciter, s.n);
        return `<div class="row ${Audio2.st.active && Audio2.st.surah === s.n ? 'playing' : ''}" data-s="${s.n}">
              <div class="row-art"><span class="art-n">${arN(s.n)}</span></div>
              <div class="row-main"><p class="t">${esc(s.name.replace('سُورَةُ ', ''))}</p>
                <p class="s">${s.type === 'Meccan' ? 'مكية' : 'مدنية'} • ${arN(s.ayahs.length)} آية</p></div>
              <div class="row-actions">
                <button class="circle-btn ${dl ? 'done' : ''}" data-dl="${s.n}">${dl ? I.check : I.download}</button>
                <button class="circle-btn play" data-play="${s.n}">${I.play}</button>
              </div>
            </div>`;
      }).join('')}
        </div>`;
      $('#qSearch').oninput = e => { this.q = e.target.value; draw(); $('#qSearch').focus(); };
      const rs = $('#resume');
      if (rs) rs.onclick = () => go('#/quran/' + last.s + '/' + last.a);
      $$('#view .chip').forEach(c => c.onclick = () => {
        const f = c.dataset.f;
        if (f === 'juz') return go('#/juz');
        if (f === 'search') return go('#/qsearch');
        this.filter = f; draw();
      });
      $$('#view [data-s]').forEach(r => r.onclick = e => {
        if (e.target.closest('[data-dl]')) { this.download(+e.target.closest('[data-dl]').dataset.dl); return; }
        if (e.target.closest('[data-play]')) { Audio2.play(+e.target.closest('[data-play]').dataset.play, 1); return; }
        go('#/quran/' + r.dataset.s);
      });
    };
    draw();
  },

  async renderJuz(view) {
    await this.load();
    view.innerHTML = `<div class="section-head"><h2>الأجزاء</h2><span class="count">٣٠ جزءًا</span></div>
      <div class="rows">${Object.keys(this.juzMap).sort((a, b) => a - b).map(j => {
      const parts = this.juzMap[j];
      const first = this.data.surahs[parts[0].s - 1];
      return `<div class="row" data-j="${j}">
          <div class="row-art"><span class="art-n">${arN(j)}</span></div>
          <div class="row-main"><p class="t">الجزء ${arN(j)}</p>
            <p class="s">يبدأ من ${esc(first.name.replace('سُورَةُ ', ''))} • ${arN(parts.length)} سورة</p></div>
          <span class="round-arrow">${I.chevron}</span></div>`;
    }).join('')}</div>`;
    $$('#view [data-j]').forEach(r => r.onclick = () => {
      const j = r.dataset.j;
      const parts = this.juzMap[j];
      sheet.open(`<h3>الجزء ${arN(j)}</h3>` + parts.map(p => {
        const s = this.data.surahs[p.s - 1];
        return `<div class="row" data-go="#/quran/${p.s}/${p.from}" style="margin-bottom:8px">
            <div class="row-art"><span class="art-n">${arN(p.s)}</span></div>
            <div class="row-main"><p class="t">${esc(s.name.replace('سُورَةُ ', ''))}</p>
            <p class="s">آية ${arN(p.from)}${p.to !== p.from ? ' — ' + arN(p.to) : ''}</p></div></div>`;
      }).join(''));
      $$('#sheet-body .row').forEach(x => x.onclick = () => { sheet.close(); go(x.dataset.go); });
    });
  },

  pageIndex() {
    if (this._pages) return this._pages;
    const idx = {};
    for (const s of this.data.surahs)
      for (const a of s.ayahs) {
        (idx[a.p] = idx[a.p] || []).push({ s: s.n, a: a.n });
      }
    this._pages = idx;
    return idx;
  },
  pageOf(surah, ayah) {
    const s = this.data.surahs[surah - 1];
    const a = s.ayahs.find(x => x.n === ayah) || s.ayahs[0];
    return a.p;
  },
  ayahText(s, a) {
    return this.data.surahs[s - 1].ayahs.find(x => x.n === a).t;
  },

  async renderPage(view, page, focus) {
    await this.load();
    page = Math.max(1, Math.min(604, +page || 1));
    const idx = this.pageIndex();
    const items = idx[page] || [];
    const scale = store.get('fontScale', 1);
    const surahsOnPage = [...new Set(items.map(i => i.s))];
    const juz = this.data.surahs[items[0].s - 1].ayahs.find(a => a.n === items[0].a).j;
    const parts = [];
    let lastS = 0;
    for (const it of items) {
      const sd = this.data.surahs[it.s - 1];
      if (it.s !== lastS) {
        parts.push(`<div class="surah-band">${esc(sd.name)}</div>`);
        if (it.a === 1 && it.s !== 1 && it.s !== 9) parts.push('<div class="bismillah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>');
        lastS = it.s;
      }
      const t = this.ayahText(it.s, it.a);
      parts.push(`<span class="ay" data-s="${it.s}" data-a="${it.a}" id="ay-${it.s}-${it.a}">${t}<span class="a-end">\u06DD${arN(it.a)}</span> </span>`);
    }
    const fS = focus ? focus.s : null;
    view.innerHTML = `
      <div class="pg-bar">
        <button class="icon-btn" id="pgPrev">${I.chevronL}</button>
        <div class="pg-info">
          <div class="pg-n">صفحة ${arN(page)} <span class="muted">/ ${arN(604)}</span></div>
          <div class="small muted">${surahsOnPage.map(x => esc(this.data.surahs[x - 1].name.replace('سُورَةُ ', ''))).join(' • ')} • الجزء ${arN(juz)}</div>
        </div>
        <button class="icon-btn" id="pgNext">${I.chevron}</button>
      </div>
      <div class="pg-tools">
        <button class="pill-btn ghost" id="pgJump">${I.list} انتقال</button>
        <button class="pill-btn ghost" id="pgMinus">أ −</button>
        <button class="pill-btn ghost" id="pgPlus">أ +</button>
        <button class="pill-btn" id="pgPlay">${I.play} تشغيل</button>
      </div>
      <div class="mushaf"><div class="pg-text" id="pgText" style="--ayah:${Math.round(24 * scale)}px">${parts.join('')}</div></div>`;
    store.set('lastPage', page);
    const goPage = (n) => { if (n >= 1 && n <= 604) go('#/page/' + n); };
    $('#pgPrev').onclick = () => goPage(page - 1);
    $('#pgNext').onclick = () => goPage(page + 1);
    $('#pgPlay').onclick = () => Audio2.play(items[0].s, items[0].a, { openPlayer: true });
    const setScale = (v) => {
      const sc = Math.max(0.75, Math.min(1.9, Math.round(v * 10) / 10));
      store.set('fontScale', sc);
      $('#pgText').style.setProperty('--ayah', Math.round(24 * sc) + 'px');
      toast('حجم الخط ' + Math.round(sc * 100) + '%', 1200);
    };
    $('#pgPlus').onclick = () => setScale(store.get('fontScale', 1) + 0.1);
    $('#pgMinus').onclick = () => setScale(store.get('fontScale', 1) - 0.1);
    $('#pgJump').onclick = () => {
      sheet.open(`<h3>انتقال</h3>
        <p class="small muted">اكتب رقم الصفحة من ١ إلى ٦٠٤</p>
        <input type="text" id="jumpPage" inputmode="numeric" placeholder="رقم الصفحة">
        <button class="pill-btn" id="jumpGo" style="margin-top:12px;width:100%;justify-content:center">انتقال</button>`);
      $('#jumpGo').onclick = () => {
        const v = parseInt(($('#jumpPage').value || '').replace(/[^0-9]/g, ''), 10);
        sheet.close();
        if (!v || v < 1 || v > 604) return toast('الرقم غير صحيح');
        go('#/page/' + v);
      };
    };
    $$('#view .ay').forEach(el2 => el2.onclick = () => this.showAyah(+el2.dataset.s, +el2.dataset.a));
    if (focus) {
      const node = $('#ay-' + focus.s + '-' + focus.a);
      if (node) { node.classList.add('active'); setTimeout(() => node.scrollIntoView({ block: 'center' }), 80); }
    }
    Audio2.onAyah = (su, ay) => {
      $$('#view .ay.active').forEach(x => x.classList.remove('active'));
      const node = $('#ay-' + su + '-' + ay);
      if (node) node.classList.add('active');
    };
    window.scrollTo(0, 0);
  },

  async showAyah(n, a) {
    const s = this.data.surahs[n - 1];
    const ayah = s.ayahs.find(x => x.n === a);
    sheet.open(`<h3>${esc(s.name)} — الآية ${arN(a)}</h3>
      <p style="font-family:var(--qfont);font-size:21px;line-height:2">${ayah.t}</p>
      <div class="loader" id="tfLoad"><div class="spin"></div>جارٍ تحميل التفسير…</div>
      <div id="tfBody"></div>
      <div class="src">المصدر: التفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف</div>
      <div class="fp-extra" style="margin-top:14px">
        <button class="pill-btn" id="ayPlay">${I.play} تشغيل من هنا</button>
        <button class="pill-btn ghost" id="ayMark">${I.bookmark} حفظ العلامة</button>
        <button class="pill-btn ghost" id="ayCopy">نسخ</button>
        <button class="pill-btn ghost" id="ayFav">${Fav.has('q:' + n + ':' + a) ? 'في المفضلة' : 'أضف للمفضلة'}</button>
        <button class="pill-btn ghost" id="ayNote">ملاحظة</button>
        <button class="pill-btn ghost" id="ayShare">صورة للمشاركة</button>
      </div>`);
    $('#ayPlay').onclick = () => { sheet.close(); Audio2.play(n, a, { openPlayer: true }); };
    const item = () => ({ id: 'q:' + n + ':' + a, type: 'q', s: n, a, ref: s.name + ' — الآية ' + arN(a), text: ayah.t });
    $('#ayFav').onclick = () => { const on = Fav.toggle(item()); toast(on ? 'أُضيفت للمفضلة' : 'أُزيلت من المفضلة'); $('#ayFav').textContent = on ? 'في المفضلة' : 'أضف للمفضلة'; };
    $('#ayNote').onclick = () => { sheet.close(); go('#/fav'); };
    $('#ayShare').onclick = () => Fav.share(item());
    $('#ayMark').onclick = () => {
      store.set('lastSurah', n); store.set('lastAyah', a);
      const marks = store.get('marks', []);
      if (!marks.some(m => m.s === n && m.a === a)) marks.unshift({ s: n, a, t: Date.now() });
      store.set('marks', marks.slice(0, 100));
      toast('تم حفظ العلامة');
    };
    $('#ayCopy').onclick = async () => {
      try {
        await navigator.clipboard.writeText(ayah.t + '\n(' + s.name + ' — ' + a + ')');
        toast('تم النسخ');
      } catch (e) { toast('النسخ غير متاح'); }
    };
    try {
      const key = n;
      let arr = this.tafsirCache.get(key);
      if (!arr) {
        arr = await loadJSON('./data/tafsir/' + String(n).padStart(3, '0') + '.json');
        this.tafsirCache.set(key, arr);
      }
      const item = arr.find(x => x.n === a);
      $('#tfLoad').remove();
      $('#tfBody').innerHTML = item
        ? `<p>${esc(item.t)}</p>`
        : '<p class="muted">لا يوجد تفسير لهذه الآية في هذا المصدر.</p>';
    } catch (e) {
      const l = $('#tfLoad');
      if (l) l.innerHTML = '<p class="muted">تعذّر تحميل التفسير. اتصل بالإنترنت وأعد المحاولة.</p>';
    }
  },

  async download(n) {
    await this.load();
    const s = this.data.surahs[n - 1];
    const rec = Audio2.st.reciter;
    if (DL.isDone(rec, n)) {
      sheet.open(`<h3>${esc(s.name)}</h3><p>السورة محمّلة بالفعل (${fmtBytes(DL.info(rec, n).bytes)}).</p>
        <button class="pill-btn" id="dlDel" style="background:#B33;color:#fff">${I.trash} حذف التحميل</button>
        <button class="pill-btn ghost" id="dlCancel" style="margin-inline-start:8px">رجوع</button>`);
      $('#dlDel').onclick = async () => {
        await DL.remove(rec, n); sheet.close(); toast('تم حذف التحميل'); render();
      };
      $('#dlCancel').onclick = () => sheet.close();
      return;
    }
    sheet.open(`<h3>تحميل ${esc(s.name)}</h3>
      <p class="small muted">${arN(s.ayahs.length)} آية بصوت ${esc(Audio2.reciterName())} — سيتم تحميلها للاستماع بدون إنترنت.</p>
      <div class="bar"><i id="dlBar"></i></div>
      <p class="small" id="dlTxt" style="margin-top:10px">بدأ التحميل…</p>`);
    try {
      const bytes = await DL.download(rec, n, s.ayahs.length, (i, total, b) => {
        const bar = $('#dlBar'); if (bar) bar.style.width = (100 * i / total) + '%';
        const t = $('#dlTxt'); if (t) t.textContent = `${arN(i)} من ${arN(total)} آية — ${fmtBytes(b)}`;
      });
      const t = $('#dlTxt'); if (t) t.textContent = 'تم التحميل ✓ ' + fmtBytes(bytes);
      toast('تم تحميل ' + s.name.replace('سُورَةُ ', ''));
      setTimeout(() => { sheet.close(); render(); }, 900);
    } catch (e) {
      const t = $('#dlTxt'); if (t) t.textContent = 'فشل التحميل: ' + e.message;
    }
  },

  async renderSearch(view) {
    await this.load();
    view.innerHTML = `<div class="search">${I.search}<input id="qs" placeholder="اكتب كلمة للبحث في كل آيات المصحف…"></div>
      <p class="small muted" style="margin:8px 4px">يتجاهل البحث التشكيل وصور الألف.</p>
      <div id="qsRes"></div>`;
    const input = $('#qs');
    let t;
    const run = () => {
      const q = normalizeAr(input.value);
      const box = $('#qsRes');
      if (q.length < 2) { box.innerHTML = '<div class="empty">اكتب حرفين على الأقل…</div>'; return; }
      const res = [];
      for (const s of this.data.surahs) {
        for (const a of s.ayahs) {
          if (normalizeAr(a.t).includes(q)) {
            res.push({ s, a });
            if (res.length >= 300) break;
          }
        }
        if (res.length >= 300) break;
      }
      box.innerHTML = res.length ? `<div class="section-head"><h2>النتائج</h2><span class="count">${arN(res.length)}${res.length >= 300 ? '+' : ''}</span></div>` +
        res.map(r => `<div class="hadith" data-go="#/quran/${r.s.n}/${r.a.n}">
            <div class="h-n">${esc(r.s.name.replace('سُورَةُ ', ''))} • آية ${arN(r.a.n)}</div>
            <div class="h-t" style="font-size:19px">${hl(r.a.t, input.value)}</div></div>`).join('')
        : '<div class="empty">لا توجد نتائج مطابقة.</div>';
      $$('#qsRes [data-go]').forEach(x => x.onclick = () => go(x.dataset.go));
    };
    input.oninput = () => { clearTimeout(t); t = setTimeout(run, 260); };
    input.focus();
  }
};

function hl(text, q) {
  const norm = normalizeAr(text);
  const nq = normalizeAr(q);
  if (!nq) return esc(text);
  let out = '', i = 0, pos = 0;
  while (true) {
    const idx = norm.indexOf(nq, pos);
    if (idx < 0) break;
    out += esc(text.slice(i, idx)) + '<mark>' + esc(text.slice(idx, idx + nq.length)) + '</mark>';
    i = idx + nq.length; pos = i;
  }
  return out + esc(text.slice(i));
}

route('quran', {
  title: 'القرآن <span class="accent">الكريم</span>', sub: '١١٤ سورة • ٦٠٤ صفحة',
  render: (v, p) => {
    if (!p || !p[0]) return Quran.renderList(v);
    const surah = +p[0], ayah = p[1] ? +p[1] : 1;
    return Quran.load().then(() => Quran.renderPage(v, Quran.pageOf(surah, ayah), { s: surah, a: ayah }));
  }
});
route('page', {
  title: 'المصحف', sub: '٦٠٤ صفحة',
  render: (v, p) => Quran.renderPage(v, +p[0] || 1, null)
});
route('juz', { title: 'الأجزاء', sub: '٣٠ جزءًا', render: v => Quran.renderJuz(v) });
route('qsearch', { title: 'بحث في <span class="accent">الآيات</span>', sub: 'كل المصحف', render: v => Quran.renderSearch(v) });
