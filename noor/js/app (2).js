/* ================= الصفحة الرئيسية + المزيد + الإعدادات ================= */
const Home = {
  async render(view) {
    const last = { s: store.get('lastSurah', 0), a: store.get('lastAyah', 1) };
    let lastS = null;
    if (last.s) {
      try { await Quran.load(); lastS = Quran.data.surahs[last.s - 1]; } catch (e) { }
    }
    let ayahOfDay = null;
    try {
      await Quran.load();
      const all = [];
      const day = Math.floor(Date.now() / 86400000);
      const s = Quran.data.surahs[day % 114];
      ayahOfDay = { s, a: s.ayahs[Math.floor(day / 114) % s.ayahs.length] };
    } catch (e) { }
    const nx = Prayer.loc().lat != null ? Prayer.next() : null;
    const tiles = [
      { r: '#/quran', i: 'book', n: 'القرآن الكريم', s: '١١٤ سورة • تفسير' },
      { r: '#/adhkar', i: 'beads', n: 'الأذكار', s: 'حصن المسلم' },
      { r: '#/hadith', i: 'hadith', n: 'الأحاديث', s: '٩ كتب • ٤٠٩٤٣ حديثًا' },
      { r: '#/dreams', i: 'dreams', n: 'تفسير الأحلام', s: '٨٢ بابًا' },
      { r: '#/prayer', i: 'clock', n: 'مواقيت الصلاة', s: 'أذان وتقويم' },
      { r: '#/qibla', i: 'qibla', n: 'القبلة', s: 'بوصلة' },
      { r: '#/tasbih', i: 'beads', n: 'السبحة', s: 'عدّاد' },
      { r: '#/ward', i: 'book', n: 'الورد والختمة', s: 'هدف يومي' },
      { r: '#/salah', i: 'clock', n: 'تتبع الصلوات', s: 'يومي' },
      { r: '#/fiqh', i: 'book', n: 'الفقه والتعاليم', s: 'بمصدر موثّق' },
      { r: '#/apps', i: 'apps', n: 'تطبيقاتنا', s: 'ألحان الخير' }
    ];
    view.innerHTML = `
      <div class="hero">
        <img src="${CONFIG.icon}" alt="${esc(CONFIG.appName)}" class="hero-ico">
        <div class="hero-txt"><div class="hero-n">${esc(CONFIG.appName)} <span>${esc(CONFIG.appSub)}</span></div>
        <div class="hero-s">معك في كل طريق</div></div>
      </div>
      <div class="card" id="hHijri" style="display:flex;align-items:center;gap:12px">
        <div class="circle-btn done" style="width:46px;height:46px">${I.moon}</div>
        <div style="flex:1"><div class="small muted">التاريخ الهجري اليوم <span class="tag">تقديري</span></div>
        <div style="font-weight:800;font-size:17px;margin-top:2px">${Hijri.todayLine()}</div></div>
        <span class="round-arrow">${I.chevron}</span></div>
      ${lastS ? `<div class="feature" id="hResume">
        <div class="f-ico">${I.book}</div>
        <div><h3>متابعة القراءة</h3><p>${esc(lastS.name.replace('سُورَةُ ', ''))} — آية ${arN(last.a)}</p></div>
        <span class="f-go">${I.chevron}</span></div>`
        : `<div class="feature" id="hStart">
        <div class="f-ico">${I.book}</div>
        <div><h3>ابدأ من الفاتحة</h3><p>المصحف كامل — ٦٢٣٦ آية مع التفسير</p></div>
        <span class="f-go">${I.chevron}</span></div>`}
      ${nx ? `<div class="card" id="hPrayer" style="display:flex;align-items:center;gap:12px">
        <div class="circle-btn done" style="width:46px;height:46px">${I.clock}</div>
        <div style="flex:1"><div class="small muted">الصلاة القادمة</div>
        <div style="font-weight:800;font-size:17px">${nx.n} • ${Prayer.hm(nx.at)}</div></div>
        <span class="round-arrow">${I.chevron}</span></div>` : ''}
      <div class="section-head"><h2>الأقسام</h2><span class="count">كل شيء في مكانه</span></div>
      <div class="grid">
        ${tiles.map(t => `<a class="tile" href="${t.r}">
            <div class="ti">${I[t.i]}</div>
            <div><div class="tn">${t.n}</div><div class="ts">${t.s}</div></div></a>`).join('')}
      </div>
      ${ayahOfDay ? `<div class="section-head"><h2>آية اليوم</h2></div>
        <div class="card" id="hAyah" style="cursor:pointer">
          <div class="small muted" style="margin-bottom:8px">${esc(ayahOfDay.s.name)} • آية ${arN(ayahOfDay.a.n)}</div>
          <div style="font-family:var(--qfont);font-size:22px;line-height:2;text-align:justify">${ayahOfDay.a.t}</div>
          <div class="small" style="color:var(--orange);margin-top:10px">اضغط للتفسير ←</div>
        </div>` : ''}`;
    const hr = $('#hResume');
    if (hr) hr.onclick = () => go('#/quran/' + last.s + '/' + last.a);
    const hs = $('#hStart');
    if (hs) hs.onclick = () => go('#/quran/1');
    const hp = $('#hPrayer');
    if (hp) hp.onclick = () => go('#/prayer');
    const ha = $('#hAyah');
    if (ha) ha.onclick = () => go('#/quran/' + ayahOfDay.s.n + '/' + ayahOfDay.a.n);
  }
};

const More = {
  render(view) {
    const rows = [
      { r: '#/fiqh', i: 'book', t: 'الفقه والتعاليم', s: 'عمدة السالك • عبادات ومعاملات' },
      { r: '#/signs', i: 'info', t: 'إرشادات وتوعية', s: 'أشراط الساعة في الصحيحين' },
      { r: '#/dreams', i: 'dreams', t: 'تفسير الأحلام', s: 'منتخب الكلام في تفسير الأحلام' },
      { r: '#/prayer', i: 'clock', t: 'مواقيت الصلاة', s: 'أذان • تقويم هجري' },
      { r: '#/qibla', i: 'qibla', t: 'اتجاه القبلة', s: 'بوصلة القبلة' },
      { r: '#/tasbih', i: 'beads', t: 'السبحة الرقمية', s: 'عدّاد وأهداف' },
      { r: '#/zakat', i: 'info', t: 'حاسبة الزكاة', s: '٢٫٥٪ على ما زاد عن النصاب' },
      { r: '#/ward', i: 'book', t: 'الورد والختمة', s: 'هدف يومي وتقدّم الختمة' },
      { r: '#/hifz', i: 'check', t: 'الحفظ والمراجعة', s: 'قرآن وحديث • على جهازك' },
      { r: '#/jannah', i: 'dreams', t: 'ابني جنتك', s: 'بستان أعمالك اليومية' },
      { r: '#/muhasaba', i: 'moon', t: 'محاسبة النفس', s: 'وقفة المساء' },
      { r: '#/salah', i: 'clock', t: 'تتبع الصلوات', s: 'صلواتك وقضاء الفائتة' },
      { r: '#/adhkar', i: 'duas', t: 'الأدعية والأسماء الحسنى', s: '٩٠ دعاء • ٨٢ اسمًا' },
      { r: '#/apps', i: 'apps', t: 'تطبيقاتنا', s: 'تطبيقات الطوفان سوشيال' },
      { r: '#/sources', i: 'info', t: 'المصادر', s: 'كل نص في التطبيق ومن أين' },
      { r: '#/settings', i: 'settings', t: 'الإعدادات', s: 'المظهر • الخط • التحميلات' }
    ];
    view.innerHTML = `<div class="rows">${rows.map(x => `
      <div class="row" data-go="${x.r}">
        <div class="row-art">${I[x.i]}</div>
        <div class="row-main"><p class="t">${x.t}</p><p class="s">${x.s}</p></div>
        <span class="round-arrow">${I.chevron}</span></div>`).join('')}</div>`;
    $$('#view [data-go]').forEach(r => r.onclick = () => go(r.dataset.go));
    const hh = $('#hHijri'); if (hh) hh.onclick = () => go('#/hijri');
  }
};

const Sources = {
  render(view) {
    view.innerHTML = `<div class="card">
        <h3>${esc(CONFIG.appName)} — ${esc(CONFIG.appSub)}</h3>
        <p class="small muted" style="line-height:1.9;margin:0">كل نص في التطبيق مصدره مذكور تحت. لا يوجد أي نص ديني مكتوب من عندنا.</p>
      </div>
      ${CONFIG.sources.map(s => `<div class="card"><div class="kv" style="border:0;padding:0">
        <b>${esc(s.k)}</b></div><p class="small muted" style="margin:6px 0 0;line-height:1.8">${esc(s.v)}</p></div>`).join('')}
      <div class="card" id="fixCard">
        <h3>تصحيحات نصوص منقولة</h3>
        <p class="small muted" style="line-height:1.9;margin:0 0 8px">لا نعدّل نصًا منقولًا بالاجتهاد. كل تصحيح هنا قوبل على أربع نسخ رقمية مستقلة من «حصن المسلم»: المكتبة الشاملة (مطبعة سفير)، المكتبة السنية، مكتبة مدرسة فقاهت، ونسخة اسلاميات. المصدر الأصلي والعنوان بعد التصحيح والنسخ المؤيدة مذكورة.</p>
        <div id="fixList"><div class="loader"><div class="spin"></div>جارٍ التحميل…</div></div>
      </div>
      <div class="card">
        <h3>ملاحظات أمانة</h3>
        <p class="small muted" style="line-height:1.9;margin:0">
        • «مسند أحمد» في هذه النسخة مختصر (١٣٧٤ حديثًا) وليس المسند كاملًا، ومكتوب عليه «مختصر» في قائمة الكتب.<br>
        • كتاب «منتخب الكلام في تفسير الأحلام» منسوب لابن سيرين، والتحقيق أن مؤلفه الخليلي الداري، وفيه أقوال ابن سيرين وغيره من المعبّرين.<br>
        • التفسير المعروض هو «التفسير الميسر» الصادر عن مجمع الملك فهد.<br>
        • المواقيت محسوبة فلكيًا؛ يُستحسن مطابقتها مع مسجدك أو تقويم دار الإفتاء.</p>
      </div>`;
    loadJSON('./data/adhkar_fixes.json').then(d => {
      const el = $('#fixList'); if (!el) return;
      const nm = { shamela: 'الشاملة', alsunniah: 'السنية', efatwa: 'فقاهت', islamiaat: 'اسلاميات' };
      el.innerHTML = `<div class="section-head" style="margin:0 0 6px"><h2 style="font-size:14px">${arN(d.fixes.length)} عنوانًا صُحِّح</h2></div>`
        + d.fixes.map(f => `<div style="padding:10px 0;border-bottom:1px solid var(--line)">
            <p class="small" style="margin:0;line-height:1.8"><span class="muted">كان:</span> ${esc(f.before)}</p>
            <p class="small" style="margin:2px 0 0;line-height:1.8"><span class="accent">صار:</span> ${esc(f.after)}</p>
            <p class="small muted" style="margin:2px 0 0;font-size:11px">تدعمه: ${f.supporting.map(k => nm[k] || k).join(' · ')}</p>
          </div>`).join('')
        + `<p class="small muted" style="margin:10px 0 0;line-height:1.8">لم نغيّر ما اختلفت فيه النسخ بلا ترجيح، ولا ما كان اختلاف رسم إملائي فقط (مثل «ثوبا» و«ثوباً»).</p>`;
    }).catch(() => { const el = $('#fixList'); if (el) el.textContent = ''; });
  }
};

const Settings = {
  async render(view) {
    const bytes = await DL.totalBytes();
    const est = await DL.estimate();
    const dlList = Object.keys(DL.list()).map(k => {
      const [rec, s] = k.split(':');
      return { rec, s: +s, ...DL.list()[k] };
    });
    const font = store.get('fontScale', 1);
    view.innerHTML = `
      <div class="card">
        <h3>المظهر</h3>
        <div class="switch"><span>الوضع الليلي</span>
          <div class="toggle ${theme.get() === 'dark' ? 'on' : ''}" id="sTheme"><i></i></div></div>
      </div>
      <div class="card" id="remCard">
        <h3>تذكير الأذكار</h3>
        <p class="small muted" style="margin:0 0 8px;line-height:1.8">يعمل والتطبيق مفتوح فقط في المتصفح. في نسخة الأندرويد سيكون إشعارًا حقيقيًا.</p>
        ${[['morning', 'أذكار الصباح'], ['evening', 'أذكار المساء'], ['sleep', 'أذكار النوم'], ['kahf', 'الكهف يوم الجمعة']].map(([k, t]) => `
          <div class="switch" style="margin:6px 0"><span>${t}</span><div class="toggle ${Remind.get()[k] ? 'on' : ''}" data-rem="${k}"><i></i></div></div>`).join('')}
        <button class="pill-btn ghost" id="remPerm" style="margin:8px auto 0">اسمح بالإشعارات</button>
      </div>
      <div class="card">
        <h3>حجم خط المصحف</h3>
        <div class="fp-extra" style="justify-content:space-between;margin:0">
          <button class="pill-btn ghost" id="fMinus">أ −</button>
          <span class="small muted" id="fVal">${Math.round(font * 100)}%</span>
          <button class="pill-btn ghost" id="fPlus">أ +</button>
        </div>
      </div>
      <div class="card">
        <h3>التحميلات (استماع بدون نت)</h3>
        <div class="kv"><span>المساحة المستخدمة</span><b>${fmtBytes(bytes)}</b></div>
        ${est ? `<div class="kv"><span>المتاح على الجهاز</span><b>${fmtBytes(Math.max(0, (est.quota || 0) - (est.usage || 0)))}</b></div>` : ''}
        ${dlList.length ? dlList.map(d => `<div class="kv"><span>${esc((Quran.data ? (Quran.data.surahs[d.s - 1] || {}).name : '') || ('سورة ' + d.s))} — ${esc((CONFIG.reciters.find(r => r.id === d.rec) || {}).name || '')}</span>
            <b><button class="circle-btn" data-del="${d.rec}:${d.s}" style="width:34px;height:34px">${I.trash}</button></b></div>`).join('')
        : '<p class="small muted" style="margin:8px 0 0">لا توجد سور محمّلة. يمكنك تحميل أي سورة من صفحة القرآن.</p>'}
      </div>
      <div class="card">
        <h3>الصلاة</h3>
        <div class="kv"><span>الموقع</span><b>${esc(Prayer.loc().label || 'غير محدد')}</b></div>
        <div class="kv"><span>طريقة الحساب</span><b>${esc((METHODS.find(m => m.id === Prayer.method()) || {}).name || '')}</b></div>
        <div class="fp-extra" style="margin-top:12px"><a class="pill-btn ghost" href="#/prayer">تعديل من صفحة المواقيت</a></div>
      </div>
      <div class="card">
        <h3>عن التطبيق</h3>
        <div class="kv"><span>الإصدار</span><b>${esc(CONFIG.version)}</b></div>
        <div class="kv"><span>يعمل بدون نت</span><b>النصوص كلها محليّة</b></div>
        <div class="fp-extra" style="margin-top:12px">
          <button class="pill-btn ghost" id="sUpdate">تحديث التطبيق</button>
          <a class="pill-btn ghost" href="#/sources">المصادر</a>
        </div>
      </div>`;
    $('#sTheme').onclick = () => { theme.toggle(); this.render(view); };
    $$('#view [data-rem]').forEach(t => t.onclick = () => { Remind.set(t.dataset.rem, !Remind.get()[t.dataset.rem]); this.render(view); });
    const rp = $('#remPerm'); if (rp) rp.onclick = async () => { const ok = await Remind.ask(); toast(ok ? 'تم السماح بالإشعارات' : 'لم يُسمح بالإشعارات'); };
    $('#fPlus').onclick = () => { store.set('fontScale', Math.min(1.8, font + 0.1)); this.render(view); };
    $('#fMinus').onclick = () => { store.set('fontScale', Math.max(0.8, font - 0.1)); this.render(view); };
    $('#sUpdate').onclick = async () => {
      try {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) { await reg.update(); toast('تم التحديث'); }
        else toast('التحديث غير متاح هنا');
      } catch (e) { toast('تعذّر التحديث'); }
    };
    $$('#view [data-del]').forEach(b => b.onclick = async () => {
      const [rec, s] = b.dataset.del.split(':');
      await DL.remove(rec, +s);
      toast('تم الحذف');
      this.render(view);
    });
  }
};

route('home', { title: 'نور <span class="accent">رفيق المسلم</span>', sub: 'قرآن • أذكار • أحاديث • تفسير الأحلام', render: v => Home.render(v) });
route('more', { title: 'المزيد', sub: 'كل الأقسام والإعدادات', render: v => More.render(v) });
route('sources', { title: 'المصادر', sub: 'كل نص ومن أين', render: v => Sources.render(v) });
route('settings', { title: 'الإعدادات', sub: 'المظهر والخط والتحميلات', render: v => Settings.render(v) });

/* ---------- boot ---------- */
window.addEventListener('load', async () => {
  Audio2.init();
  try { await Audio2.ensureQuran(); } catch (e) { }
  Audio2.paint();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => { });
  }
});
