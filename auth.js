// ==========================================================
//  الطوفان سوشيال — تسجيل الدخول
//  كل حاجة هنا متوقفة على ALTOFAN_DB_READY (في supabase.js).
//  لو قاعدة البيانات مش متوصّلة، الزر مش بيظهر ومفيش أي طلب شبكة.
// ==========================================================

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  let client = null;
  let currentProfile = null;
  let mode = "signin"; // signin | signup

  const ERRORS = {
    "Invalid login credentials": "البريد أو كلمة المرور غلط.",
    "Email not confirmed": "لازم تأكد بريدك الأول من الرسالة اللي جاتلك على الإيميل.",
    "User already registered": "البريد ده معمول بيه حساب قبل كده. جرّب تسجيل الدخول.",
    "Password should be at least 6 characters":
      "كلمة المرور لازم 6 حروف أو أرقام على الأقل.",
    "Unable to validate email address: invalid format":
      "البريد الإلكتروني شكله مش مظبوط.",
    "Email rate limit exceeded": "حاولت كتير في وقت قصير. استنى شوية وجرّب تاني."
  };

  function arabicError(error) {
    if (!error) return "حصل خطأ. جرّب تاني.";
    const message = error.message || String(error);
    return ERRORS[message] || message;
  }

  function setMode(next) {
    mode = next;

    $("auth-title").textContent = mode === "signup" ? "إنشاء حساب" : "تسجيل الدخول";
    $("auth-sub").textContent =
      mode === "signup"
        ? "اسمك وبريدك وكلمة مرور، وخلاص."
        : "ادخل ببريدك وكلمة المرور.";
    $("auth-submit").textContent = mode === "signup" ? "أنشئ الحساب" : "دخول";
    $("auth-name-group").hidden = mode !== "signup";
    $("auth-switch").textContent =
      mode === "signup" ? "عندك حساب؟ سجّل الدخول" : "معندكش حساب؟ اعمل حساب";
    $("auth-password").autocomplete =
      mode === "signup" ? "new-password" : "current-password";
    $("auth-error").textContent = "";
  }

  function openAuth(nextMode) {
    if (!ALTOFAN_DB_READY) return;
    setMode(nextMode || "signin");
    $("auth-modal").hidden = false;
    setTimeout(() => $("auth-email").focus(), 60);
  }

  function closeAuth() {
    $("auth-modal").hidden = true;
    $("auth-form").reset();
    $("auth-error").textContent = "";
  }

  async function loadProfile() {
    const { data, error } = await client
      .from("profiles")
      .select("id, full_name, role")
      .maybeSingle();

    if (error) {
      console.warn("ALTOFAN profile:", error.message);
      return null;
    }
    return data;
  }

  function renderUser(session) {
    const button = $("altofan-login-btn");
    const menu = $("altofan-user-menu");
    if (!button) return;

    if (!session || !session.user) {
      currentProfile = null;
      button.textContent = "دخول";
      button.dataset.state = "out";
      if (menu) menu.hidden = true;
      return;
    }

    const name = (currentProfile && currentProfile.full_name) || session.user.email;
    button.textContent = "👤 " + String(name).split(" ")[0];
    button.dataset.state = "in";

    const nameBox = $("altofan-user-name");
    if (nameBox) nameBox.textContent = name;

    const adminLink = $("altofan-admin-link");
    if (adminLink) {
      const isAdmin =
        currentProfile && ["owner", "admin"].includes(currentProfile.role);
      adminLink.hidden = !isAdmin;
    }
  }

  async function applySession(session) {
    if (session && session.user) {
      currentProfile = await loadProfile();
    } else {
      currentProfile = null;
    }
    renderUser(session);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const email = $("auth-email").value.trim();
    const password = $("auth-password").value;
    const fullName = $("auth-name").value.trim();
    const errorBox = $("auth-error");
    const submit = $("auth-submit");

    errorBox.textContent = "";

    if (!email || !email.includes("@")) {
      errorBox.textContent = "اكتب بريد إلكتروني صح.";
      return;
    }

    if (password.length < 6) {
      errorBox.textContent = "كلمة المرور لازم 6 حروف أو أرقام على الأقل.";
      return;
    }

    if (mode === "signup" && fullName.length < 2) {
      errorBox.textContent = "اكتب اسمك.";
      return;
    }

    submit.disabled = true;
    submit.textContent = "لحظة...";

    try {
      if (mode === "signup") {
        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } }
        });

        if (error) throw error;

        if (data.user) {
          await client.from("profiles").upsert(
            { id: data.user.id, full_name: fullName },
            { onConflict: "id" }
          );
        }

        if (!data.session) {
          errorBox.style.color = "#9ad6a0";
          errorBox.textContent =
            "بعتنالك رسالة تأكيد على بريدك. افتحها وبعدين سجّل الدخول.";
          return;
        }
      } else {
        const { error } = await client.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;
      }

      closeAuth();
      const { data } = await client.auth.getSession();
      await applySession(data.session);
    } catch (error) {
      console.error("ALTOFAN auth:", error);
      errorBox.style.color = "#ff8b8b";
      errorBox.textContent = arabicError(error);
    } finally {
      submit.disabled = false;
      submit.textContent = mode === "signup" ? "أنشئ الحساب" : "دخول";
    }
  }

  async function signOut() {
    if (!client) return;
    await client.auth.signOut();
    currentProfile = null;
    renderUser(null);
    window.location.reload();
  }

  async function init() {
    const button = $("altofan-login-btn");
    if (!button) return;

    if (!ALTOFAN_DB_READY) {
      button.hidden = true;
      return;
    }

    button.hidden = false;

    try {
      client = await getSupabaseClient();
    } catch (error) {
      console.warn("ALTOFAN:", error.message);
      button.hidden = true;
      return;
    }

    const { data } = await client.auth.getSession();
    await applySession(data.session);

    client.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        currentProfile = null;
        renderUser(null);
      } else if (session) {
        applySession(session);
      }
    });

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
  }

  window.altofanOpenAuth = openAuth;
  window.altofanSignOut = signOut;

  document.addEventListener("DOMContentLoaded", init);
})();
