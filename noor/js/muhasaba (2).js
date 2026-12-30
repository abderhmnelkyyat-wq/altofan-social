/* ================= محاسبة النفس ================= */
const Muhasaba = {
  st: null,
  day(d = new Date()) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); },
  state() {
    if (!this.st) { this.st = store.get('muhasaba', { days: {} }); if (!this.st.days) this.st.days = {}; }
    return this.st;
  },
  save() { store.set('muhasaba', this.st); },
  entry(k = this.day()) { const s = this.state(); return s.days[k] || { did: '', missed: '', next: '', note: '' }; },

  render(view, params) {
    const s = this.state();
    const k = params && params[0] ? params[0] : this.day();
    const e = this.entry(k);
    const nights = Object.keys(s.days).filter(x => (s.days[x].did || s.days[x].missed || s.days[x].next || '').trim()).length;
    const week = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const kk = this.day(d);
      const en = s.days[kk];
      week.push({ d, kk, filled: !!(en && (en.did || en.missed || en.next || '').trim()), en });
    }
    const isToday = k === this.day();
    view.innerHTML = `
      <div class="card" style="text-align:center">
        <div class="lbl small muted">يُروى عن عمر بن الخطاب رضي الله عنه</div>
        <div style="font-size:22px;font-weight:800;margin:8px 0 4px;line-height:1.7">«حاسبوا أنفسكم قبل أن تُحاسَبوا»</div>
        <div class="small muted">${isToday ? 'وقفة اليوم' : k}</div>
      </div>
      <div class="card">
        <h3>قف مع نفسك اليوم</h3>
        <label class="small muted">ماذا فعلت اليوم؟</label>
        <textarea id="m1" rows="3" placeholder="بلا مجاملة… اكتب كما هو" style="width:100%;background:var(--card2);border:1px solid var(--line);border-radius:12px;color:var(--text);font-family:inherit;font-size:15px;padding:10px;margin:6px 0 12px">${esc(e.did || '')}</textarea>
        <label class="small muted">ماذا فاتك؟</label>
        <textarea id="m2" rows="3" placeholder="ما الذي كان يمكن أن يكون أفضل؟" style="width:100%;background:var(--card2);border:1px solid var(--line);border-radius:12px;color:var(--text);font-family:inherit;font-size:15px;padding:10px;margin:6px 0 12px">${esc(e.missed || '')}</textarea>
        <label class="small muted">ماذا ستفعل غدًا؟</label>
        <textarea id="m3" rows="3" placeholder="قرار واحد صغير تنفّذه" style="width:100%;background:var(--card2);border:1px solid var(--line);border-radius:12px;color:var(--text);font-family:inherit;font-size:15px;padding:10px;margin:6px 0 12px">${esc(e.next || '')}</textarea>
        <button class="pill-btn" id="mSave" style="margin:0 auto">احفظ وقفتي</button>
      </div>
      <div class="card">
        <h3>ملاحظة خاصة</h3>
        <p class="small muted" style="margin:0 0 8px;line-height:1.8">تبقى على جهازك، ويمكنك حذفها في أي وقت.</p>
        <textarea id="m4" rows="3" placeholder="ما لا تريد أن تقوله لأحد" style="width:100%;background:var(--card2);border:1px solid var(--line);border-radius:12px;color:var(--text);font-family:inherit;font-size:15px;padding:10px">${esc(e.note || '')}</textarea>
        <div style="display:flex;gap:8px;margin-top:10px">
          <button class="pill-btn ghost" id="mSaveNote" style="flex:1">احفظ الملاحظة</button>
          <button class="pill-btn ghost" id="mDelNote" style="flex:1;border-color:#7a2b2b;color:#e08a8a">احذفها</button>
        </div>
      </div>
      <div class="section-head"><h2>أسبوعك</h2><span class="count">${arN(nights)} وقفة</span></div>
      <div class="rows">${week.map(w => `
        <div class="row" data-go="${w.kk}">
          <div class="row-art" style="${w.filled ? 'background:var(--orange);color:#1A1206' : ''}">${w.filled ? I.check : I.moon}</div>
          <div class="row-main"><p class="t">${w.d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            <p class="s">${w.filled ? esc((w.en.next || w.en.did || '').slice(0, 60)) : 'لم تقف — لا شيء عليك'}</p></div>
          <span class="round-arrow">${I.chevron}</span></div>`).join('')}</div>
      <div class="card">
        <h3>الأثر ومصدره</h3>
        <p class="small muted" style="margin:0;line-height:1.95">«حاسبوا أنفسكم قبل أن تُحاسَبوا، وزنوا أنفسكم قبل أن تُوزَنوا» — يُروى عن <b>عمر بن الخطاب</b> رضي الله عنه.<br>
        أخرجه أحمد في «الزهد» (ص ٩٩)، وابن أبي الدنيا في «محاسبة النفس» (ص ٢٢)، وابن المبارك في «الزهد» (١/١٠٣)، وأبو نعيم في «حلية الأولياء» (١/٥٢)، والآجري في «أدب النفوس» (ص ٢٦٩)، وابن أبي شيبة في «المصنف».<br>
        <b>الحكم:</b> في إسناده انقطاع — ثابت بن الحجاج لم يُدرك عمر، ونصّ على الانقطاع ابن كثير في «مسند الفاروق» (٢/٦١٢). فالمعنى صحيح معمول به، واللفظ يُروى ولا يُجزم بنسبته.</p>
      </div>
      <p class="small muted" style="margin:14px 4px;line-height:1.9">كل ما تكتبه يبقى على جهازك: لا حساب، ولا مزامنة، ولا مشاركة. لا درجات ولا ترتيب — أنت وحدك من يقرأ.</p>
      <button class="pill-btn ghost" id="mWipe" style="margin:0 auto 20px;border-color:#7a2b2b;color:#e08a8a">امسح كل وقفاتي</button>`;

    const read = () => ({ did: $('#m1').value.trim(), missed: $('#m2').value.trim(), next: $('#m3').value.trim(), note: $('#m4').value.trim() });
    const put = (obj) => { const st = this.state(); st.days[k] = Object.assign(this.entry(k), obj); this.save(); };
    $('#mSave').onclick = () => { put(read()); toast('حُفظت وقفتك'); this.render(view, [k]); };
    $('#mSaveNote').onclick = () => { put({ note: $('#m4').value.trim() }); toast('حُفظت الملاحظة'); };
    $('#mDelNote').onclick = () => { put({ note: '' }); toast('حُذفت الملاحظة'); this.render(view, [k]); };
    $('#mWipe').onclick = () => { this.st = { days: {} }; this.save(); toast('مُسحت كل الوقفات'); go('#/muhasaba'); };
    $$('#view [data-go]').forEach(r => r.onclick = () => go('#/muhasaba/' + r.dataset.go));
  }
};

route('muhasaba', { title: 'محاسبة <span class="accent">النفس</span>', sub: 'وقفة المساء', render: (v, p) => Muhasaba.render(v, p) });
