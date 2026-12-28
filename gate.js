// ==========================================================
//  الطوفان سوشيال — قفل الموقع لحد ما العميل يسجّل الدخول
//  بيتحمّل في الهيدر قبل أي محتوى، فمفيش أي حاجة بتظهر لغير المسجل.
//  ملاحظة: ده قفل في المتصفح (إخفاء المحتوى) — اللي بيفتح «كود الصفحة»
//  بيشوف الـHTML، لكن اللي بيشوفه على الشاشة هو شاشة الدخول بس.
// ==========================================================

(function () {
  "use strict";

  var API = "https://altofan.abderhmnelkyyat.workers.dev";
  var KEY = "altofan_token";

  function token() {
    try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; }
  }

  var style = document.createElement("style");
  style.textContent = [
    "html.alt-locked body>*:not(#alt-gate){display:none!important}",
    "html.alt-locked{background:#07060f}",
    "#alt-gate{display:none}",
    "html.alt-locked #alt-gate{display:flex!important;position:fixed;inset:0;z-index:99999;",
    "align-items:center;justify-content:center;padding:20px;overflow:auto;",
    "background:radial-gradient(circle at 30% 20%,#1b1240,#07060f 60%);",
    "font-family:system-ui,-apple-system,'Segoe UI',Tahoma,Arial,sans-serif;color:#fff;direction:rtl}",
    "#alt-gate .gate-box{width:100%;max-width:420px;background:rgba(255,255,255,.05);",
    "border:1px solid rgba(255,255,255,.12);border-radius:20px;padding:26px;backdrop-filter:blur(8px)}",
    "#alt-gate img{width:64px;height:64px;border-radius:50%;display:block;margin:0 auto 12px}",
    "#alt-gate h1{font-size:20px;margin:0 0 4px;text-align:center}",
    "#alt-gate .sub{font-size:13px;opacity:.75;text-align:center;margin:0 0 18px}",
    "#alt-gate label{display:block;font-size:13px;font-weight:700;margin:0 0 6px}",
    "#alt-gate input{width:100%;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.18);",
    "background:rgba(255,255,255,.06);color:#fff;font:inherit;margin-bottom:12px}",
    "#alt-gate button{width:100%;padding:13px;border:0;border-radius:12px;font:inherit;font-weight:800;cursor:pointer;",
    "background:linear-gradient(90deg,#7c5cff,#2f8cff);color:#fff}",
    "#alt-gate .switch{background:none;color:#a9b4ff;font-weight:700;margin-top:12px;padding:6px}",
    "#alt-gate .err{color:#ff9b9b;font-size:13px;min-height:18px;margin:6px 0 0;text-align:center}",
    "#alt-gate .foot{font-size:12px;opacity:.6;text-align:center;margin:14px 0 0}"
  ].join("");
  document.head.appendChild(style);

  function lock() {
    if (document.documentElement.classList.contains("alt-locked")) return;
    document.documentElement.classList.add("alt-locked");
    build();
  }

  var built = false;
  function build() {
    if (built || !document.body) return;
    built = true;

    var wrap = document.createElement("div");
    wrap.id = "alt-gate";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.innerHTML =
      '<div class="gate-box">' +
      '<img src="logo-round-512.png" alt="الطوفان سوشيال">' +
      '<h1 id="gate-title">تسجيل الدخول</h1>' +
      '<p class="sub" id="gate-sub">الموقع متاح لأعضائه فقط. سجّل دخولك وشوف كل حاجة.</p>' +
      '<form id="gate-form" novalidate>' +
      '<div id="gate-name-wrap" hidden><label for="gate-name">الاسم الكامل</label>' +
      '<input id="gate-name" type="text" autocomplete="name" placeholder="اسمك بالكامل"></div>' +
      '<div id="gate-extra" hidden>' +
      '<label for="gate-phone">رقم التليفون</label>' +
      '<input id="gate-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx">' +
      '<label for="gate-country">البلد</label>' +
      '<select id="gate-country"><option value="">اختار البلد</option><option value="مصر">مصر</option><option value="السعودية">السعودية</option><option value="الإمارات">الإمارات</option><option value="الكويت">الكويت</option><option value="قطر">قطر</option><option value="البحرين">البحرين</option><option value="عمان">عمان</option><option value="الأردن">الأردن</option><option value="لبنان">لبنان</option><option value="سوريا">سوريا</option><option value="العراق">العراق</option><option value="فلسطين">فلسطين</option><option value="اليمن">اليمن</option><option value="السودان">السودان</option><option value="ليبيا">ليبيا</option><option value="تونس">تونس</option><option value="الجزائر">الجزائر</option><option value="المغرب">المغرب</option><option value="موريتانيا">موريتانيا</option><option value="الصومال">الصومال</option><option value="جيبوتي">جيبوتي</option><option value="دولة أخرى">دولة أخرى</option></select>' +
      '<label for="gate-nationality">الجنسية</label>' +
      '<select id="gate-nationality"><option value="">اختار الجنسية</option><option value="مصري">مصري</option><option value="سعودي">سعودي</option><option value="إماراتي">إماراتي</option><option value="كويتي">كويتي</option><option value="قطري">قطري</option><option value="بحريني">بحريني</option><option value="عماني">عماني</option><option value="أردني">أردني</option><option value="لبناني">لبناني</option><option value="سوري">سوري</option><option value="عراقي">عراقي</option><option value="فلسطيني">فلسطيني</option><option value="يمني">يمني</option><option value="سوداني">سوداني</option><option value="ليبي">ليبي</option><option value="تونسي">تونسي</option><option value="جزائري">جزائري</option><option value="مغربي">مغربي</option><option value="موريتاني">موريتاني</option><option value="صومالي">صومالي</option><option value="جيبوتي">جيبوتي</option><option value="جنسية أخرى">جنسية أخرى</option></select>' +
      '</div>' +
      '<label for="gate-email">البريد الإلكتروني</label>' +
      '<input id="gate-email" type="email" autocomplete="email" placeholder="name@example.com" required>' +
      '<label for="gate-pass">كلمة المرور</label>' +
      '<input id="gate-pass" type="password" autocomplete="current-password" placeholder="••••••••" required>' +
      '<p class="err" id="gate-err"></p>' +
      '<button type="submit" id="gate-submit">دخول</button>' +
      '<button type="button" class="switch" id="gate-switch">معندكش حساب؟ اعمل حساب</button>' +
      '</form>' +
      '<p class="foot">الطوفان سوشيال · DESIGN • CREATE • INSPIRE</p>' +
      '</div>';

    document.body.appendChild(wrap);

    var mode = "signin";
    var form = wrap.querySelector("#gate-form");
    var err = wrap.querySelector("#gate-err");
    var submit = wrap.querySelector("#gate-submit");

    wrap.querySelector("#gate-switch").addEventListener("click", function () {
      mode = mode === "signin" ? "signup" : "signin";
      wrap.querySelector("#gate-title").textContent = mode === "signup" ? "إنشاء حساب" : "تسجيل الدخول";
      wrap.querySelector("#gate-sub").textContent = mode === "signup"
        ? "اسمك وبريدك وكلمة مرور، وتدخل على طول."
        : "الموقع متاح لأعضائه فقط. سجّل دخولك وشوف كل حاجة.";
      wrap.querySelector("#gate-name-wrap").hidden = mode !== "signup";
      wrap.querySelector("#gate-extra").hidden = mode !== "signup";
      submit.textContent = mode === "signup" ? "أنشئ الحساب" : "دخول";
      wrap.querySelector("#gate-switch").textContent = mode === "signup"
        ? "عندك حساب؟ سجّل الدخول"
        : "معندكش حساب؟ اعمل حساب";
      err.textContent = "";
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      err.textContent = "";

      var email = wrap.querySelector("#gate-email").value.trim();
      var pass = wrap.querySelector("#gate-pass").value;
      var name = wrap.querySelector("#gate-name").value.trim();
      var phone = wrap.querySelector("#gate-phone").value.trim();
      var country = wrap.querySelector("#gate-country").value;
      var nationality = wrap.querySelector("#gate-nationality").value;

      if (!email || email.indexOf("@") < 0) { err.textContent = "اكتب بريد إلكتروني صح."; return; }
      if (pass.length < 6) { err.textContent = "كلمة المرور لازم 6 حروف أو أرقام على الأقل."; return; }
      if (mode === "signup") {
        if (name.length < 3 || /^[0-9\s]+$/.test(name)) { err.textContent = "اكتب الاسم الكامل (3 حروف على الأقل، من غير أرقام)."; return; }
        var digits = phone.replace(/[^0-9]/g, "");
        if (digits.length < 8 || digits.length > 15) { err.textContent = "اكتب رقم موبايل صح."; return; }
        if (!country) { err.textContent = "اختار البلد."; return; }
        if (!nationality) { err.textContent = "اختار الجنسية."; return; }
        if (pass.length < 8 || !/[A-Za-z\u0621-\u064A]/.test(pass) || !/[0-9]/.test(pass)) {
          err.textContent = "كلمة المرور 8 حروف على الأقل وفيها حرف ورقم."; return;
        }
      }

      submit.disabled = true;
      submit.textContent = "لحظة...";

      fetch(API + (mode === "signup" ? "/api/auth/signup" : "/api/auth/login"), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(mode === "signup"
          ? { name: name, email: email, password: pass, phone: phone, country: country, nationality: nationality }
          : { email: email, password: pass })
      }).then(function (response) {
        return response.json().then(function (data) { return { ok: response.ok, status: response.status, data: data }; });
      }).then(function (result) {
        if (result.ok && result.data.token) {
          try { localStorage.setItem(KEY, result.data.token); } catch (e) {}
          window.location.reload();
          return;
        }
        err.textContent = result.data.message || (result.status === 429
          ? "حاولت كتير. استنى شوية وجرّب تاني."
          : "البريد أو كلمة المرور غلط.");
        submit.disabled = false;
        submit.textContent = mode === "signup" ? "أنشئ الحساب" : "دخول";
      }).catch(function () {
        err.textContent = "مش قادر أوصل للسيرفر. اتأكد من النت وجرّب تاني.";
        submit.disabled = false;
        submit.textContent = mode === "signup" ? "أنشئ الحساب" : "دخول";
      });
    });
  }

  window.altGateLock = function () {
    lock();
  };

  if (!token()) {
    lock();
    document.addEventListener("DOMContentLoaded", build);
  }
})();
