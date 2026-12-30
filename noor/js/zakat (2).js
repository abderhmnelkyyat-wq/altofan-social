/* ================= حاسبة الزكاة ================= */
const GOLD = { price: 6366, date: '٣٠ ديسمبر ٢٠٢٦' };
const Zakat = {
  vals() { return store.get('zakat', { cash: '', gold: '', silver: '', invest: '', owed: '', debt: '', gram: '' }); },
  save(v) { store.set('zakat', v); },
  num(x) { const n = parseFloat(String(x).replace(/[^0-9.]/g, '')); return isFinite(n) ? n : 0; },
  render(view) {
    const v = this.vals();
    view.innerHTML = `
      <div class="card">
        <h3>أدخل أموالك</h3>
        <p class="small muted" style="line-height:1.8;margin:0 0 12px">كل الأرقام بالجنيه المصري. تعمل الحاسبة على جهازك، ولا تُرسل أي بيانات إلى أي مكان.</p>
        ${[['cash', 'النقود السائلة (نقدًا + البنك)'], ['gold', 'قيمة الذهب (بالجنيه)'], ['silver', 'قيمة الفضة (بالجنيه)'], ['invest', 'أسهم/استثمارات/بضاعة'], ['owed', 'أموال لك عند الآخرين'], ['debt', 'ديون عليك (تُخصم)']].map(([k, l]) => `
          <div style="margin-bottom:10px"><label class="small muted">${l}</label>
            <input type="text" inputmode="decimal" data-k="${k}" value="${esc(v[k] || '')}" placeholder="0"></div>`).join('')}
        <div style="margin-bottom:6px">
          <label class="small muted">سعر جرام الذهب اليوم — عيار أربعة وعشرين بالجنيه (بدون مصنعية)</label>
          <input type="text" inputmode="decimal" data-k="gram" value="${esc(v.gram || GOLD.price)}">
          <div class="small muted" style="margin-top:6px;line-height:1.7">آخر تحديث في التطبيق: ${GOLD.date} — ${arN(GOLD.price.toLocaleString('en-US'))} ج. عدّله إلى سعر اليوم عند الصائغ قبل الحساب.</div>
        </div>
      </div>
      <div class="card" id="zRes"></div>
      <div class="card">
        <h3>${I.info} الأساس</h3>
        <p class="small muted" style="line-height:1.9;margin:0">
        • النصاب: ٨٥ جرامًا من الذهب بعيار أربعة وعشرين (أو ٥٩٥ جرامًا من الفضة).<br>
        • المقدار: ربع العشر = ٢٫٥٪ من المال الزائد عن النصاب بعد خصم الديون.<br>
        • الحول: مرور سنة قمرية على بلوغ النصاب.<br>
        • هذه حاسبة تقديرية؛ للفتوى في حالتك ارجع إلى دار الإفتاء المصرية.</p>
      </div>`;
    const calc = () => {
      const cur = {};
      $$('#view [data-k]').forEach(i => cur[i.dataset.k] = i.value);
      this.save(cur);
      const assets = this.num(cur.cash) + this.num(cur.gold) + this.num(cur.silver) + this.num(cur.invest) + this.num(cur.owed);
      const net = Math.max(0, assets - this.num(cur.debt));
      const gram = this.num(cur.gram) || GOLD.price;
      const nisab = gram > 0 ? 85 * gram : 0;
      const box = $('#zRes');
      const usingDefault = !this.num(cur.gram);
      const due = net >= nisab ? net * 0.025 : 0;
      box.innerHTML = `
        <div class="kv"><span>إجمالي الأموال</span><b>${arN(Math.round(assets).toLocaleString('en-US'))} ج</b></div>
        <div class="kv"><span>بعد خصم الديون</span><b>${arN(Math.round(net).toLocaleString('en-US'))} ج</b></div>
        <div class="kv"><span>النصاب (٨٥ جرامًا × عيار أربعة وعشرين)</span><b>${arN(Math.round(nisab).toLocaleString('en-US'))} ج</b></div>
        <div class="prayer-next" style="margin:14px 0 0;padding:16px">
          <div class="lbl">${due > 0 ? 'الزكاة المستحقة (٢٫٥٪)' : 'لم تبلغ النصاب'}</div>
          <div class="nm" style="font-size:26px">${due > 0 ? arN(Math.round(due).toLocaleString('en-US')) + ' ج' : '—'}</div>
        </div>
        ${usingDefault ? `<p class="small muted" style="margin:10px 0 0;line-height:1.7">الحساب على سعر ${GOLD.date}: ${arN(GOLD.price.toLocaleString('en-US'))} ج للجرام عيار أربعة وعشرين — اكتب سعر اليوم لو مختلف.</p>` : ''}`;
    };
    $$('#view [data-k]').forEach(i => i.oninput = calc);
    calc();
  }
};
route('zakat', { title: 'حاسبة <span class="accent">الزكاة</span>', sub: '٢٫٥٪ على ما زاد عن النصاب', render: v => Zakat.render(v) });
