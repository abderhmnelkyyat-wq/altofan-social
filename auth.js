// ==========================================================
//  الطوفان سوشيال — تسجيل الدخول (حساب العميل + حساب الأدمن)
//  بيعتمد على altofanApi في supabase.js (الـWorker بتاع الطوفان).
//  الجلسة محفوظة على الجهاز، فالدخول بيفضل شغال مش كل مرة من الأول.
// ==========================================================

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  let currentUser = null;
  let mode = "signin"; // signin | signup

  function setMode(next) {
    mode = next;

    $("auth-title").textContent = mode === "signup" ? "إنشاء حساب" : "تسجيل الدخول";
    $("auth-sub").textContent =
      mode === "signup"
        ? "اسمك وبريدك وكلمة مرور، وخلاص."
        : "ادخل ببريدك وكلمة المرور.";
    $("auth-submit").textContent = mode === "signup" ? "أنشئ الحساب" : "دخول";
    $("auth-name-group").hidden = mode !== "signup";
    ["auth-phone-group", "auth-country-group", "auth-nationality-group"].forEach(function (id) {
      const group = $(id);
      if (group) group.hidden = mode !== "signup";
    });
    $("auth-switch").textContent =
      mode === "signup" ? "عندك حساب؟ سجّل الدخول" : "معندكش حساب؟ اعمل حساب";
    $("auth-password").autocomplete =
      mode === "signup" ? "new-password" : "current-password";
    $("auth-error").textContent = "";
    $("auth-error").style.color = "";
  }

  function openAuth(nextMode) {
    setMode(nextMode || "signin");
    $("auth-modal").hidden = false;
    setTimeout(() => $("auth-email").focus(), 60);
  }

  function closeAuth() {
    $("auth-modal").hidden = true;
    $("auth-form").reset();
    $("auth-error").textContent = "";
  }

  function adminLink() {
    let link = $("altofan-admin-link");
    if (link) return link;

    link = document.createElement("a");
    link.id = "altofan-admin-link";
    link.href = "admin.html";
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "لوحة التحكم";
    link.style.cssText = "display:block;margin:6px 0;font-weight:700;color:#7c5cff";

    const menu = $("altofan-user-menu");
    if (menu) menu.insertBefore(link, $("altofan-logout"));
    return link;
  }

  function renderUser(user) {
    const button = $("altofan-login-btn");
    const menu = $("altofan-user-menu");
    if (!button) return;

    currentUser = user || null;

    if (!user) {
      button.textContent = "دخول";
      button.dataset.state = "out";
      if (menu) menu.hidden = true;
      const link = $("altofan-admin-link");
      if (link) link.remove();
      return;
    }

    const isAdmin = user.role === "admin";
    const name = user.name || user.email;
    button.textContent = isAdmin ? "🛡️ الأدمن" : "👤 " + String(name).split(" ")[0];
    button.dataset.state = "in";

    const nameBox = $("altofan-user-name");
    if (nameBox) nameBox.textContent = isAdmin ? "حساب الأدمن" : name;

    if (isAdmin) adminLink();
  }

  async function refreshSession() {
    if (!altofanToken()) {
      renderUser(null);
      return;
    }
    const result = await altofanApi("/api/auth/me");
    if (result.ok && result.data.user) {
      renderUser(result.data.user);
      return;
    }
    if (result.status === 401) {
      altofanSetToken("");
      renderUser(null);
      if (window.altGateLock) window.altGateLock();
      return;
    }
    renderUser(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const email = $("auth-email").value.trim();
    const password = $("auth-password").value;
    const fullName = $("auth-name").value.trim();
    const phone = $("auth-phone") ? $("auth-phone").value.trim() : "";
    const country = $("auth-country") ? $("auth-country").value : "";
    const nationality = $("auth-nationality") ? $("auth-nationality").value : "";
    const errorBox = $("auth-error");
    const submit = $("auth-submit");

    errorBox.textContent = "";
    errorBox.style.color = "";

    if (!email || !email.includes("@")) {
      errorBox.textContent = "اكتب بريد إلكتروني صح.";
      return;
    }

    if (password.length < 6) {
      errorBox.textContent = "كلمة المرور لازم 6 حروف أو أرقام على الأقل.";
      return;
    }

    if (mode === "signup") {
      if (fullName.length < 3 || /^[0-9\s]+$/.test(fullName)) {
        errorBox.textContent = "اكتب الاسم الكامل (3 حروف على الأقل، من غير أرقام).";
        return;
      }
      const digits = phone.replace(/[^0-9]/g, "");
      if (digits.length < 8 || digits.length > 15) {
        errorBox.textContent = "اكتب رقم موبايل صح.";
        return;
      }
      if (!country) { errorBox.textContent = "اختار البلد."; return; }
      if (!nationality) { errorBox.textContent = "اختار الجنسية."; return; }
      if (password.length < 8 || !/[A-Za-z\u0621-\u064A]/.test(password) || !/[0-9]/.test(password)) {
        errorBox.textContent = "كلمة المرور 8 حروف على الأقل وفيها حرف ورقم.";
        return;
      }
    }

    submit.disabled = true;
    submit.textContent = "لحظة...";

    const path = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
    const body =
      mode === "signup"
        ? { name: fullName, email, password, phone, country, nationality }
        : { email, password };

    const result = await altofanApi(path, { method: "POST", body });

    submit.disabled = false;
    submit.textContent = mode === "signup" ? "أنشئ الحساب" : "دخول";

    if (!result.ok || !result.data.token) {
      const message =
        result.data.message ||
        (result.status === 0
          ? "مش قادر أوصل للسيرفر. اتأكد من النت وجرّب تاني."
          : "حصل خطأ. جرّب تاني.");
      errorBox.style.color = "#ff8b8b";
      errorBox.textContent = message;
      return;
    }

    altofanSetToken(result.data.token);
    renderUser(result.data.user);
    closeAuth();
  }

  async function signOut() {
    await altofanApi("/api/auth/logout", { method: "POST" });
    altofanSetToken("");
    renderUser(null);
    window.location.reload();
  }

  function init() {
    const button = $("altofan-login-btn");
    if (!button) return;

    if (!ALTOFAN_DB_READY) {
      button.hidden = true;
      return;
    }

    button.hidden = false;

    button.addEventListener("click", () => {
      if (button.dataset.state === "in") {
        const menu = $("altofan-user-menu");
        if (menu) menu.hidden = !menu.hidden;
      } else {
        openAuth("signin");
      }
    });

    $("auth-form").addEventListener("submit", handleSubmit);

    $("auth-switch").addEventListener("click", (event) => {
      event.preventDefault();
      setMode(mode === "signup" ? "signin" : "signup");
    });

    $("auth-modal").querySelector("[data-close]").addEventListener("click", closeAuth);

    $("auth-modal").addEventListener("click", (event) => {
      if (event.target.id === "auth-modal") closeAuth();
    });

    const logout = $("altofan-logout");
    if (logout) logout.addEventListener("click", signOut);

    // مفيش استرجاع باسورد أوتوماتيك؛ بنوجّه العميل للدعم على واتساب
    const forgot = $("auth-forgot");
    if (forgot) {
      forgot.href = "https://wa.me/201206623499?text=" + encodeURIComponent("نسيت كلمة المرور بتاعة حسابي على الطوفان سوشيال");
      forgot.textContent = "نسيت كلمة المرور؟ كلّمنا";
      forgot.target = "_blank";
      forgot.rel = "noopener";
    }

    refreshSession();
  }

  window.altofanOpenAuth = openAuth;
  window.altofanSignOut = signOut;

  document.addEventListener("DOMContentLoaded", init);
})();
