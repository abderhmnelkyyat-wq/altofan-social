/* ================= السبحة الرقمية ================= */
const Tasbih = {
  st() {
    return store.get('tasbih', { count: 0, total: 0, target: 33, phrase: 'سبحان الله' });
  },
  save(s) { store.set('tasbih', s); },

  async render(view) {
    const s = this.st();
    const phrases = ['سبحان الله', 'الحمد لله', 'الله أكبر', 'لا إله إلا الله', 'أستغفر الله', 'لا حول ولا قوة إلا بالله', 'سبحان الله وبحمده'];
    view.innerHTML = `
      <div class="card" style="text-align:center;padding-bottom:22px">
        <div class="counter">
          <div class="num" id="tCount">${arN(s.count)}</div>
          <div class="small muted">الهدف: ${arN(s.target)} • المتبقي: ${arN(Math.max(0, s.target - s.count))}</div>
          <div class="tap" id="tTap">${esc(s.phrase)}</div>
          <div class="small muted" style="line-height:1.8">اضغط في أي مكان في الدائرة للتسبيح</div>
        </div>
      </div>
      <div class="chips" style="justify-content:center;flex-wrap:wrap">
        ${phrases.map(p => `<button class="chip ${p === s.phrase ? 'on' : ''}" data-p="${esc(p)}">${esc(p)}</button>`).join('')}
      </div>
      <div class="fp-extra" style="margin-top:14px">
        <button class="pill-btn ghost" data-t="33">٣٣</button>
        <button class="pill-btn ghost" data-t="99">٩٩</button>
        <button class="pill-btn ghost" data-t="100">١٠٠</button>
        <button class="pill-btn ghost" data-t="1000">١٠٠٠</button>
      </div>
      <div class="card" style="margin-top:16px">
        <div class="kv"><span>إجمالي تسبيحاتك</span><b>${arN(s.total)}</b></div>
        <div class="kv"><span>الجلسة الحالية</span><b>${arN(s.count)}</b></div>
      </div>
      <button class="pill-btn ghost" id="tReset" style="width:100%;justify-content:center;margin-top:10px">تصفير العدّاد</button>`;
    const tap = () => {
      const cur = this.st();
      cur.count++; cur.total++;
      this.save(cur);
      $('#tCount').textContent = arN(cur.count);
      if (navigator.vibrate) navigator.vibrate(18);
      if (cur.count === cur.target) {
        if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
        toast('تم الهدف — ' + arN(cur.target) + ' ' + cur.phrase);
      }
    };
    $('#tTap').onclick = tap;
    $$('#view [data-p]').forEach(b => b.onclick = () => {
      const cur = this.st(); cur.phrase = b.dataset.p; cur.count = 0; this.save(cur); this.render(view);
    });
    $$('#view [data-t]').forEach(b => b.onclick = () => {
      const cur = this.st(); cur.target = +b.dataset.t; cur.count = 0; this.save(cur); this.render(view);
    });
    $('#tReset').onclick = () => {
      const cur = this.st(); cur.count = 0; this.save(cur); this.render(view); toast('تم التصفير');
    };
  }
};
route('tasbih', { title: 'السبحة <span class="accent">الرقمية</span>', sub: 'عدّاد التسبيح', render: v => Tasbih.render(v) });
