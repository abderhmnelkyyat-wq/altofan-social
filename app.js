// ==========================================================
//  الطوفان سوشيال — تفاعل الصفحة
//  الأسعار كلها في مكان واحد (ALTOFAN_SERVICES) وبس.
//  المتجر والحاسبة وقسم الخدمات بيقروا من نفس القائمة،
//  فمستحيل يحصل تعارض بين رقم ورقم.
// ==========================================================

const ALTOFAN_PHONE = "201206623499";

// أرقام إنجليزية عشان الأسعار تبقى واضحة
const ALTOFAN_NUM = (n) =>
  Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });

// ----------------------------------------------------------
//  قائمة الخدمات والأسعار (المصدر الوحيد)
//  price = رقم البداية اللي الحاسبة بتحسب بيه
//  priceText = النص اللي بيتعرض للعميل بالحرف
// ----------------------------------------------------------
const ALTOFAN_SERVICES = [
  {
    id: "logo",
    icon: "💎",
    name: "لوجو",
    price: 250,
    priceText: "من 250 لـ 300 جنيه",
    desc: "لوجو يعبّر عن نشاطك، بملفات جاهزة للطباعة والسوشيال."
  },
  {
    id: "poster",
    icon: "🎨",
    name: "بوستر",
    price: 150,
    priceText: "150 جنيه",
    desc: "بوست أو بوستر جاهز للنشر بمقاسات السوشيال ميديا."
  },
  {
    id: "paid-ad",
    icon: "📢",
    name: "إعلان ممول",
    price: 1000,
    priceText: "1000 جنيه لمدة 3 أيام",
    desc: "إدارة إعلان ممول لمدة 3 أيام على صفحتك."
  },
  {
    id: "social-week",
    icon: "📱",
    name: "إدارة سوشيال ميديا — أسبوع",
    price: 1500,
    priceText: "تبدأ من 1500 جنيه في الأسبوع",
    desc: "تصميم ونشر ومتابعة محتوى صفحتك لمدة أسبوع."
  },
  {
    id: "social-month",
    icon: "📅",
    name: "إدارة سوشيال ميديا — شهر",
    price: 4500,
    priceText: "4500 جنيه في الشهر",
    desc: "إدارة كاملة للصفحة على مدار الشهر."
  },
  {
    id: "brand",
    icon: "🪪",
    name: "هوية بصرية كاملة",
    price: 990,
    priceText: "من 990 لـ 3500 جنيه",
    desc: "لوجو وألوان وكروت ومطبوعات وشكل موحد للصفحة."
  },
  {
    id: "ai-video",
    icon: "🎬",
    name: "فيديو ذكاء اصطناعي",
    price: 90,
    priceText: "من 90 جنيه للفيديو",
    desc: "فيديو قصير جاهز للنشر على صفحتك."
  },
  {
    id: "ai-video-3",
    icon: "🎞️",
    name: "عرض 3 فيديوهات ذكاء اصطناعي",
    price: 230,
    priceText: "3 فيديوهات بـ 230 جنيه",
    desc: "3 فيديوهات في عرض واحد."
  },
  {
    id: "website",
    icon: "🌐",
    name: "موقع إلكتروني",
    price: 4500,
    priceText: "4500 جنيه + الاستضافة",
    desc: "موقع كامل باسمك، بيفتح على الموبايل والكمبيوتر."
  },
  {
    id: "ecommerce",
    icon: "🛒",
    name: "متجر إلكتروني",
    price: 6500,
    priceText: "6500 جنيه + الاستضافة",
    desc: "متجر بمنتجات وسلة وطلب أونلاين."
  },
  {
    id: "telegram-bot",
    icon: "🤖",
    name: "بوت تليجرام",
    price: 1500,
    priceText: "1500 جنيه + الاستضافة",
    desc: "بوت بيرد على عملائك ويستقبل الطلبات."
  },
  {
    id: "app",
    icon: "📲",
    name: "تطبيق موبايل",
    price: 3900,
    priceText: "من 3900 جنيه",
    desc: "تطبيق أندرويد لنشاطك باسمك."
  },
  {
    id: "hosting",
    icon: "🔒",
    name: "استضافة + دومين",
    price: 1800,
    priceText: "تبدأ من 1800 جنيه",
    desc: "دومين باسمك واستضافة."
  }
];

const findService = (id) => ALTOFAN_SERVICES.find((s) => s.id === id);

// ----------------------------------------------------------
//  أسئلة فورم الطلب — كل نوع خدمة بيسأل اللي يخصه
//  required: true يعني السؤال إجباري
// ----------------------------------------------------------
const ALTOFAN_QUESTIONS = {
  logo: [
    { id: "business", label: "اسم النشاط", type: "text", placeholder: "مثال: صيدلية النور", required: true },
    { id: "kind", label: "نوع النشاط", type: "text", placeholder: "صيدلية، محل ملابس، مطعم..." },
    { id: "style", label: "ستايل بتحبه", type: "text", placeholder: "بسيط، حديث، كلاسيك، ألوان معينة" },
    { id: "old", label: "عندك لوجو قديم؟", type: "select", options: ["لأ", "أيوه وعايز أطوّره", "أيوه وعايز واحد جديد"] }
  ],
  poster: [
    { id: "kind", label: "نوع النشاط", type: "text", placeholder: "محل، عيادة، مطعم...", required: true },
    { id: "occasion", label: "المناسبة أو العرض", type: "text", placeholder: "افتتاح، خصم 20%، عرض رمضان..." },
    { id: "size", label: "المقاس", type: "select", options: ["مربع 1:1", "ستوري 9:16", "بوستر للطباعة", "مش متأكد"] }
  ],
  "paid-ad": [
    { id: "kind", label: "نوع النشاط", type: "text", placeholder: "محل، عيادة، مطعم...", required: true },
    { id: "offer", label: "العرض", type: "text", placeholder: "بتعلن عن إيه بالظبط؟" },
    { id: "budget", label: "الميزانية اليومية", type: "text", placeholder: "مثال: 200 جنيه" },
    { id: "duration", label: "المدة", type: "select", options: ["3 أيام", "أسبوع", "أكتر من أسبوع"] }
  ],
  "social-week": [
    { id: "page", label: "اسم الصفحة", type: "text", placeholder: "اسم صفحتك على فيسبوك أو انستجرام", required: true },
    { id: "kind", label: "نوع النشاط", type: "text", placeholder: "محل، عيادة، مطعم..." },
    { id: "posts", label: "عدد البوستات في الأسبوع", type: "select", options: ["3", "5", "7", "أكتر"] }
  ],
  "social-month": [
    { id: "page", label: "اسم الصفحة", type: "text", placeholder: "اسم صفحتك على فيسبوك أو انستجرام", required: true },
    { id: "kind", label: "نوع النشاط", type: "text", placeholder: "محل، عيادة، مطعم..." },
    { id: "posts", label: "عدد البوستات في الشهر", type: "select", options: ["8", "12", "20", "أكتر"] }
  ],
  brand: [
    { id: "business", label: "اسم النشاط", type: "text", placeholder: "مثال: صيدلية النور", required: true },
    { id: "kind", label: "نوع النشاط", type: "text", placeholder: "صيدلية، محل ملابس، مطعم..." },
    { id: "old", label: "عندك هوية قديمة؟", type: "select", options: ["لأ", "أيوه وعايز أطوّرها", "أيوه وعايز هوية جديدة"] }
  ],
  "ai-video": [
    { id: "kind", label: "نوع النشاط", type: "text", placeholder: "محل، عيادة، مطعم...", required: true },
    { id: "duration", label: "مدة الفيديو", type: "select", options: ["15 ثانية", "30 ثانية", "دقيقة"] },
    { id: "photos", label: "عندك صور؟", type: "select", options: ["أيوه", "لأ"] }
  ],
  "ai-video-3": [
    { id: "kind", label: "نوع النشاط", type: "text", placeholder: "محل، عيادة، مطعم...", required: true },
    { id: "duration", label: "مدة الفيديو", type: "select", options: ["15 ثانية", "30 ثانية", "دقيقة"] },
    { id: "photos", label: "عندك صور؟", type: "select", options: ["أيوه", "لأ"] }
  ],
  website: [
    { id: "kind", label: "نوع النشاط", type: "text", placeholder: "محل، عيادة، مطعم...", required: true },
    { id: "pages", label: "عدد الصفحات", type: "select", options: ["صفحة واحدة", "3 صفحات", "5 صفحات", "أكتر"] },
    { id: "domain", label: "عندك دومين؟", type: "select", options: ["أيوه", "لأ", "محتاج مساعدة فيه"] }
  ],
  ecommerce: [
    { id: "products", label: "عدد المنتجات", type: "select", options: ["أقل من 10", "من 10 لـ 50", "أكتر من 50"], required: true },
    { id: "payment", label: "طريقة الدفع", type: "select", options: ["كاش عند الاستلام", "فودافون كاش", "فيزا", "أكتر من طريقة"] },
    { id: "shipping", label: "محتاج شحن؟", type: "select", options: ["أيوه", "لأ"] }
  ],
  "telegram-bot": [
    { id: "purpose", label: "وظيفة البوت", type: "textarea", placeholder: "البوت المفروض يعمل إيه؟", required: true },
    { id: "kind", label: "نوع النشاط", type: "text", placeholder: "محل، عيادة، خدمة..." }
  ],
  app: [
    { id: "idea", label: "فكرة التطبيق", type: "textarea", placeholder: "التطبيق بيعمل إيه؟", required: true },
    { id: "platform", label: "أندرويد ولا آيفون؟", type: "select", options: ["أندرويد", "آيفون", "الاتنين"] }
  ],
  hosting: [
    { id: "domain", label: "اسم الدومين المطلوب", type: "text", placeholder: "مثال: myshop.com", required: true },
    { id: "kind", label: "نوع النشاط", type: "text", placeholder: "محل، عيادة، مطعم..." }
  ]
};

// نص السعر لأي خدمة — بنستخدمه في كل مكان عشان مفيش رقم بيتكتب مرتين
const priceOf = (id) => {
  const service = findService(id);
  return service ? service.priceText : "";
};

// ----------------------------------------------------------
//  قسم «إيه اللي بنعمله» — نفس الخدمات، من نفس القائمة
//  also = خدمة تانية بتتعرض في نفس الكارت (عرض الفيديوهات)
// ----------------------------------------------------------
const ALTOFAN_PROJECTS = [
  { id: "website" },
  { id: "ecommerce" },
  { id: "telegram-bot" },
  { id: "app" },
  { id: "ai-video", also: "ai-video-3" },
  { id: "hosting" }
];

function renderProjects() {
  const grid = document.getElementById("project-grid");
  if (!grid) return;

  grid.innerHTML = ALTOFAN_PROJECTS.map((item) => {
    const service = findService(item.id);
    if (!service) return "";

    const priceLine = item.also
      ? service.priceText + " — " + priceOf(item.also)
      : service.priceText;

    return '<article class="project-card">' +
        '<div class="icon">' + service.icon + "</div>" +
        "<h3>" + service.name + "</h3>" +
        "<p>" + service.desc + "</p>" +
        '<div class="project-price">' + priceLine + "</div>" +
        '<button type="button" class="btn btn-primary" data-project="' +
          service.id + '">اطلب</button>' +
      "</article>";
  }).join("");

  grid.querySelectorAll("[data-project]").forEach((button) => {
    button.addEventListener("click", () => {
      const service = findService(button.dataset.project);
      if (service) openOrder(service.id, service.name, service.priceText);
    });
  });
}

// ---------------- رسم المتجر ----------------

function renderStore() {
  const grid = document.getElementById("altofan-store-grid");
  if (!grid) return;

  grid.innerHTML = ALTOFAN_SERVICES.map((service) =>
    '<article class="store-card">' +
      '<div class="store-icon">' + service.icon + "</div>" +
      "<h3>" + service.name + "</h3>" +
      "<p>" + service.desc + "</p>" +
      '<div class="store-price">' + service.priceText + "</div>" +
      '<button type="button" class="store-btn" data-service="' + service.id + '">اطلب الخدمة</button>' +
    "</article>"
  ).join("");

  grid.querySelectorAll(".store-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const service = findService(button.dataset.service);
      if (service) openOrder(service.id, service.name, service.priceText);
    });
  });
}

// ---------------- رسم الحاسبة ----------------

function renderCalculator() {
  const select = document.getElementById("service");
  if (!select) return;

  select.innerHTML = ALTOFAN_SERVICES.map((service) =>
    '<option value="' + service.id + '">' +
      service.name + " — " + service.priceText +
    "</option>"
  ).join("");

  select.addEventListener("change", calculatePrice);
  calculatePrice();
}

// ---------------- أسعار قسم الخدمات ----------------

function renderServiceCards() {
  document.querySelectorAll("[data-price-of]").forEach((element) => {
    const ids = element.dataset.priceOf.split(",").map((s) => s.trim());
    const prices = ids.map(findService).filter(Boolean).map((s) => s.price);

    if (!prices.length) return;

    element.textContent = "تبدأ من " + ALTOFAN_NUM(Math.min(...prices)) + " جنيه";
  });
}

// ---------------- نافذة الطلب ----------------

const orderState = { id: "", label: "", priceText: "" };

// رسم الأسئلة اللي تخص نوع الخدمة
function renderOrderFields(serviceId) {
  const box = document.getElementById("order-fields");
  if (!box) return;

  const questions = ALTOFAN_QUESTIONS[serviceId] || [];

  box.innerHTML = questions.map((q) => {
    const fieldId = "q-" + q.id;
    const star = q.required ? " *" : "";
    let field = "";

    if (q.type === "select") {
      field =
        '<select id="' + fieldId + '" data-q="' + q.id + '" data-label="' + q.label + '">' +
          '<option value="">اختار</option>' +
          q.options.map((o) => '<option value="' + o + '">' + o + "</option>").join("") +
        "</select>";
    } else if (q.type === "textarea") {
      field =
        '<textarea id="' + fieldId + '" rows="2" data-q="' + q.id +
        '" data-label="' + q.label + '" placeholder="' + (q.placeholder || "") + '"></textarea>';
    } else {
      field =
        '<input id="' + fieldId + '" type="text" data-q="' + q.id +
        '" data-label="' + q.label + '" placeholder="' + (q.placeholder || "") + '">';
    }

    const wide = q.type === "textarea" ? " span-2" : "";

    return '<div class="form-group' + wide + '"><label for="' + fieldId + '">' +
      q.label + star + "</label>" + field + "</div>";
  }).join("");
}

function openOrder(serviceId, label, priceText) {
  orderState.id = serviceId || "";
  orderState.label = label || "خدمة";
  orderState.priceText = priceText || "";

  renderOrderFields(orderState.id);

  const summary = document.getElementById("order-summary");
  if (summary) {
    summary.innerHTML =
      "هتطلب: <b>" + orderState.label + "</b>" +
      (orderState.priceText ? " — <b>" + orderState.priceText + "</b>" : "");
  }

  const err = document.getElementById("order-error");
  if (err) err.textContent = "";

  const modal = document.getElementById("order-modal");
  if (!modal) return;
  modal.hidden = false;

  const nameField = document.getElementById("order-name");
  if (nameField) setTimeout(() => nameField.focus(), 60);
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.hidden = true;
}

// جمع إجابات الأسئلة بالترتيب
function collectAnswers() {
  const answers = [];

  document.querySelectorAll("#order-fields [data-q]").forEach((field) => {
    const value = field.value.trim();
    if (value) answers.push({ label: field.dataset.label, value });
  });

  return answers;
}

function buildOrderMessage(data) {
  const lines = [
    "مرحبًا الطوفان سوشيال 👋",
    "عايز أطلب: " + data.label + (data.priceText ? " — " + data.priceText : ""),
    "الاسم: " + data.name
  ];

  if (data.phone) lines.push("الموبايل: " + data.phone);

  data.answers.forEach((answer) => lines.push(answer.label + ": " + answer.value));

  if (data.note) lines.push("ملاحظات: " + data.note);

  return lines.join("\n");
}

function submitOrder(event) {
  event.preventDefault();

  const name = document.getElementById("order-name").value.trim();
  const phone = document.getElementById("order-phone").value.trim();
  const note = document.getElementById("order-note").value.trim();
  const err = document.getElementById("order-error");

  if (name.length < 2) {
    err.textContent = "اكتب اسمك الأول عشان نعرف نكلمك.";
    document.getElementById("order-name").focus();
    return;
  }

  if (phone && !/^[0-9+\s-]{8,15}$/.test(phone)) {
    err.textContent = "رقم الموبايل شكله مش مظبوط. اكتبه بالشكل ده: 01xxxxxxxxx";
    document.getElementById("order-phone").focus();
    return;
  }

  // الأسئلة الإجبارية
  const questions = ALTOFAN_QUESTIONS[orderState.id] || [];
  const missing = questions.find((q) => {
    if (!q.required) return false;
    const field = document.getElementById("q-" + q.id);
    return field && !field.value.trim();
  });

  if (missing) {
    err.textContent = "اكتب " + missing.label + " الأول.";
    const field = document.getElementById("q-" + missing.id);
    if (field) field.focus();
    return;
  }

  err.textContent = "";

  window.open(
    "https://wa.me/" + ALTOFAN_PHONE + "?text=" + encodeURIComponent(
      buildOrderMessage({
        label: orderState.label,
        priceText: orderState.priceText,
        name,
        phone,
        answers: collectAnswers(),
        note
      })
    ),
    "_blank",
    "noopener"
  );

  closeModal("order-modal");
  document.getElementById("order-form").reset();
  document.getElementById("order-fields").innerHTML = "";
}

// ---------------- الحاسبة ----------------

function calculatePrice() {
  const select = document.getElementById("service");
  const quantityField = document.getElementById("quantity");
  const result = document.getElementById("priceResult");

  const service = findService(select.value);
  if (!service) return;

  let quantity = Math.floor(Number(quantityField.value));
  if (!Number.isFinite(quantity) || quantity < 1) quantity = 1;
  if (quantity > 100) quantity = 100;
  quantityField.value = quantity;

  const total = service.price * quantity;

  result.innerHTML =
    "السعر التقديري: " + ALTOFAN_NUM(total) + " جنيه" +
    "<small>" +
      ALTOFAN_NUM(quantity) + " × " + service.name +
      " (" + service.priceText + ")" +
      " — الأرقام دي بتاعة الحد الأدنى، والسعر النهائي بنتفق عليه قبل ما نبدأ." +
    "</small>";

  const wrap = document.getElementById("calculator-order-wrap");
  if (wrap) {
    wrap.hidden = false;
    wrap.dataset.serviceId = service.id;
    wrap.dataset.label = service.name + " × " + quantity;
    wrap.dataset.priceText = ALTOFAN_NUM(total) + " جنيه (تقديري)";
  }
}

// ---------------- مساعد الخدمة ----------------

const ASSISTANT_ANSWERS = {
  logo: {
    serviceId: "logo",
    html:
      "أول حاجة محتاجها فعلاً هي <strong>اللوجو</strong> — ده اللي بيمشي معاك في كل حاجة بعد كده.<br><br>" +
      "اللوجو " + priceOf("logo") + ". ولو لسه بتفتح صفحتك، <strong>البوستر</strong> بـ " +
      priceOf("poster") + " يبقى بداية أرخص عشان يبقى عندك حاجة تنزلها.<br><br>" +
      "ابعتلي اسم النشاط ونوعه (محل؟ عيادة؟ أونلاين؟) وأنا أقولك السعر النهائي."
  },
  social: {
    serviceId: "social-month",
    html:
      "لو عندك صفحة شغالة، المشكلة مش اللوجو — المشكلة إن المحتوى مش منتظم.<br><br>" +
      "<strong>إدارة السوشيال</strong> " + priceOf("social-week") +
      "، و" + priceOf("social-month") + ".<br><br>" +
      "ابعتلي اسم الصفحة، وأنا أشوف الشغل اللي نازل وأقولك تبدأ بأنهي باقة."
  },
  brand: {
    serviceId: "brand",
    html:
      "لو لسه بتبدأ من الصفر، محتاج <strong>هوية كاملة</strong> مش تصميمات متفرقة: " +
      "لوجو، ألوان، كروت، وشكل ثابت للصفحة.<br><br>" +
      "الهوية الكاملة " + priceOf("brand") + "، والسعر بيتحدد على قد اللي محتاجه فعلاً.<br><br>" +
      "ده الخيار اللي بيريّح أكتر على المدى الطويل."
  },
  ads: {
    serviceId: "paid-ad",
    html:
      "الإعلان الممول " + priceOf("paid-ad") + ".<br><br>" +
      "بس خُد بالك: الإعلان بيجيب نتيجة لما يكون في حاجة ترجع لها — صفحة مرتبة أو لوجو واضح. " +
      "لو الصفحة فاضية، الفلوس اللي هتحطها في الإعلان هتضيع.<br><br>" +
      "قولّي بتعلن عن إيه بالظبط وأنا أقولك أنسب حاجة."
  }
};

function assistantAnswer(key) {
  const answer = ASSISTANT_ANSWERS[key];
  const box = document.getElementById("assistantMessage");
  if (!answer || !box) return;

  const service = findService(answer.serviceId);

  box.innerHTML =
    answer.html +
    (service
      ? '<br><br><a class="btn btn-primary" href="#altofan-store" data-order="' +
        service.id + '">اطلب: ' + service.name + " — " + service.priceText + "</a>"
      : "");

  const cta = box.querySelector("[data-order]");
  if (cta) {
    cta.addEventListener("click", (event) => {
      event.preventDefault();
      const picked = findService(cta.dataset.order);
      if (picked) openOrder(picked.id, picked.name, picked.priceText);
    });
  }
}

// ---------------- تشغيل ----------------

document.addEventListener("DOMContentLoaded", () => {
  renderProjects();
  renderStore();
  renderCalculator();
  renderServiceCards();

  // زر طلب من الحاسبة
  const calcOrder = document.getElementById("calculator-order");
  if (calcOrder) {
    calcOrder.addEventListener("click", () => {
      const wrap = document.getElementById("calculator-order-wrap");
      openOrder(wrap.dataset.serviceId || "", wrap.dataset.label || "خدمة", wrap.dataset.priceText || "");
    });
  }

  // فورم الطلب
  const orderForm = document.getElementById("order-form");
  if (orderForm) orderForm.addEventListener("submit", submitOrder);

  // إغلاق النوافذ
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.close));
  });

  document.querySelectorAll(".modal").forEach((modal) => {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) modal.hidden = true;
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      document.querySelectorAll(".modal").forEach((m) => (m.hidden = true));
    }
  });

  // تثبيت التطبيق (PWA)
  let installPrompt = null;
  const installBtn = document.getElementById("installBtn");

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;

    if (!installBtn) return;

    const showInstall = () => {
      installBtn.style.display = "inline-block";
      // بيختفي لوحده بعد 8 ثواني عشان ميزحمش الشاشة
      setTimeout(() => { installBtn.style.display = "none"; }, 8000);
    };

    // مش بيظهر فوق الهيرو — بيستنى لحد ما المستخدم ينزل شوية
    if (window.scrollY > 320) {
      showInstall();
    } else {
      const onScroll = () => {
        if (window.scrollY <= 320) return;
        window.removeEventListener("scroll", onScroll);
        showInstall();
      };
      window.addEventListener("scroll", onScroll, { passive: true });
    }
  });

  if (installBtn) {
    installBtn.addEventListener("click", async () => {
      if (!installPrompt) return;
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
      installBtn.style.display = "none";
    });
  }

  window.addEventListener("appinstalled", () => {
    if (installBtn) installBtn.style.display = "none";
  });

  // سيرفس وركر (بيخلي الموقع يفتح أسرع ولو النت ضعيف)
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch((error) => {
      console.warn("Service worker مش اتسجل:", error);
    });
  }
});


/* ===== حركة الظهور عند السكرول (من غير أي مكتبة) ===== */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduce) return;

  function revealNow(el) { el.classList.add("in"); }

  // الهيرو: ظهور متتابع
  var heroItems = document.querySelectorAll(
    ".hero-text h1, .hero-text p, .hero-actions, .hero-brand img, .hero-brand-name, .hero-brand-tag"
  );
  Array.prototype.forEach.call(heroItems, function (el, i) {
    el.classList.add("reveal");
    el.style.transitionDelay = (i * 90) + "ms";
  });
  window.setTimeout(function () {
    Array.prototype.forEach.call(heroItems, revealNow);
  }, 60);

  // الأقسام: مرة واحدة لكل قسم
  var sections = document.querySelectorAll("main > section, footer");
  if (!("IntersectionObserver" in window)) return;

  Array.prototype.forEach.call(sections, function (el) { el.classList.add("reveal"); });

  // أي قسم ظاهر في الشاشة وقت التحميل يظهر فورًا من غير انتظار سكرول
  Array.prototype.forEach.call(sections, function (el) {
    var r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("in");
  });

  // أمان: أي حاجة لسه مخفية بعد ثانيتين تظهر لوحدها
  window.setTimeout(function () {
    Array.prototype.forEach.call(sections, function (el) { el.classList.add("in"); });
  }, 2000);

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      io.unobserve(entry.target);
    });
  }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });

  Array.prototype.forEach.call(sections, function (el) { io.observe(el); });
})();
