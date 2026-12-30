/* ================= قائمة الاختصار ================= */
const Menu = {
  SECTIONS: [
    { g: 'القرآن والحديث', items: [
      { r: '#/quran', t: 'القرآن الكريم', s: '١١٤ سورة • ٦٠٤ صفحة' },
      { r: '#/gsearch', t: 'البحث الشامل', s: 'كل الأقسام مرة واحدة' },
      { r: '#/qsearch', t: 'بحث في الآيات', s: 'كل المصحف' },
      { r: '#/hadith', t: 'الأحاديث', s: '٩ كتب' },
      { r: '#/hifz', t: 'الحفظ والمراجعة', s: 'قرآن وحديث' },
      { r: '#/fav', t: 'المفضلة والملاحظات', s: 'آيات محفوظة وصور' }
    ] },
    { g: 'الذكر والدعاء', items: [
      { r: '#/adhkar', t: 'الأذكار والأدعية', s: 'حصن المسلم • ٩٠ دعاء' },
      { r: '#/tasbih', t: 'السبحة الرقمية', s: 'عدّاد' },
      { r: '#/ward', t: 'الورد والختمة', s: 'هدف يومي' }
    ] },
    { g: 'العبادة والوقت', items: [
      { r: '#/prayer', t: 'مواقيت الصلاة', s: 'أذان وتقويم' },
      { r: '#/qibla', t: 'اتجاه القبلة', s: 'بوصلة' },
      { r: '#/salah', t: 'تتبع الصلوات', s: 'وقضاء الفائتة' },
      { r: '#/hijri', t: 'التقويم الهجري', s: 'تقديري ± يوم' },
      { r: '#/zakat', t: 'حاسبة الزكاة', s: '٢٫٥٪' }
    ] },
    { g: 'العلم والفقه', items: [
      { r: '#/fiqh', t: 'الفقه والتعاليم', s: 'شافعي وحنبلي' },
      { r: '#/signs', t: 'إرشادات وتوعية', s: 'أشراط الساعة' },
      { r: '#/dreams', t: 'تفسير الأحلام', s: '٨٢ بابًا' }
    ] },
    { g: 'نفسك', items: [
      { r: '#/jannah', t: 'ابني جنتك', s: 'بستان أعمالك' },
      { r: '#/muhasaba', t: 'محاسبة النفس', s: 'وقفة المساء' }
    ] },
    { g: 'التطبيق', items: [
      { r: '#/apps', t: 'تطبيقاتنا', s: 'الطوفان سوشيال' },
      { r: '#/sources', t: 'المصادر', s: 'كل نص ومن أين' },
      { r: '#/settings', t: 'الإعدادات', s: 'المظهر والخط' }
    ] }
  ],

  rating() { return store.get('rating', null); },
  requests() { return store.get('requests', []); },

  render(view) {
    const rt = this.rating();
    const rq = this.requests();
    view.innerHTML = `
      ${this.SECTIONS.map(g => `
        <div class="section-head"><h2>${g.g}</h2></div>
        <div class="rows">${g.items.map(x => `
          <div class="row" data-go="${x.r}">
            <div class="row-main"><p class="t">${x.t}</p><p class="s">${x.s}</p></div>
            <span class="round-arrow">${I.chevron}</span></div>`).join('')}</div>`).join('')}

      <div class="section-head"><h2>رأيك</h2></div>
      <div class="card">
        <h3>قيّم التطبيق</h3>
        ${rt ? `<p class="small muted" style="margin:0 0 8px">تقييمك المحفوظ: ${'★'.repeat(rt.stars)}${'☆'.repeat(5 - rt.stars)}${rt.note ? ' — «' + esc(rt.note) + '»' : ''}</p>` : ''}
        <div style="display:flex;gap:6px;justify-content:center;font-size:26px;margin:6px 0" id="mStars">
          ${[1, 2, 3, 4, 5].map(n => `<span data-s="${n}" style="cursor:pointer;color:${rt && rt.stars >= n ? 'var(--orange)' : 'var(--muted2)'}">★</span>`).join('')}
        </div>
        <textarea id="mNote" rows="2" placeholder="ملاحظة (اختياري)" style="width:100%;background:var(--card2);border:1px solid var(--line);border-radius:12px;color:var(--text);font-family:inherit;font-size:14px;padding:10px">${rt && rt.note ? esc(rt.note) : ''}</textarea>
        <button class="pill-btn" id="mRateSave" style="margin:10px auto 0">احفظ تقييمي</button>
        <p class="small muted" style="margin:10px 0 0;line-height:1.9">التطبيق ليس على متجر جوجل بعد، فالتقييم يُحفظ على جهازك فقط ولا يُرسل لأحد. لو نُشر لاحقًا على المتجر يمكن ربط الزر بصفحة التقييم هناك.</p>
      </div>
      <div class="card">
        <h3>اطلب ميزة أو نشاطًا مشابهًا</h3>
        <label class="small muted">القسم (اختياري)</label>
        <select id="mSec" style="margin:6px 0 10px">${[{ v: '', t: 'بلا قسم محدد' }].concat(this.SECTIONS.flatMap(g => g.items.map(i => ({ v: i.t, t: g.g + ' • ' + i.t })))).map(o => `<option value="${esc(o.v)}">${esc(o.t)}</option>`).join('')}</select>
        <textarea id="mReq" rows="3" placeholder="ما الذي تريد إضافته؟" style="width:100%;background:var(--card2);border:1px solid var(--line);border-radius:12px;color:var(--text);font-family:inherit;font-size:14px;padding:10px"></textarea>
        <button class="pill-btn" id="mReqSave" style="margin:10px auto 0">احفظ الطلب</button>
        <p class="small muted" style="margin:10px 0 0;line-height:1.9">لا يوجد قناة إرسال متصلة الآن، فالطلب يُحفظ على جهازك ويظهر في «طلباتي» تحت. لو تحب يوصلك على واتساب، اضغط الزر بعد الحفظ — يفتح واتساب برسالة فيها طلبك.</p>
        ${rq.length ? `<div class="section-head" style="margin:14px 0 6px"><h2 style="font-size:14px">طلباتي (${arN(rq.length)})</h2></div>
          ${rq.slice().reverse().map((r, i) => `<div style="padding:10px 0;border-bottom:1px solid var(--line)">
            <p class="small" style="margin:0;line-height:1.8">${esc(r.text)}</p>
            <p class="small muted" style="margin:2px 0 0;font-size:11px">${esc(r.section || 'بلا قسم')} • ${esc(r.at)}</p>
            <div style="display:flex;gap:8px;margin-top:6px">
              <a class="small" style="color:var(--orange)" href="https://wa.me/201206623499?text=${encodeURIComponent('طلب ميزة في تطبيق نور: ' + r.text)}" target="_blank" rel="noopener">أرسله واتساب</a>
              <span class="small" data-del="${rq.length - 1 - i}" style="color:#e08a8a;cursor:pointer">حذف</span>
            </div></div>`).join('')}` : ''}
      </div>`;
    $$('#view [data-go]').forEach(r => r.onclick = () => go(r.dataset.go));
    $$('#mStars span').forEach(sp => sp.onclick = () => {
      const n = +sp.dataset.s;
      $$('#mStars span').forEach(x => x.style.color = +x.dataset.s <= n ? 'var(--orange)' : 'var(--muted2)');
      this._stars = n;
    });
    $('#mRateSave').onclick = () => {
      const stars = this._stars || (rt ? rt.stars : 0);
      if (!stars) { toast('اختر عدد النجوم'); return; }
      store.set('rating', { stars, note: $('#mNote').value.trim(), at: new Date().toISOString().slice(0, 10) });
      toast('حُفظ تقييمك على جهازك');
      this.render(view);
    };
    $('#mReqSave').onclick = () => {
      const text = $('#mReq').value.trim();
      if (!text) { toast('اكتب طلبك أولًا'); return; }
      const list = this.requests();
      list.push({ text, section: $('#mSec').value, at: new Date().toISOString().slice(0, 10) });
      store.set('requests', list);
      toast('حُفظ طلبك');
      this.render(view);
    };
    $$('#view [data-del]').forEach(x => x.onclick = () => {
      const list = this.requests(); list.splice(+x.dataset.del, 1); store.set('requests', list); this.render(view);
    });
  }
};

route('menu', { title: 'قائمة <span class="accent">الاختصار</span>', sub: 'كل الأقسام في مكان', render: v => Menu.render(v) });
