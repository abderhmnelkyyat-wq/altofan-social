/* ================= المفضلة والملاحظات وصورة الآية ================= */
const Fav = {
  list() { return store.get('fav', []); },
  notes() { return store.get('notes', {}); },
  has(id) { return this.list().some(x => x.id === id); },
  toggle(item) {
    const l = this.list();
    const i = l.findIndex(x => x.id === item.id);
    if (i >= 0) l.splice(i, 1); else { item.at = new Date().toISOString().slice(0, 10); l.unshift(item); }
    store.set('fav', l);
    return i < 0;
  },
  note(id, text) {
    const n = this.notes();
    if (text && text.trim()) n[id] = text.trim(); else delete n[id];
    store.set('notes', n);
  },
  getNote(id) { return this.notes()[id] || ''; },

  /* صورة الآية — تُرسم محليًا على canvas، بلا إنترنت */
  async makeImage(item) {
    const W = 1080, H = 1350;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, '#14181F'); grd.addColorStop(1, '#0B0D11');
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(240,140,60,.35)'; g.lineWidth = 3; g.strokeRect(40, 40, W - 80, H - 80);
    g.fillStyle = '#F08C3C'; g.fillRect(W / 2 - 60, 96, 120, 5);
    g.textAlign = 'center'; g.direction = 'rtl';
    g.fillStyle = '#E9E2D6'; g.font = '44px Amiri, serif';
    const words = (item.text || '').split(/\s+/);
    const lines = []; let cur = '';
    const maxW = W - 200;
    words.forEach(w => {
      const t = cur ? cur + ' ' + w : w;
      if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
    });
    if (cur) lines.push(cur);
    const lh = 74, startY = Math.max(260, H / 2 - (lines.length * lh) / 2);
    g.font = '44px Amiri, serif';
    lines.forEach((ln, i) => g.fillText(ln, W / 2, startY + i * lh));
    g.font = '28px Tajawal, sans-serif'; g.fillStyle = '#8A9099';
    g.fillText(item.ref || '', W / 2, startY + lines.length * lh + 70);
    g.font = '26px Tajawal, sans-serif'; g.fillStyle = '#F08C3C';
    g.fillText('نور — رفيق المسلم', W / 2, H - 90);
    return cv;
  },
  async share(item) {
    const cv = await this.makeImage(item);
    cv.toBlob(async (blob) => {
      const file = new File([blob], 'ayah.png', { type: 'image/png' });
      try {
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: item.ref });
          return;
        }
      } catch (e) { }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'ayah.png'; a.click();
      toast('حُفظت الصورة على جهازك');
    }, 'image/png');
  },

  render(view) {
    const l = this.list();
    view.innerHTML = l.length ? `<div class="section-head"><h2>المفضلة</h2><span class="count">${arN(l.length)}</span></div>
      <div class="rows">${l.map(x => {
      const note = this.getNote(x.id);
      return `<div class="card" style="margin-bottom:10px">
          <p class="small muted" style="margin:0 0 6px">${esc(x.ref || '')}</p>
          <p style="font-family:var(--qfont);font-size:19px;line-height:1.95;margin:0 0 8px">${esc(x.text || '')}</p>
          ${note ? `<p class="small" style="margin:0 0 8px;line-height:1.8">ملاحظتي: ${esc(note)}</p>` : ''}
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="pill-btn ghost" data-share="${esc(x.id)}" style="padding:7px 12px">صورة للمشاركة</button>
            <button class="pill-btn ghost" data-note="${esc(x.id)}" style="padding:7px 12px">ملاحظة</button>
            <button class="pill-btn ghost" data-open="${esc(x.id)}" style="padding:7px 12px">افتح</button>
            <button class="pill-btn ghost" data-del="${esc(x.id)}" style="padding:7px 12px;border-color:#7a2b2b;color:#e08a8a">حذف</button>
          </div></div>`;
    }).join('')}</div>`
      : `<div class="card"><p class="small muted" style="margin:0;line-height:1.9">لا مفضلة بعد. افتح أي آية من المصحف واضغط «أضف للمفضلة».</p></div>`;
    $$('#view [data-share]').forEach(b => b.onclick = () => { const it = this.list().find(x => x.id === b.dataset.share); if (it) this.share(it); });
    $$('#view [data-del]').forEach(b => b.onclick = () => { store.set('fav', this.list().filter(x => x.id !== b.dataset.del)); this.render(view); });
    $$('#view [data-open]').forEach(b => b.onclick = () => { const [t, s, a] = b.dataset.open.split(':'); if (t === 'q') go('#/quran/' + s + '?a=' + a); });
    $$('#view [data-note]').forEach(b => b.onclick = () => {
      const id = b.dataset.note;
      const cur = this.getNote(id);
      sheet.open(`<h3>ملاحظة على الآية</h3>
        <textarea id="fvNote" rows="4" style="width:100%;background:var(--card2);border:1px solid var(--line);border-radius:12px;color:var(--text);font-family:inherit;font-size:15px;padding:10px">${esc(cur)}</textarea>
        <div class="fp-extra" style="margin-top:12px"><button class="pill-btn" id="fvSave">احفظ</button><button class="pill-btn ghost" id="fvDel">احذف الملاحظة</button></div>
        <p class="small muted" style="margin-top:10px">تبقى على جهازك فقط.</p>`);
      $('#fvSave').onclick = () => { this.note(id, $('#fvNote').value); sheet.close(); toast('حُفظت الملاحظة'); this.render(view); };
      $('#fvDel').onclick = () => { this.note(id, ''); sheet.close(); toast('حُذفت الملاحظة'); this.render(view); };
    });
  }
};

route('fav', { title: 'المفضلة <span class="accent">والملاحظات</span>', sub: 'آيات محفوظة وصور', render: v => Fav.render(v) });
