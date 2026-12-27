// ==========================================================
//  الطوفان سوشيال — لوحة التحكم
//  الصلاحيات متأمّنة في قاعدة البيانات (RLS)، مش في الجافاسكريبت.
//  يعني حتى لو حد فتح الصفحة، ميقدرش يكتب حاجة إلا لو دوره أدمن.
// ==========================================================

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  let client = null;
  let me = null;

  const STATUSES = {
    new: "جديد",
    in_progress: "تحت التنفيذ",
    paid: "مدفوع",
    delivered: "اتسلّم",
    canceled: "ملغي"
  };

  const money = (n) =>
    Number(n || 0).toLocaleString("ar-EG", { maximumFractionDigits: 2 });

  const date = (value) => {
    if (!value) return "—";
    const d = new Date(value);
    return d.toLocaleDateString("ar-EG", { day: "2-digit", month: "2-digit", year: "numeric" });
  };

  const esc = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));

  function show(id, visible) {
    const el = $(id);
    if (el) el.hidden = !visible;
  }

  function message(text, kind) {
    const box = $("admin-msg");
    if (!box) return;
    box.textContent = text || "";
    box.className = "msg" + (kind ? " " + kind : "");
    if (text) setTimeout(() => { box.textContent = ""; }, 4000);
  }

  // ---------------- الدخول ----------------

  async function login(event) {
    event.preventDefault();

    const email = $("email").value.trim();
    const password = $("password").value;
    const submit = $("login-submit");
    const box = $("login-msg");

    box.className = "msg error";
    box.textContent = "";

    if (!email || !password) {
      box.textContent = "اكتب البريد وكلمة المرور.";
      return;
    }

    submit.disabled = true;
    submit.textContent = "لحظة...";

    try {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await boot();
    } catch (error) {
      console.error("ALTOFAN admin login:", error);
      box.textContent =
        (error.message === "Invalid login credentials")
          ? "البريد أو كلمة المرور غلط."
          : (error.message || "حصل خطأ في الدخول.");
      await client.auth.signOut();
    } finally {
      submit.disabled = false;
      submit.textContent = "دخول";
    }
  }

  async function logout() {
    if (client) await client.auth.signOut();
    location.reload();
  }

  // ---------------- التحميل ----------------

  async function loadOrders() {
    const body = $("orders-body");
    const { data, error } = await client
      .from("orders")
      .select("id, product_name, price, customer_name, customer_phone, note, status, created_at")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      body.innerHTML = '<tr><td colspan="7" class="empty">' + esc(error.message) + "</td></tr>";
      return;
    }

    if (!data.length) {
      body.innerHTML = '<tr><td colspan="7" class="empty">مفيش طلبات لسه.</td></tr>';
    } else {
      body.innerHTML = data.map((row) => {
        const options = Object.entries(STATUSES)
          .map(([value, label]) =>
            '<option value="' + value + '"' + (row.status === value ? " selected" : "") + ">" + label + "</option>"
          )
          .join("");

        return "<tr>" +
          "<td>" + date(row.created_at) + "</td>" +
          "<td>" + esc(row.product_name) + "</td>" +
          "<td>" + money(row.price) + " ج</td>" +
          "<td>" + esc(row.customer_name) + "</td>" +
          "<td dir=\"ltr\" style=\"text-align:right\">" + esc(row.customer_phone || "—") + "</td>" +
          "<td>" + esc(row.note || "—") + "</td>" +
          '<td><select data-order="' + row.id + '">' + options + "</select></td>" +
          "</tr>";
      }).join("");
    }

    $("stat-orders").textContent = data.length;
    $("stat-new").textContent = data.filter((r) => r.status === "new").length;
    $("stat-paid").textContent = data.filter((r) => r.status === "paid" || r.status === "delivered").length;

    body.querySelectorAll("select[data-order]").forEach((select) => {
      select.addEventListener("change", async () => {
        const id = select.dataset.order;
        const status = select.value;
        select.disabled = true;

        const { error } = await client.from("orders").update({ status }).eq("id", id);

        select.disabled = false;

        if (error) {
          message("الحالة ماتحفظتش: " + error.message, "error");
          return;
        }

        message("الحالة اتحدثت.", "ok");
        loadOrders();
      });
    });
  }

  async function loadProducts() {
    const body = $("products-body");
    const { data, error } = await client
      .from("products")
      .select("id, name, description, price, active, sort_order")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      body.innerHTML = '<tr><td colspan="5" class="empty">' + esc(error.message) + "</td></tr>";
      return;
    }

    $("stat-products").textContent = data.filter((p) => p.active).length;

    if (!data.length) {
      body.innerHTML = '<tr><td colspan="5" class="empty">مفيش باقات لسه. ضيف واحدة من الفورم فوق.</td></tr>';
      return;
    }

    body.innerHTML = data.map((p) =>
      "<tr>" +
        '<td><input value="' + esc(p.name) + '" data-field="name" data-product="' + p.id + '"></td>' +
        '<td><input value="' + esc(p.description || "") + '" data-field="description" data-product="' + p.id + '"></td>' +
        '<td><input type="number" min="0" step="1" value="' + Number(p.price) + '" data-field="price" data-product="' + p.id + '"></td>' +
        '<td><input type="checkbox" style="width:auto"' + (p.active ? " checked" : "") + ' data-field="active" data-product="' + p.id + '"></td>' +
        '<td><div class="row-actions">' +
          '<button class="btn-ghost" type="button" data-save="' + p.id + '">حفظ</button>' +
          '<button class="btn-ghost" type="button" data-delete="' + p.id + '">حذف</button>' +
        "</div></td>" +
      "</tr>"
    ).join("");

    body.querySelectorAll("[data-save]").forEach((button) => {
      button.addEventListener("click", async () => {
        const id = button.dataset.save;
        const row = body.querySelector('[data-product="' + id + '"][data-field="name"]').closest("tr");
        const payload = {
          name: row.querySelector('[data-field="name"]').value.trim(),
          description: row.querySelector('[data-field="description"]').value.trim(),
          price: Number(row.querySelector('[data-field="price"]').value) || 0,
          active: row.querySelector('[data-field="active"]').checked
        };

        if (!payload.name) {
          message("اسم الباقة مينفعش يبقى فاضي.", "error");
          return;
        }

        button.disabled = true;
        const { error } = await client.from("products").update(payload).eq("id", id);
        button.disabled = false;

        message(error ? "ماتحفظتش: " + error.message : "الباقة اتحدثت.", error ? "error" : "ok");
        if (!error) loadProducts();
      });
    });

    body.querySelectorAll("[data-delete]").forEach((button) => {
      button.addEventListener("click", async () => {
        if (!confirm("متأكد إنك عايز تحذف الباقة دي؟")) return;
        const { error } = await client.from("products").delete().eq("id", button.dataset.delete);
        message(error ? "ماتحذفتش: " + error.message : "الباقة اتحذفت.", error ? "error" : "ok");
        if (!error) loadProducts();
      });
    });
  }

  async function addProduct(event) {
    event.preventDefault();

    const payload = {
      name: $("p-name").value.trim(),
      description: $("p-desc").value.trim(),
      price: Number($("p-price").value) || 0,
      active: true,
      sort_order: 100
    };

    if (!payload.name) {
      message("اكتب اسم الباقة.", "error");
      return;
    }

    const { error } = await client.from("products").insert(payload);

    if (error) {
      message("ماتضافتش: " + error.message, "error");
      return;
    }

    $("product-form").reset();
    message("الباقة اتضافت.", "ok");
    loadProducts();
  }

  async function loadCustomers() {
    const body = $("customers-body");
    const { data, error } = await client
      .from("profiles")
      .select("full_name, role, created_at")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      body.innerHTML = '<tr><td colspan="3" class="empty">' + esc(error.message) + "</td></tr>";
      return;
    }

    body.innerHTML = data.length
      ? data.map((row) =>
          "<tr>" +
            "<td>" + esc(row.full_name || "—") + "</td>" +
            "<td>" + esc(row.role || "customer") + "</td>" +
            "<td>" + date(row.created_at) + "</td>" +
          "</tr>"
        ).join("")
      : '<tr><td colspan="3" class="empty">مفيش عملاء مسجلين لسه.</td></tr>';
  }

  function bindTabs() {
    document.querySelectorAll(".tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        ["orders", "products", "customers"].forEach((name) => {
          show("tab-" + name, name === tab.dataset.tab);
        });
      });
    });
  }

  async function boot() {
    const { data } = await client.auth.getUser();

    if (!data || !data.user) {
      show("admin-login", true);
      show("admin-dashboard", false);
      return;
    }

    const { data: profile, error } = await client
      .from("profiles")
      .select("full_name, role")
      .eq("id", data.user.id)
      .maybeSingle();

    if (error || !profile || !["owner", "admin"].includes(profile.role)) {
      $("login-msg").className = "msg error";
      $("login-msg").textContent = "الحساب ده مش أدمن. لو انت المالك، حوّل دور حسابك لـ owner من Supabase.";
      await client.auth.signOut();
      show("admin-login", true);
      show("admin-dashboard", false);
      return;
    }

    me = profile;
    $("admin-name").textContent = me.full_name || data.user.email;
    show("admin-login", false);
    show("admin-dashboard", true);

    loadOrders();
    loadProducts();
    loadCustomers();
  }

  async function init() {
    if (!ALTOFAN_DB_READY) {
      show("admin-off", true);
      show("admin-login", false);
      return;
    }

    try {
      client = await getSupabaseClient();
    } catch (error) {
      show("admin-off", true);
      return;
    }

    $("login-form").addEventListener("submit", login);
    $("logout").addEventListener("click", logout);
    $("product-form").addEventListener("submit", addProduct);
    bindTabs();

    client.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        show("admin-login", true);
        show("admin-dashboard", false);
      }
    });

    await boot();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
