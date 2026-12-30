/* ================= تطبيقاتنا ================= */
const Apps = {
  async render(view) {
    const apps = CONFIG.apps || [];
    view.innerHTML = `
      <div class="feature"><div class="f-ico">${I.apps}</div>
        <div><h3>تطبيقاتنا</h3><p>تطبيقات من تطوير الطوفان سوشيال — كلها مجانية</p></div></div>
      <div class="rows">
        ${apps.map((a, i) => `
          <div class="row app-item" data-a="${i}">
            <div class="ico"><img src="${esc(a.icon)}" alt="${esc(a.name)}" onerror="this.style.display='none'"></div>
            <div class="row-main"><p class="t">${esc(a.name)}</p><p class="s">${esc(a.desc)}</p></div>
            <div class="row-actions"><button class="circle-btn play">${I.chevron}</button></div>
          </div>`).join('') || '<div class="empty">لا توجد تطبيقات بعد.</div>'}
      </div>
      <p class="small muted" style="margin:16px 4px;line-height:1.9">المزيد من التطبيقات قريبًا — هذا القسم يُبنى تلقائيًا من قائمة واحدة.</p>`;
    $$('#view [data-a]').forEach(r => r.onclick = () => {
      const a = apps[+r.dataset.a];
      if (!a) return;
      window.open(a.url, '_blank', 'noopener');
    });
  }
};
route('apps', { title: 'تطبيقاتنا', sub: 'من الطوفان سوشيال', render: v => Apps.render(v) });
