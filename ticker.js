// ==========================================================
//  شريط الأخبار المتحرك (marquee) فوق الصفحة
//  النصوص بتتقرأ من ملف ticker.json — تعدّل النص هناك ومش محتاج كود.
// ==========================================================
(function () {
  "use strict";

  function build(config) {
    if (!config || config.enabled === false) return;
    var items = (config.items || []).filter(function (text) { return String(text).trim(); });
    if (!items.length) return;

    var seconds = Number(config.seconds) > 0 ? Number(config.seconds) : 28;

    var style = document.createElement("style");
    style.textContent =
      "#alt-ticker{position:relative;overflow:hidden;background:linear-gradient(90deg,#7c5cff,#2f8cff);color:#fff;" +
      "font-family:system-ui,-apple-system,'Segoe UI',Tahoma,Arial,sans-serif;font-size:14px;font-weight:700;direction:rtl}" +
      "#alt-ticker .tk-track{display:flex;width:max-content;animation:alt-ticker-move " + seconds + "s linear infinite}" +
      "#alt-ticker .tk-run{display:flex;gap:38px;padding:9px 19px;white-space:nowrap}" +
      "#alt-ticker .tk-run span{display:inline-block}" +
      "@keyframes alt-ticker-move{from{transform:translateX(0)}to{transform:translateX(50%)}}" +
      "@media (prefers-reduced-motion: reduce){#alt-ticker .tk-track{animation:none}}";
    document.head.appendChild(style);

    var one = items.map(function (text) { return "<span>" + String(text).replace(/</g, "&lt;") + "</span>"; }).join("");
    var bar = document.createElement("div");
    bar.id = "alt-ticker";
    bar.setAttribute("aria-label", "آخر الأخبار والعروض");
    bar.innerHTML = '<div class="tk-track"><div class="tk-run">' + one + '</div><div class="tk-run" aria-hidden="true">' + one + "</div></div>";

    if (document.body.firstChild) document.body.insertBefore(bar, document.body.firstChild);
    else document.body.appendChild(bar);
  }

  var API = "https://altofan.abderhmnelkyyat.workers.dev";

  function mount(config) {
    if (document.body) build(config);
    else document.addEventListener("DOMContentLoaded", function () { build(config); });
  }

  // النص اللي الأدمن بيكتبه في لوحة الإدارة، ولو مش موجود نرجع لملف ticker.json
  fetch(API + "/api/settings", { cache: "no-store" })
    .then(function (response) { return response.ok ? response.json() : null; })
    .then(function (data) {
      if (data && data.ticker && data.ticker.items && data.ticker.items.length) { mount(data.ticker); return; }
      throw new Error("no settings");
    })
    .catch(function () {
      fetch("ticker.json?t=" + Date.now(), { cache: "no-store" })
        .then(function (response) { return response.ok ? response.json() : null; })
        .then(mount)
        .catch(function () { /* مفيش شريط لو مفيش نص */ });
    });
})();
