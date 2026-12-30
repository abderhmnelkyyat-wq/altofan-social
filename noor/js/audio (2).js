/* ================= audio player + offline downloads ================= */
const DL = {
  cacheName: 'noor-audio-v1',
  metaKey: 'dl',
  list() { return store.get(this.metaKey, {}); },
  info(reciter, surah) { return this.list()[reciter + ':' + surah] || null; },
  isDone(reciter, surah) { const i = this.info(reciter, surah); return !!(i && i.done); },
  _set(reciter, surah, val) {
    const l = this.list();
    const k = reciter + ':' + surah;
    if (val) l[k] = val; else delete l[k];
    store.set(this.metaKey, l);
  },
  async cache() { return caches.open(this.cacheName); },
  async remove(reciter, surah) {
    const c = await this.cache();
    const info = this.info(reciter, surah);
    const n = info ? info.n : 0;
    for (let a = 1; a <= n; a++) await c.delete(this.url(reciter, surah, a));
    this._set(reciter, surah, null);
  },
  url(reciter, surah, ayah) {
    return CONFIG.audioBase + reciter + '/' + String(surah).padStart(3, '0') + String(ayah).padStart(3, '0') + '.mp3';
  },
  async download(reciter, surah, total, onProgress) {
    const c = await this.cache();
    let bytes = 0;
    for (let a = 1; a <= total; a++) {
      const u = this.url(reciter, surah, a);
      const hit = await c.match(u);
      if (hit) {
        const b = await hit.clone().blob();
        bytes += b.size;
      } else {
        const r = await fetch(u, { mode: 'cors' });
        if (!r.ok) throw new Error('فشل تحميل الآية ' + a);
        const clone = r.clone();
        await c.put(u, clone);
        const b = await r.blob();
        bytes += b.size;
      }
      if (onProgress) onProgress(a, total, bytes);
    }
    this._set(reciter, surah, { done: true, n: total, bytes, at: Date.now() });
    return bytes;
  },
  async totalBytes() {
    let s = 0;
    for (const k in this.list()) s += this.list()[k].bytes || 0;
    return s;
  },
  async estimate() {
    if (!navigator.storage || !navigator.storage.estimate) return null;
    try { return await navigator.storage.estimate(); } catch (e) { return null; }
  }
};

const Audio2 = {
  audio: new Audio(),
  quran: null,
  st: {
    reciter: store.get('reciter', CONFIG.reciters[0].id),
    surah: store.get('lastSurah', 1),
    ayah: store.get('lastAyah', 1),
    playing: false,
    repeat: store.get('repeat', 'off'),
    active: false
  },
  onAyah: null,

  async ensureQuran() {
    if (this.quran) return this.quran;
    this.quran = await loadJSON('./data/quran.json');
    return this.quran;
  },
  surahInfo(n) { return this.quran ? this.quran.surahs[n - 1] : null; },
  reciterName() { const r = CONFIG.reciters.find(x => x.id === this.st.reciter); return r ? r.name : ''; },

  init() {
    const a = this.audio;
    a.preload = 'auto';
    a.addEventListener('ended', () => this._ended());
    a.addEventListener('play', () => { this.st.playing = true; this.st.active = true; this.paint(); });
    a.addEventListener('pause', () => { this.st.playing = false; this.paint(); });
    a.addEventListener('timeupdate', () => this.paintTime());
    a.addEventListener('error', () => {
      if (!this.st.playing) return;
      toast('تعذّر تشغيل التلاوة — تأكد من الاتصال أو حمّل السورة');
      this.st.playing = false; this.paint();
    });
  },

  url(surah, ayah) { return DL.url(this.st.reciter, surah, ayah); },

  async play(surah, ayah, opts = {}) {
    await this.ensureQuran();
    const s = this.surahInfo(surah);
    if (!s) return;
    ayah = Math.max(1, Math.min(ayah || 1, s.ayahs.length));
    this.st.surah = surah; this.st.ayah = ayah; this.st.active = true;
    store.set('lastSurah', surah); store.set('lastAyah', ayah);
    this.audio.src = this.url(surah, ayah);
    try { await this.audio.play(); } catch (e) { this.st.playing = false; }
    if (this.onAyah) this.onAyah(surah, ayah);
    this.paint();
    if (opts.openPlayer) this.openFull();
  },

  async toggle() {
    if (!this.st.active) return this.resumeLast();
    if (this.audio.paused) {
      if (!this.audio.src) return this.play(this.st.surah, this.st.ayah);
      try { await this.audio.play(); } catch (e) { toast('تعذّر التشغيل'); }
    } else this.audio.pause();
  },

  async resumeLast() {
    await this.ensureQuran();
    return this.play(this.st.surah || 1, this.st.ayah || 1, { openPlayer: true });
  },

  async next() {
    await this.ensureQuran();
    const s = this.surahInfo(this.st.surah);
    if (!s) return;
    if (this.st.ayah < s.ayahs.length) this.play(this.st.surah, this.st.ayah + 1);
    else if (this.st.surah < 114) this.play(this.st.surah + 1, 1);
  },
  async prev() {
    await this.ensureQuran();
    if (this.st.ayah > 1) this.play(this.st.surah, this.st.ayah - 1);
    else if (this.st.surah > 1) {
      const p = this.surahInfo(this.st.surah - 1);
      this.play(this.st.surah - 1, p.ayahs.length);
    }
  },
  _ended() {
    if (this.st.repeat === 'ayah') { this.audio.currentTime = 0; this.audio.play(); return; }
    const s = this.surahInfo(this.st.surah);
    if (!s) return;
    if (this.st.ayah < s.ayahs.length) { this.play(this.st.surah, this.st.ayah + 1); return; }
    if (this.st.repeat === 'surah') { this.play(this.st.surah, 1); return; }
    if (this.st.surah < 114) { this.play(this.st.surah + 1, 1); return; }
    this.st.playing = false; this.paint();
  },
  seekFrac(f) {
    if (this.audio.duration) this.audio.currentTime = this.audio.duration * f;
  },
  setReciter(id) {
    this.st.reciter = id;
    store.set('reciter', id);
    if (this.st.active) {
      const t = this.audio.currentTime;
      this.audio.src = this.url(this.st.surah, this.st.ayah);
      this.audio.currentTime = t;
      if (this.st.playing) this.audio.play().catch(() => { });
    }
    this.paint();
  },
  setRepeat(v) { this.st.repeat = v; store.set('repeat', v); this.paint(); },

  /* ---------- ui ---------- */
  paint() {
    const bar = $('#playerbar');
    if (!this.st.active) { bar.hidden = true; return; }
    bar.hidden = false;
    const s = this.surahInfo(this.st.surah) || { name: 'القرآن' };
    bar.innerHTML = `
      <div class="pb-inner">
        <div class="pb-art"><div style="width:100%;height:100%;display:grid;place-items:center;font-family:var(--qfont);font-size:20px;color:var(--orange-soft)">${arN(this.st.surah)}</div></div>
        <div class="pb-main" id="pbOpen">
          <p class="t">${esc(s.name)}</p>
          <p class="s">${esc(this.reciterName())} • آية ${arN(this.st.ayah)}</p>
        </div>
        <button class="pb-btn" id="pbPrev">${I.prev}</button>
        <button class="pb-btn" id="pbToggle">${this.st.playing ? I.pause : I.play}</button>
        <button class="pb-btn" id="pbNext">${I.next}</button>
        <div class="pb-progress"><i id="pbBar"></i></div>
      </div>`;
    $('#pbPrev').onclick = e => { e.stopPropagation(); this.prev(); };
    $('#pbNext').onclick = e => { e.stopPropagation(); this.next(); };
    $('#pbToggle').onclick = e => { e.stopPropagation(); this.toggle(); };
    $('#pbOpen').onclick = () => this.openFull();
    this.paintTime();
    if (!$('#player').hidden) this.paintFull();
  },
  paintTime() {
    const b = $('#pbBar');
    if (b && this.audio.duration) b.style.width = (100 * this.audio.currentTime / this.audio.duration) + '%';
    const f = $('#fpSeek');
    if (f && !f.matches(':active')) {
      if (this.audio.duration) f.value = Math.round(1000 * this.audio.currentTime / this.audio.duration);
      const t1 = $('#fpT1'), t2 = $('#fpT2');
      if (t1) t1.textContent = fmtTime(this.audio.currentTime);
      if (t2) t2.textContent = fmtTime(this.audio.duration);
    }
  },

  openFull() {
    const p = $('#player');
    p.hidden = false;
    document.body.style.overflow = 'hidden';
    this.paintFull();
  },
  closeFull() {
    $('#player').hidden = true;
    document.body.style.overflow = '';
  },
  paintFull() {
    const p = $('#player');
    if (p.hidden) return;
    const s = this.surahInfo(this.st.surah) || { name: 'القرآن', ayahs: [] };
    const dl = DL.isDone(this.st.reciter, this.st.surah);
    p.innerHTML = `
      <div class="fp-top">
        <span>يعمل الآن</span>
        <button class="icon-btn" id="fpClose" style="width:40px;height:40px">${I.down}</button>
      </div>
      <div class="fp-art"><div class="big">${esc(s.name.replace('سُورَةُ ', ''))}</div></div>
      <p class="fp-title">${esc(s.name)}</p>
      <p class="fp-sub">${esc(this.reciterName())} • آية ${arN(this.st.ayah)} من ${arN(s.ayahs.length)}</p>
      <div class="fp-seek">
        <span id="fpT1">0:00</span>
        <input type="range" id="fpSeek" min="0" max="1000" value="0">
        <span id="fpT2">0:00</span>
      </div>
      <div class="fp-controls">
        <button class="side" id="fpRepeat" style="${this.st.repeat !== 'off' ? 'color:var(--orange)' : ''}">${I.repeat}</button>
        <button class="side" id="fpPrev">${I.prev}</button>
        <button class="fp-play" id="fpPlay">${this.st.playing ? I.pause : I.play}</button>
        <button class="side" id="fpNext">${I.next}</button>
        <button class="side" id="fpList">${I.list}</button>
      </div>
      <div class="fp-extra">
        <button class="pill-btn ghost" id="fpDl">${dl ? I.check + ' محمّلة' : I.download + ' تحميل السورة'}</button>
        <button class="pill-btn ghost" id="fpReciter">${esc(this.reciterName())}</button>
      </div>`;
    $('#fpClose').onclick = () => this.closeFull();
    $('#fpPlay').onclick = () => this.toggle();
    $('#fpPrev').onclick = () => this.prev();
    $('#fpNext').onclick = () => this.next();
    $('#fpRepeat').onclick = () => {
      const order = ['off', 'ayah', 'surah'];
      this.setRepeat(order[(order.indexOf(this.st.repeat) + 1) % 3]);
      toast(this.st.repeat === 'off' ? 'التكرار: مغلق' : this.st.repeat === 'ayah' ? 'تكرار الآية' : 'تكرار السورة');
    };
    $('#fpSeek').oninput = e => this.seekFrac(e.target.value / 1000);
    $('#fpList').onclick = () => { this.closeFull(); go('#/quran/' + this.st.surah); };
    $('#fpDl').onclick = () => {
      this.closeFull();
      go('#/quran/' + this.st.surah);
      setTimeout(() => { if (window.Quran) Quran.download(this.st.surah); }, 60);
    };
    $('#fpReciter').onclick = () => {
      sheet.open('<h3>اختر القارئ</h3>' + CONFIG.reciters.map(r =>
        `<div class="row" data-r="${r.id}" style="margin-bottom:8px">
           <div class="row-main"><p class="t">${esc(r.name)}</p>
           <p class="s">${DL.isDone(r.id, this.st.surah) ? 'السورة محمّلة' : 'اضغط للاختيار'}</p></div>
           ${r.id === this.st.reciter ? '<div class="circle-btn done">' + I.check + '</div>' : ''}
         </div>`).join(''));
      $$('#sheet-body .row').forEach(row => row.onclick = () => {
        this.setReciter(row.dataset.r); sheet.close(); this.paintFull();
      });
    };
    this.paintTime();
  }
};
