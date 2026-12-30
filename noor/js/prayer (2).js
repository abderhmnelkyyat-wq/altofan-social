/* ================= مواقيت الصلاة والقبلة ================= */
const METHODS = [
  { id: 'Egyptian', name: 'الهيئة المصرية العامة للمساحة' },
  { id: 'MuslimWorldLeague', name: 'رابطة العالم الإسلامي' },
  { id: 'UmmAlQura', name: 'أم القرى — مكة المكرمة' },
  { id: 'Karachi', name: 'جامعة العلوم الإسلامية — كراتشي' },
  { id: 'Dubai', name: 'دبي' },
  { id: 'Kuwait', name: 'الكويت' },
  { id: 'Qatar', name: 'قطر' },
  { id: 'Singapore', name: 'سنغافورة' },
  { id: 'Turkey', name: 'تركيا' },
  { id: 'NorthAmerica', name: 'ISNA — أمريكا الشمالية' }
];
const PRAYERS = [
  { k: 'fajr', n: 'الفجر' }, { k: 'sunrise', n: 'الشروق' }, { k: 'dhuhr', n: 'الظهر' },
  { k: 'asr', n: 'العصر' }, { k: 'maghrib', n: 'المغرب' }, { k: 'isha', n: 'العشاء' }
];

const Prayer = {
  cities: null,
  timer: null,

  loc() {
    return store.get('loc', { mode: 'gps', lat: null, lon: null, label: '' });
  },
  setLoc(o) { store.set('loc', o); this.stopTick(); },
  method() { return store.get('method', 'Egyptian'); },
  madhab() { return store.get('madhab', 'shafi'); },

  params() {
    const M = adhan.CalculationMethod;
    const m = this.method();
    const p = (M[m] ? M[m]() : M.Egyptian());
    p.madhab = adhan.Madhab[this.madhab() === 'hanafi' ? 'Hanafi' : 'Shafi'];
    return p;
  },

  times(date = new Date()) {
    const l = this.loc();
    if (l.lat == null) return null;
    const c = new adhan.Coordinates(l.lat, l.lon);
    const pt = new adhan.PrayerTimes(c, date, this.params());
    return {
      fajr: pt.fajr, sunrise: pt.sunrise, dhuhr: pt.dhuhr, asr: pt.asr,
      maghrib: pt.maghrib, isha: pt.isha, coords: c, pt
    };
  },

  qiblaDeg() {
    const l = this.loc();
    if (l.lat == null) return null;
    return adhan.Qibla(new adhan.Coordinates(l.lat, l.lon));
  },

  hijri(date = new Date()) {
    try {
      return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
        day: 'numeric', month: 'long', year: 'numeric'
      }).format(date);
    } catch (e) { return ''; }
  },

  async ensureCities() {
    if (this.cities) return this.cities;
    try { this.cities = await loadJSON('./data/cities.json'); } catch (e) { this.cities = []; }
    return this.cities;
  },

  async locate() {
    return new Promise((resolve) => {
      if (!navigator.geolocation) return resolve(null);
      navigator.geolocation.getCurrentPosition(
        pos => resolve({ lat: +pos.coords.latitude.toFixed(4), lon: +pos.coords.longitude.toFixed(4) }),
        () => resolve(null),
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 600000 }
      );
    });
  },

  next() {
    const t = this.times();
    if (!t) return null;
    const now = new Date();
    for (const p of PRAYERS) {
      if (t[p.k] > now) return { ...p, at: t[p.k] };
    }
    const tomorrow = new Date(now.getTime() + 86400000);
    const t2 = this.times(tomorrow);
    return { ...PRAYERS[0], at: t2.fajr, tomorrow: true };
  },

  async render(view) {
    const l = this.loc();
    if (l.lat == null) {
      view.innerHTML = `<div class="card" style="text-align:center">
          <h3>حدّد موقعك</h3>
          <p class="small muted" style="line-height:1.9">تُحسب المواقيت على جهازك من إحداثيات موقعك، ولا تُرسل أي بيانات إلى أي سيرفر.</p>
          <button class="pill-btn" id="useGps" style="margin:10px auto">${I.qibla} استخدم موقعي (GPS)</button>
          <button class="pill-btn ghost" id="pickCity" style="margin:6px auto">اختر مدينة</button>
        </div>
        <div id="cityBox"></div>`;
      $('#useGps').onclick = async () => {
        toast('جارٍ تحديد موقعك…');
        const p = await this.locate();
        if (!p) return toast('تعذّر تحديد الموقع — اختر مدينة');
        this.setLoc({ mode: 'gps', lat: p.lat, lon: p.lon, label: 'موقعي الحالي' });
        this.render(view);
      };
      $('#pickCity').onclick = () => this.cityPicker(view);
      return;
    }
    const t = this.times();
    const nx = this.next();
    const now = new Date();
    view.innerHTML = `
      <div class="prayer-next">
        <div class="lbl">الصلاة القادمة</div>
        <div class="nm">${nx ? nx.n : '—'}</div>
        <div class="cd" id="cd">—</div>
        <div class="lbl" style="margin-top:6px">${nx ? this.hm(nx.at) : ''}${nx && nx.tomorrow ? ' (غدًا)' : ''}</div>
      </div>
      <div class="card">
        <div class="kv"><span>${I.clock} الموقع</span><b>${esc(l.label || 'موقع محدد')}</b></div>
        <div class="kv"><span>التاريخ الهجري</span><b>${esc(this.hijri())}</b></div>
        <div class="kv"><span>الميلادي</span><b>${now.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</b></div>
        <div class="kv"><span>طريقة الحساب</span><b>${esc((METHODS.find(m => m.id === this.method()) || {}).name || '')}</b></div>
        <div class="kv"><span>مذهب العصر</span><b>${this.madhab() === 'hanafi' ? 'الحنفي (الظل مِثلاه)' : 'الشافعي والجمهور (الظل مِثله)'}</b></div>
      </div>
      <div class="section-head"><h2>مواقيت اليوم</h2></div>
      <div class="rows times">
        ${PRAYERS.map(p => `<div class="row ${nx && nx.k === p.k ? 'playing' : ''}">
            <div class="row-art"><span class="art-n" style="font-size:15px">${p.k === 'sunrise' ? '☀' : '🕌'}</span></div>
            <div class="row-main"><p class="t">${p.n}</p>
              <p class="s">${this.hm(t[p.k])}</p></div>
            ${p.k !== 'sunrise' ? `<div class="row-actions"><button class="circle-btn" data-bell="${p.k}">${store.get('adhan:' + p.k, false) ? '🔔' : '🔕'}</button></div>` : ''}
          </div>`).join('')}
      </div>
      <div class="fp-extra" style="margin-top:16px">
        <button class="pill-btn ghost" id="pGps">تحديث الموقع</button>
        <button class="pill-btn ghost" id="pCity">تغيير المدينة</button>
        <button class="pill-btn ghost" id="pMethod">طريقة الحساب</button>
        <button class="pill-btn ghost" id="pMadhab">مذهب العصر</button>
        <button class="pill-btn" id="pQibla">${I.qibla} القبلة</button>
      </div>
      <p class="small muted" style="margin:16px 4px;line-height:1.9">المواقيت محسوبة فلكيًا على جهازك بمكتبة adhan. يعمل الأذان والتنبيه والتطبيق مفتوح أو في الخلفية، ولا يعمل إذا أُغلق التطبيق تمامًا.</p>`;
    $('#pGps').onclick = async () => {
      toast('جارٍ تحديد موقعك…');
      const p = await this.locate();
      if (!p) return toast('تعذّر تحديد الموقع');
      this.setLoc({ mode: 'gps', lat: p.lat, lon: p.lon, label: 'موقعي الحالي' });
      this.render(view);
    };
    $('#pCity').onclick = () => this.cityPicker(view);
    $('#pQibla').onclick = () => go('#/qibla');
    $('#pMethod').onclick = () => {
      sheet.open('<h3>طريقة حساب المواقيت</h3>' + METHODS.map(m =>
        `<div class="row" data-m="${m.id}" style="margin-bottom:8px">
           <div class="row-main"><p class="t" style="font-size:15px">${esc(m.name)}</p></div>
           ${m.id === this.method() ? `<div class="circle-btn done">${I.check}</div>` : ''}</div>`).join(''));
      $$('#sheet-body .row').forEach(r => r.onclick = () => {
        store.set('method', r.dataset.m); sheet.close(); this.render(view);
      });
    };
    $('#pMadhab').onclick = () => {
      store.set('madhab', this.madhab() === 'hanafi' ? 'shafi' : 'hanafi');
      this.render(view);
      toast('مذهب العصر: ' + (this.madhab() === 'hanafi' ? 'الحنفي' : 'الشافعي'));
    };
    $$('#view [data-bell]').forEach(b => b.onclick = async () => {
      const k = b.dataset.bell;
      const on = !store.get('adhan:' + k, false);
      if (on && 'Notification' in window && Notification.permission === 'default') {
        try { await Notification.requestPermission(); } catch (e) { }
      }
      store.set('adhan:' + k, on);
      b.textContent = on ? '🔔' : '🔕';
      toast(on ? 'تم تشغيل تنبيه ' + (PRAYERS.find(p => p.k === k) || {}).n : 'تم إيقاف التنبيه');
    });
    this.startTick();
  },

  hm(d) { return d ? d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: true }) : '—'; },

  startTick() {
    this.stopTick();
    const upd = () => {
      const el2 = document.getElementById('cd');
      if (!el2) return this.stopTick();
      const nx = this.next();
      if (!nx) return;
      let diff = Math.max(0, nx.at - new Date());
      const h = Math.floor(diff / 3600000), m = Math.floor(diff % 3600000 / 60000), s = Math.floor(diff % 60000 / 1000);
      el2.textContent = (h ? h + ':' : '') + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
      /* adhan alert */
      const l = this.loc();
      if (l.lat != null) {
        const now = new Date();
        for (const p of PRAYERS) {
          if (p.k === 'sunrise') continue;
          const t = this.times()[p.k];
          if (!t) continue;
          const key = 'fired:' + now.toDateString() + ':' + p.k;
          if (store.get(key, false)) continue;
          if (now >= t && now - t < 60000) {
            store.set(key, true);
            if (store.get('adhan:' + p.k, false)) this.alert(p.n);
          }
        }
      }
    };
    upd();
    this.timer = setInterval(upd, 1000);
  },
  stopTick() { if (this.timer) { clearInterval(this.timer); this.timer = null; } },

  alert(name) {
    toast('حان وقت ' + name, 6000);
    if ('Notification' in window && Notification.permission === 'granted') {
      try { new Notification('نور — رفيق المسلم', { body: 'حان وقت صلاة ' + name, icon: CONFIG.icon }); } catch (e) { }
    }
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.6, 1.2].forEach((t, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = [880, 660, 990][i];
        g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + t + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.5);
        o.connect(g); g.connect(ctx.destination);
        o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.55);
      });
    } catch (e) { }
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  },

  async cityPicker(view) {
    const cities = await this.ensureCities();
    sheet.open(`<h3>اختر مدينة</h3>
      <input type="text" id="cityQ" placeholder="اكتب اسم المدينة…">
      <div id="cityList" style="margin-top:12px"></div>`);
    const draw = (q) => {
      const list = cities.filter(c => !q || normalizeAr(c.name).includes(normalizeAr(q))).slice(0, 40);
      $('#cityList').innerHTML = list.map((c, i) => `
        <div class="row" data-i="${cities.indexOf(c)}" style="margin-bottom:8px">
          <div class="row-main"><p class="t" style="font-size:15px">${esc(c.name)}</p>
          <p class="s">${esc(c.country || '')}</p></div></div>`).join('') || '<div class="empty">لا توجد نتائج</div>';
      $$('#cityList .row').forEach(r => r.onclick = () => {
        const c = cities[+r.dataset.i];
        this.setLoc({ mode: 'city', lat: c.lat, lon: c.lon, label: c.name });
        sheet.close(); this.render(view);
      });
    };
    $('#cityQ').oninput = e => draw(e.target.value);
    draw('');
  },

  async renderQibla(view) {
    const l = this.loc();
    if (l.lat == null) { view.innerHTML = '<div class="empty">حدّد موقعك أولًا من صفحة المواقيت.</div>'; return; }
    const deg = this.qiblaDeg();
    view.innerHTML = `
      <div class="card" style="text-align:center">
        <h3>اتجاه القبلة</h3>
        <div class="compass"><div class="needle" id="needle" style="opacity:.25">
          <svg viewBox="0 0 100 100"><path d="M50 8 L58 50 L50 92 L42 50 Z" fill="var(--orange)"/>
          <circle cx="50" cy="50" r="4" fill="var(--card)"/></svg></div>
          <div class="deg" id="degTxt">${Math.round(deg)}° من الشمال</div>
        </div>
        <p class="small muted" style="line-height:1.9">${esc(l.label || 'موقعك')} • الانحراف ${Math.round(deg)} درجة عن الشمال الحقيقي.</p>
        <p class="small muted" id="liveNote" style="line-height:1.9">جارٍ فحص بوصلة الجهاز…</p>
      </div>`;
    const needle = $('#needle');
    const note = $('#liveNote');
    let got = false;
    const handler = (e) => {
      let h = null, acc = null;
      if (e.webkitCompassHeading != null) { h = e.webkitCompassHeading; acc = e.webkitCompassAccuracy; }
      else if (e.absolute === true && e.alpha != null) { h = (360 - e.alpha) % 360; }
      if (h == null) return;
      if (acc != null && acc < 0) {
        note.textContent = 'قراءة البوصلة غير موثوقة — حرّك الجهاز على شكل ٨ لمعايرتها ثم أعد المحاولة.';
        return;
      }
      got = true;
      needle.style.opacity = '1';
      needle.style.transform = 'rotate(' + (deg - h) + 'deg)';
      note.textContent = (acc != null && acc > 25)
        ? 'البوصلة تعمل لكن دقتها ضعيفة — حرّك الجهاز على شكل ٨ لمعايرتها.'
        : 'البوصلة تعمل — وجّه الجهاز وسيضبط السهم.';
    };
    window.addEventListener('deviceorientationabsolute', handler, true);
    window.addEventListener('deviceorientation', handler, true);
    this._qhandler = handler;
    clearTimeout(this._qtimer);
    this._qtimer = setTimeout(() => {
      if (!got) note.textContent = 'هذا الجهاز لا يوفّر قراءة بوصلة موثوقة — استخدم الشمال الحقيقي كمرجع: القبلة على ' + Math.round(deg) + '° من الشمال.';
    }, 2500);
  }
};

route('prayer', { title: 'مواقيت <span class="accent">الصلاة</span>', sub: 'أذان • قبلة • تقويم هجري', render: v => Prayer.render(v) });
route('qibla', { title: 'اتجاه <span class="accent">القبلة</span>', sub: 'بوصلة القبلة', render: v => Prayer.renderQibla(v) });
