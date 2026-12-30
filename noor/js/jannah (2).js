/* ================= ابني جنتك ================= */
const Jannah = {
  DEEDS: [
    { id: 'salah', t: 'الصلوات الخمس في وقتها', ic: 'clock' },
    { id: 'adhkar', t: 'ذكر الصباح والمساء', ic: 'beads' },
    { id: 'ward', t: 'ورد القرآن', ic: 'book' },
    { id: 'sadaqa', t: 'صدقة', ic: 'info' },
    { id: 'istighfar', t: 'استغفار', ic: 'duas' },
    { id: 'rahm', t: 'صلة رحم', ic: 'home' },
    { id: 'walidayn', t: 'بر الوالدين', ic: 'home' },
    { id: 'siyam', t: 'صيام', ic: 'moon' },
    { id: 'khuluq', t: 'حسن خلق', ic: 'check' }
  ],
  st: null,
  day(d = new Date()) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); },
  state() {
    if (!this.st) { this.st = store.get('jannah', { days: {}, custom: [] }); if (!this.st.days) this.st.days = {}; if (!this.st.custom) this.st.custom = []; }
    return this.st;
  },
  save() { store.set('jannah', this.st); },
  deeds() { return this.DEEDS.concat(this.state().custom.map(c => ({ id: c.id, t: c.t, custom: true }))); },
  done(k = this.day()) { return this.state().days[k] || []; },
  toggle(id) {
    const s = this.state(), k = this.day();
    const list = s.days[k] || (s.days[k] = []);
    const i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1); else list.push(id);
    if (!list.length) delete s.days[k];
    this.save();
  },
  totals() {
    const s = this.state();
    let deeds = 0, days = 0;
    Object.keys(s.days).forEach(k => { deeds += s.days[k].length; if (s.days[k].length) days++; });
    return { deeds, days };
  },
  streak() {
    const s = this.state();
    let n = 0;
    const d = new Date();
    if (!s.days[this.day(d)]) d.setDate(d.getDate() - 1);
    while (s.days[this.day(d)] && s.days[this.day(d)].length) { n++; d.setDate(d.getDate() - 1); }
    return n;
  },
  range(days) {
    const s = this.state(); let total = 0, full = 0;
    for (let i = 0; i < days; i++) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const l = s.days[this.day(d)] || [];
      total += l.length;
      if (l.length >= this.deeds().length) full++;
    }
    return { total, full };
  },

  /* -------- رسم البستان -------- */
  garden() {
    const t = this.totals(), st = this.streak();
    const n = t.deeds;
    const plants = Math.min(28, Math.floor(n / 2));
    const trees = Math.min(9, Math.floor(t.days / 2));
    const W = 360, H = 260;
    let seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    let out = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" class="jg-svg" aria-label="بستانك">
      <defs>
        <linearGradient id="jgSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--jg-sky1,#141B26)"/><stop offset="100%" stop-color="var(--jg-sky2,#0E1116)"/>
        </linearGradient>
        <linearGradient id="jgGround" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#243024"/><stop offset="100%" stop-color="#16201A"/>
        </linearGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#jgSky)"/>`;
    // نجوم بعدد الأيام
    for (let i = 0; i < Math.min(26, t.days * 2); i++) {
      out += `<circle cx="${(rnd() * W).toFixed(1)}" cy="${(rnd() * 90).toFixed(1)}" r="${(rnd() * 1.2 + .5).toFixed(1)}" fill="#F6D9A0" opacity="${(rnd() * .5 + .25).toFixed(2)}"/>`;
    }
    // قمر يظهر بعد ٣ أيام
    if (t.days >= 3) out += `<circle cx="300" cy="46" r="16" fill="#F7E3B4" opacity=".9"/><circle cx="292" cy="40" r="15" fill="url(#jgSky)" opacity=".95"/>`;
    // أرض
    out += `<path d="M0 ${H} L0 200 Q90 178 180 198 T360 192 L360 ${H} Z" fill="url(#jgGround)"/>`;
    // نهر بعد ٥ أيام متتابعة
    if (st >= 5) {
      out += `<path d="M-10 224 Q90 206 180 222 T370 214 L370 232 Q180 242 90 228 T-10 240 Z" fill="#2C6E8F" opacity=".85"/>
      <path d="M-10 228 Q90 210 180 226 T370 218" stroke="#7FC7E3" stroke-width="1.2" fill="none" opacity=".6"/>`;
    }
    // أشجار
    for (let i = 0; i < trees; i++) {
      const x = 24 + (i * (W - 60) / Math.max(1, trees - 1 || 1)) + (rnd() * 14 - 7);
      const y = 208 - rnd() * 10;
      const s = .8 + rnd() * .5;
      out += `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${s.toFixed(2)})">
        <rect x="-2.5" y="-16" width="5" height="18" rx="2" fill="#4A3A2A"/>
        <circle cx="0" cy="-24" r="12" fill="#2E6B45"/>
        <circle cx="-8" cy="-18" r="9" fill="#357A4E"/>
        <circle cx="8" cy="-19" r="8.5" fill="#275C3C"/></g>`;
    }
    // نباتات صغيرة
    for (let i = 0; i < plants; i++) {
      const x = 10 + rnd() * (W - 20);
      const y = 206 + rnd() * 40;
      out += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} q-4 -9 0 -14 q4 5 0 14" fill="#3C8A57" opacity="${(.55 + rnd() * .4).toFixed(2)}"/>`;
    }
    // أول برعم
    if (n >= 1 && n < 2) out += `<g transform="translate(180,204)"><path d="M0 0 q-3 -12 0 -18" stroke="#3C8A57" stroke-width="2" fill="none"/><circle cx="-4" cy="-18" r="3.4" fill="#8FD3A6"/><circle cx="3" cy="-15" r="3" fill="#6FBF8A"/></g>`;
    if (!n) out += `<text x="180" y="150" text-anchor="middle" fill="#6B7280" font-size="13" font-family="inherit">بستانك ينتظر أول عمل</text>`;
    out += `</svg>`;
    return out;
  },

  render(view) {
    const st = this.state();
    const deeds = this.deeds();
    const done = this.done();
    const t = this.totals();
    const wk = this.range(7), mo = this.range(30);
    const streak = this.streak();
    const pct = Math.round(100 * done.length / deeds.length);
    view.innerHTML = `
      <div class="jg-wrap">${this.garden()}</div>
      <div class="card" style="margin-top:-18px;position:relative;z-index:2">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div><div class="small muted">أعمال اليوم</div><div style="font-weight:800;font-size:18px">${arN(done.length)} من ${arN(deeds.length)}</div></div>
          <div style="text-align:left"><div class="small muted">تتابعك</div><div style="font-weight:800;font-size:18px">${arN(streak)} يومًا</div></div>
        </div>
        <div class="bar" style="margin:10px 0 0"><i style="width:${pct}%"></i></div>
      </div>
      <div class="rows" id="jgList">${deeds.map(d => {
      const on = done.includes(d.id);
      return `<div class="row" data-d="${d.id}">
          <div class="row-art" style="${on ? 'background:var(--orange);color:#1A1206' : ''}">${on ? I.check : (I[d.ic] || I.beads)}</div>
          <div class="row-main"><p class="t" style="${on ? '' : 'opacity:.85'}">${esc(d.t)}</p>
            <p class="s">${on ? 'أُتمّ اليوم — نمت في بستانك' : 'لم يُسجّل بعد'}</p></div>
          <span class="round-arrow">${I.chevron}</span></div>`;
    }).join('')}</div>
      <div style="display:flex;gap:8px;margin-top:12px">
        <input id="jgNew" type="text" placeholder="عمل جديد تضيفه لنفسك" style="flex:1">
        <button class="pill-btn ghost" id="jgAdd" style="padding:10px 16px">أضف</button>
      </div>
      <div class="section-head"><h2>ما بنيته</h2></div>
      <div class="card">
        <div class="kv"><span>هذا الأسبوع</span><b>${arN(wk.total)} عملًا</b></div>
        <div class="kv"><span>هذا الشهر</span><b>${arN(mo.total)} عملًا</b></div>
        <div class="kv"><span>إجمالًا</span><b>${arN(t.deeds)} عملًا في ${arN(t.days)} يومًا</b></div>
        <div class="kv"><span>أيام كاملة</span><b>${arN(mo.full)} هذا الشهر</b></div>
      </div>
      <p class="small muted" style="margin:14px 4px;line-height:1.9">كل ما هنا محفوظ على جهازك وحده، بلا حساب ولا مزامنة. اليوم الذي لم تسجّل فيه شيئًا ليس خسارة — هو <b>فرصة جديدة</b>، والبستان ينتظرك كما هو. لا نَعِد بثواب بعينه ولا ننسب للنبي صلى الله عليه وسلم نصًا لم يثبت؛ وما ورد من فضل فهو في كتاب الله وسنة نبيه بين يديك في هذا التطبيق.</p>`;
    $$('#jgList .row').forEach(r => r.onclick = () => { this.toggle(r.dataset.d); this.render(view); });
    $('#jgAdd').onclick = () => {
      const v = ($('#jgNew').value || '').trim();
      if (!v) return;
      st.custom.push({ id: 'c' + Date.now().toString(36), t: v.slice(0, 60) });
      this.save(); this.render(view);
    };
  }
};

route('jannah', { title: 'ابني <span class="accent">جنتك</span>', sub: 'بستان أعمالك', render: v => Jannah.render(v) });
