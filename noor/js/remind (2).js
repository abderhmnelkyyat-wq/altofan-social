/* ================= تذكير الأذكار ================= */
const Remind = {
  def() { return { morning: true, evening: true, sleep: false, kahf: true }; },
  get() { return Object.assign(this.def(), store.get('reminders', {})); },
  set(k, v) { const r = this.get(); r[k] = v; store.set('reminders', r); },
  fired(k) { const d = store.get('remFired', {}); return d[k] === this.dayKey(); },
  mark(k) { const d = store.get('remFired', {}); d[k] = this.dayKey(); store.set('remFired', d); },
  dayKey() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); },
  mins(d) { return d ? d.getHours() * 60 + d.getMinutes() : -1; },
  nowMins() { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); },

  due() {
    const r = this.get();
    const t = Prayer.loc().lat != null ? Prayer.times() : null;
    const now = this.nowMins();
    const isFri = new Date().getDay() === 5;
    const out = [];
    if (t) {
      if (r.morning && now >= this.mins(t.fajr) + 20 && now < this.mins(t.fajr) + 300) out.push({ k: 'morning', t: 'أذكار الصباح', go: '#/adhkar' });
      if (r.evening && now >= this.mins(t.asr) + 10 && now < this.mins(t.asr) + 240) out.push({ k: 'evening', t: 'أذكار المساء', go: '#/adhkar' });
      if (r.sleep && now >= this.mins(t.isha) && now < this.mins(t.isha) + 240) out.push({ k: 'sleep', t: 'أذكار النوم', go: '#/adhkar' });
    }
    if (r.kahf && isFri && now >= 6 * 60 && now < 18 * 60) out.push({ k: 'kahf', t: 'سورة الكهف — يوم الجمعة', go: '#/quran/18' });
    return out.filter(x => !this.fired(x.k));
  },

  async ask() {
    if (!('Notification' in window)) { toast('هذا المتصفح لا يدعم الإشعارات'); return false; }
    const p = await Notification.requestPermission();
    return p === 'granted';
  },

  notify(x) {
    if (this.fired(x.k)) return;
    this.mark(x.k);
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        const n = new Notification('نور — رفيق المسلم', { body: 'حان وقت ' + x.t, icon: './icons/icon-192.png' });
        n.onclick = () => { window.focus(); go(x.go); };
      } else {
        toast('حان وقت ' + x.t);
      }
    } catch (e) { toast('حان وقت ' + x.t); }
  },

  start() {
    if (this._t) return;
    const tick = () => { this.due().forEach(x => this.notify(x)); };
    this._t = setInterval(tick, 60000);
    setTimeout(tick, 4000);
  }
};

if (typeof Prayer !== 'undefined') Remind.start();
