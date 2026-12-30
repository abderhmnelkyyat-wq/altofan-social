/* ================= تتبع الصلوات ================= */
const Salah = {
  KEYS: [['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']],
  STATES: [['jamaa', 'جماعة'], ['ontime', 'في الوقت'], ['late', 'متأخرة'], ['missed', 'فائتة']],
  st() { return store.get('salah', {}); },
  save(s) { store.set('salah', s); },
  day(d = new Date()) { return d.toISOString().slice(0, 10); },
  render(view) {
    const all = this.st();
    const today = this.day();
    const t = all[today] || {};
    const draw = () => {
      const cur = this.st()[today] || {};
      const week = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const k = this.day(d);
        const rec = this.st()[k] || {};
        const done = this.KEYS.filter(x => rec[x[0]] && rec[x[0]] !== 'missed').length;
        week.push({ k, done, label: d.toLocaleDateString('ar-EG', { weekday: 'short' }) });
      }
      let missedTotal = 0;
      Object.values(this.st()).forEach(rec => this.KEYS.forEach(x => { if (rec[x[0]] === 'missed') missedTotal++; }));
      view.innerHTML = `
        <div class="card">
          <h3>صلوات اليوم</h3>
          ${this.KEYS.map(([k, n]) => `
            <div class="switch" style="flex-wrap:wrap;gap:8px">
              <span style="font-weight:700">${n}</span>
              <span style="display:flex;gap:6px;flex-wrap:wrap">
                ${this.STATES.map(([sk, sn]) => `<button class="chip ${cur[k] === sk ? 'on' : ''}" data-p="${k}" data-s="${sk}" style="padding:6px 10px;font-size:12px">${sn}</button>`).join('')}
              </span>
            </div>`).join('')}
        </div>
        <div class="card">
          <h3>آخر ٧ أيام</h3>
          <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:6px;height:90px;margin-top:8px">
            ${week.map(w => `<div style="flex:1;text-align:center">
                <div style="height:${Math.max(6, w.done * 14)}px;background:${w.done >= 5 ? 'var(--orange)' : 'var(--card2)'};border-radius:8px;margin-bottom:6px"></div>
                <div class="small muted">${w.label}</div>
                <div class="small">${arN(w.done)}/٥</div></div>`).join('')}
          </div>
        </div>
        <div class="card">
          <div class="kv"><span>صلوات فائتة مسجّلة</span><b>${arN(missedTotal)}</b></div>
          <div class="kv"><span>صلوات في وقتها اليوم</span><b>${arN(this.KEYS.filter(x => cur[x[0]] === 'ontime' || cur[x[0]] === 'jamaa').length)}/٥</b></div>
        </div>
        <p class="small muted" style="margin:16px 4px;line-height:1.9">التسجيل تقوم به بنفسك، وهو محفوظ على جهازك فقط. الفوائت تظهر في العدّاد لقضائها.</p>`;
      $$('#view [data-p]').forEach(b => b.onclick = () => {
        const s = this.st();
        const k = b.dataset.p, v = b.dataset.s;
        s[today] = s[today] || {};
        if (s[today][k] === v) delete s[today][k]; else s[today][k] = v;
        this.save(s);
        if (navigator.vibrate) navigator.vibrate(15);
        draw();
      });
    };
    draw();
  }
};
route('salah', { title: 'تتبع <span class="accent">الصلوات</span>', sub: 'صلواتك اليومية وقضاء الفوائت', render: v => Salah.render(v) });
