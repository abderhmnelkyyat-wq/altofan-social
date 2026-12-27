/* ============================================================
   صاروخ الطوفان — محرك التنفيذ (rocket-engine.js)
   ------------------------------------------------------------
   الملف ده هو عقل صاروخ الطوفان، ومفيهوش أي حاجة عن الشكل:

   1) TYPES            أنواع المشاريع الستة وأسئلة كل نوع
   2) THEMES           الألوان اللي العميل بيختار منها
   3) SECTIONS         الأقسام اللي بتظهر في الموقع
   4) buildSiteHtml()  بيبني موقع كامل (HTML) من إجابات العميل
   5) buildOrderMessage()  بيبني نص رسالة الطلب اللي بتوصل واتساب

   مفيش سيرفر ولا مفاتيح ولا مكتبات خارجية.
   بيشتغل في المتصفح، وبيشتغل كمان في Node عشان الاختبار.

   خصوصية العميل (قاعدة ثابتة):
   - مفيش أي تخزين: لا localStorage ولا sessionStorage ولا كوكيز ولا رفع لأي سيرفر.
     بيانات العميل بتعيش في ذاكرة الصفحة بس، وبتروح أول ما يقفل التاب.
   - الموقع المولَّد بيتعرض في معاينة على شاشته بس (iframe / blob محلي).
   - الطلب بيتبعت على واتساب الطوفان سوشيال بس، ومن غير أي لينك عام.
   - التسليم بعد تأكيد الدفع، وكل طلب بيتراجع من الإدارة الأول.
   ============================================================ */
(function (global) {
  "use strict";

  // رقم الطوفان سوشيال — بيستخدم كاحتياطي لو العميل مكتبش رقمه
  var ALTOFAN_PHONE = "201206623499";

  // ----------------------------------------------------------
  //  أدوات صغيرة
  // ----------------------------------------------------------

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function clean(value) {
    return String(value == null ? "" : value).replace(/\s+/g, " ").trim();
  }

  // رقم واتساب دولي: 01xxxxxxxxx → 201xxxxxxxxx
  function waNumber(input) {
    var d = String(input || "").replace(/[^0-9]/g, "");
    if (!d) return "";
    if (/^01[0-9]{9}$/.test(d)) return "2" + d;
    if (d.indexOf("00") === 0) return d.slice(2);
    return d;
  }

  // أول جملة من الفكرة — بنستخدمها كسطر تحت العنوان في الهيرو
  function firstLine(text, max) {
    var body = clean(text);
    if (!body) return "";
    var cut = body.split(/[.؟!\n]/)[0];
    cut = clean(cut) || body;
    var limit = max || 130;
    if (cut.length > limit) {
      cut = cut.slice(0, limit);
      var space = cut.lastIndexOf(" ");
      if (space > 40) cut = cut.slice(0, space);
      cut += "…";
    }
    return cut;
  }

  // أسطر العميل → عناصر (كل سطر عنصر)
  function parseLines(text, max) {
    return String(text || "")
      .split(/[\n•]+/)
      .map(function (line) {
        return clean(line.replace(/^[-–—*\s]+/, ""));
      })
      .filter(function (line) {
        return line.length > 0;
      })
      .slice(0, max || 8);
  }

  function initials(name) {
    var parts = clean(name).split(" ").filter(Boolean);
    if (!parts.length) return "؟";
    if (parts.length === 1) return parts[0].slice(0, 2);
    return parts[0].charAt(0) + parts[1].charAt(0);
  }

  // ----------------------------------------------------------
  //  الألوان
  // ----------------------------------------------------------

  var THEMES = {
    violet: { name: "بنفسجي الطوفان", accent: "#6d4bff", accent2: "#00aeff", bg: "#080b16", soft: "#101733", line: "rgba(255,255,255,.10)" },
    blue: { name: "أزرق ملكي", accent: "#2563eb", accent2: "#22d3ee", bg: "#050b1a", soft: "#0c1a33", line: "rgba(255,255,255,.10)" },
    green: { name: "أخضر زمردي", accent: "#10b981", accent2: "#a3e635", bg: "#04120f", soft: "#0a2420", line: "rgba(255,255,255,.10)" },
    orange: { name: "برتقالي ناري", accent: "#f97316", accent2: "#fbbf24", bg: "#120a05", soft: "#241407", line: "rgba(255,255,255,.10)" },
    rose: { name: "أحمر وردي", accent: "#e11d48", accent2: "#fb7185", bg: "#12060b", soft: "#260a14", line: "rgba(255,255,255,.10)" },
    gold: { name: "ذهبي وأسود", accent: "#d4af37", accent2: "#f6e27a", bg: "#0b0b0b", soft: "#1c1810", line: "rgba(255,255,255,.10)" }
  };

  var THEME_ORDER = ["violet", "blue", "green", "orange", "rose", "gold"];

  // ----------------------------------------------------------
  //  الأقسام اللي العميل بيختار منها
  // ----------------------------------------------------------

  var SECTIONS = [
    { id: "features", label: "المميزات", def: true },
    { id: "services", label: "الخدمات / المنتجات", def: true },
    { id: "how", label: "طريقة العمل", def: true },
    { id: "faq", label: "أسئلة شائعة", def: false },
    { id: "about", label: "عننا", def: true },
    { id: "contact", label: "تواصل", def: true }
  ];

  // ----------------------------------------------------------
  //  أنواع المشاريع الستة
  //  fields:  الأسئلة اللي بتظهر في خطوة التفاصيل
  //  price:   السعر — من قائمة أسعار الطوفان سوشيال نفسها
  // ----------------------------------------------------------

  var TYPES = [
    {
      id: "site",
      icon: "🌐",
      name: "مواقع ومتاجر",
      short: "موقع باسمك أو متجر أونلاين",
      examples: [
        "متجر ملابس أونلاين بتوصيل لكل مصر والدفع عند الاستلام",
        "موقع لصيدلية النور فيه الخدمات والمواعيد ورقم التواصل",
        "موقع لشركة مقاولات فيه المشاريع السابقة وطلب عرض سعر"
      ],
      fields: [
        {
          id: "variant",
          label: "الموقع ده إيه؟",
          type: "select",
          required: true,
          options: [
            { value: "site", label: "موقع تعريفي" },
            { value: "store", label: "متجر أونلاين" }
          ]
        },
        {
          id: "items",
          label: "المنتجات أو الخدمات (كل واحدة في سطر)",
          type: "textarea",
          placeholder: "تيشيرت قطن\nبنطلون جينز\nجاكيت شتوي"
        },
        {
          id: "delivery",
          label: "في توصيل؟",
          type: "select",
          options: [
            { value: "yes", label: "أيوه" },
            { value: "no", label: "لأ" }
          ]
        }
      ],
      price: function (state) {
        if (state.answers.variant === "store") {
          return { text: "6500 جنيه + الاستضافة", note: "سعر المتجر الإلكتروني" };
        }
        return { text: "4500 جنيه + الاستضافة", note: "سعر الموقع الإلكتروني" };
      },
      labels: function (state) {
        var store = state.answers.variant === "store";
        return {
          kicker: store ? "متجر أونلاين" : "موقع إلكتروني",
          itemsTitle: store ? "منتجاتنا" : "خدماتنا",
          featuresTitle: store ? "ليه تشتري مننا" : "ليه إحنا",
          cta: store ? "اطلب على واتساب" : "كلّمنا على واتساب"
        };
      },
      defaultFeatures: [
        { title: "خدمة على أعلى مستوى", text: "بنتابع كل تفصيلة معاك من أول لحظة لحد التسليم." },
        { title: "أسعار واضحة", text: "بتعرف السعر والتفاصيل قبل ما تبدأ، من غير مفاجآت." },
        { title: "تواصل سريع", text: "على واتساب طول اليوم، بنرد على أسئلتك في أسرع وقت." }
      ],
      howSteps: [
        { title: "كلّمنا", text: "ابعتلنا اللي محتاجه على واتساب." },
        { title: "اتفقنا", text: "بنحدد التفاصيل والسعر والميعاد." },
        { title: "استلمت", text: "بتستلم الشغل جاهز ومظبوط." }
      ]
    },

    {
      id: "platform",
      icon: "🧩",
      name: "منصات",
      short: "منصة بتجمع مستخدمين أو خدمات",
      examples: [
        "منصة بتوصل أصحاب الحرف بالعملاء في مكان واحد",
        "منصة تعليمية فيها كورسات واختبارات وشهادات",
        "منصة بتجمع المطاعم والمحلات في مدينة واحدة"
      ],
      fields: [
        {
          id: "users",
          label: "مين اللي هيستخدم المنصة؟",
          type: "text",
          placeholder: "مثال: طلبة، أصحاب محلات، عملاء"
        },
        {
          id: "items",
          label: "أهم حاجة في المنصة (كل واحدة في سطر)",
          type: "textarea",
          placeholder: "تسجيل حساب\nنشر إعلان\nبحث وفلترة"
        },
        {
          id: "subs",
          label: "في اشتراكات؟",
          type: "select",
          options: [
            { value: "yes", label: "أيوه" },
            { value: "no", label: "لأ" }
          ]
        }
      ],
      // مفيش سعر للمنصات في قائمة الأسعار — بنقولها بصراحة
      price: function () {
        return { text: "", note: "السعر بيتحدد بعد ما نراجع فكرة المنصة معاك" };
      },
      labels: function () {
        return {
          kicker: "منصة إلكترونية",
          itemsTitle: "إيه اللي في المنصة",
          featuresTitle: "مميزات المنصة",
          cta: "اطلب المنصة"
        };
      },
      defaultFeatures: [
        { title: "حساب لكل مستخدم", text: "كل واحد بيدخل بحسابه ويشوف اللي يخصه." },
        { title: "شغالة على أي جهاز", text: "بتفتح من الموبايل والكمبيوتر بنفس الشكل." },
        { title: "إدارة سهلة", text: "بتقدر تتابع المستخدمين والطلبات من مكان واحد." }
      ],
      howSteps: [
        { title: "الفكرة", text: "بنحدد المنصة بتخدم مين وبتحل مشكلة إيه." },
        { title: "البناء", text: "بنبني الشاشات وقاعدة البيانات والصلاحيات." },
        { title: "التشغيل", text: "بننشرها ونتابع معاك أول مستخدمين." }
      ]
    },

    {
      id: "app",
      icon: "📱",
      name: "تطبيقات أندرويد و PWA",
      short: "تطبيق ويب بيتثبت على شاشة الموبايل",
      examples: [
        "تطبيق لمحل بقالة يطلب منه العميل ويوصله للبيت",
        "تطبيق تتبع مصاريفي اليومية بتقارير شهرية",
        "تطبيق لمدرستي فيه الجدول والدرجات وإشعارات"
      ],
      fields: [
        {
          id: "platform",
          label: "التطبيق يشتغل على إيه؟",
          type: "select",
          required: true,
          options: [
            { value: "android", label: "أندرويد (يتثبت على الشاشة)" },
            { value: "pwa", label: "من المتصفح على أي موبايل" },
            { value: "both", label: "الاتنين" }
          ]
        },
        {
          id: "items",
          label: "أهم شاشات أو مميزات التطبيق (كل واحدة في سطر)",
          type: "textarea",
          placeholder: "تسجيل دخول\nقائمة المنتجات\nسلة وطلب"
        }
      ],
      price: function () {
        return { text: "من 3900 جنيه", note: "سعر تطبيق الموبايل" };
      },
      labels: function () {
        return {
          kicker: "تطبيق موبايل",
          itemsTitle: "إيه اللي في التطبيق",
          featuresTitle: "مميزات التطبيق",
          cta: "اطلب التطبيق"
        };
      },
      defaultFeatures: [
        { title: "شغال على الموبايل", text: "مصمّم للموبايل من الأول، سريع وخفيف." },
        { title: "إشعارات", text: "بتوصل للمستخدم أول ما يحصل جديد." },
        { title: "تحديثات مستمرة", text: "بنطوّر التطبيق معاك بعد التشغيل." }
      ],
      howSteps: [
        { title: "الشاشات", text: "بنحدد التطبيق بيعمل إيه بالظبط." },
        { title: "البناء", text: "بنبرمج الشاشات ونوصلها ببعض." },
        { title: "النسخة", text: "بتستلم نسخة تشتغل على موبايلك." }
      ]
    },

    {
      id: "game",
      icon: "🎮",
      name: "ألعاب 2D/3D",
      short: "لعبة موبايل أو ويب",
      examples: [
        "لعبة 2D بطلها بيجمع عملات ويهرب من عقبات",
        "لعبة 3D عربية بسيارات على طريق مفتوح",
        "لعبة ذكاء بأسئلة ومستويات متزايدة"
      ],
      fields: [
        {
          id: "style",
          label: "اللعبة 2D ولا 3D؟",
          type: "select",
          required: true,
          options: [
            { value: "2d", label: "2D" },
            { value: "3d", label: "3D" },
            { value: "both", label: "الاتنين" }
          ]
        },
        {
          id: "items",
          label: "إيه اللي في اللعبة؟ (كل حاجة في سطر)",
          type: "textarea",
          placeholder: "مستويات\nنظام نقاط\nشخصيات تختار منها"
        },
        {
          id: "players",
          label: "لاعب واحد ولا أكتر؟",
          type: "select",
          options: [
            { value: "one", label: "لاعب واحد" },
            { value: "multi", label: "متعدد اللاعبين" }
          ]
        }
      ],
      // مفيش سعر للألعاب في قائمة الأسعار — بنقولها بصراحة
      price: function () {
        return { text: "", note: "السعر بيتحدد بعد ما نراجع فكرة اللعبة معاك" };
      },
      labels: function () {
        return {
          kicker: "لعبة",
          itemsTitle: "إيه اللي في اللعبة",
          featuresTitle: "مميزات اللعبة",
          cta: "اطلب اللعبة"
        };
      },
      defaultFeatures: [
        { title: "لعب سريع", text: "بتفتح وتلعب على طول من غير تعقيد." },
        { title: "تحكم سهل", text: "تحكم بسيط يناسب الموبايل." },
        { title: "مستويات متجددة", text: "كل مستوى أصعب شوية من اللي قبله." }
      ],
      howSteps: [
        { title: "الفكرة", text: "بنحدد اللعبة إيه ونظام اللعب." },
        { title: "البناء", text: "بنعمل الشخصيات والمستويات والصوت." },
        { title: "التجربة", text: "بنجربها معاك ونظبط الصعوبة." }
      ]
    },

    {
      id: "bot",
      icon: "🤖",
      name: "بوتات تليجرام",
      short: "بوت بيرد على عملائك ويستقبل الطلبات",
      examples: [
        "بوت تليجرام لمحل بيعرض المنتجات ويستقبل الأوردرات",
        "بوت بيرد على أسئلة العملاء المتكررة طول اليوم",
        "بوت بيفكّر العميل بمواعيده وبيحجزله"
      ],
      fields: [
        {
          id: "items",
          label: "أهم أوامر أو وظايف البوت (كل واحدة في سطر)",
          type: "textarea",
          placeholder: "عرض المنتجات\nتأكيد الطلب\nمتابعة حالة الأوردر"
        },
        {
          id: "payment",
          label: "البوت هيستلم دفع؟",
          type: "select",
          options: [
            { value: "yes", label: "أيوه" },
            { value: "no", label: "لأ" }
          ]
        }
      ],
      price: function () {
        return { text: "1500 جنيه + الاستضافة", note: "سعر بوت تليجرام" };
      },
      labels: function () {
        return {
          kicker: "بوت تليجرام",
          itemsTitle: "البوت بيعمل إيه",
          featuresTitle: "مميزات البوت",
          cta: "اطلب البوت"
        };
      },
      defaultFeatures: [
        { title: "ردود فورية", text: "بيرد على العميل في نفس اللحظة." },
        { title: "شغال طول اليوم", text: "مش بيقفل ومش بيستنى ميعاد." },
        { title: "أوامر بسيطة", text: "العميل بيكتب اللي عايزه وخلاص." }
      ],
      howSteps: [
        { title: "الوظايف", text: "بنحدد البوت هيرد على إيه ويعمل إيه." },
        { title: "البناء", text: "بنبرمج الأوامر ونوصلها بالبيانات." },
        { title: "التشغيل", text: "بنشغّله على تليجرام ونتابع معاك." }
      ]
    },

    {
      id: "design",
      icon: "🎨",
      name: "تصميم",
      short: "لوجو، بوستر، هوية أو سوشيال ميديا",
      examples: [
        "لوجو لمحل حلويات اسمه حلو الشام بستايل حديث",
        "هوية كاملة لمركز تحاليل: لوجو وألوان وكروت",
        "تصميمات سوشيال ميديا لمطعم لمدة أسبوع"
      ],
      fields: [
        {
          id: "kind",
          label: "محتاج إيه بالظبط؟",
          type: "select",
          required: true,
          options: [
            { value: "logo", label: "لوجو" },
            { value: "poster", label: "بوستر / إعلان" },
            { value: "brand", label: "هوية بصرية كاملة" },
            { value: "social", label: "تصميمات سوشيال ميديا" }
          ]
        },
        {
          id: "style",
          label: "ستايل بتحبه؟",
          type: "text",
          placeholder: "بسيط، حديث، كلاسيك، ألوان معينة"
        },
        {
          id: "items",
          label: "أي تفاصيل تحب تظهر في التصميم؟ (كل واحدة في سطر)",
          type: "textarea",
          placeholder: "اسم المحل\nالشعار أو النشاط\nالألوان المفضلة"
        }
      ],
      price: function (state) {
        var kind = state.answers.kind;
        if (kind === "poster") return { text: "150 جنيه", note: "سعر البوستر" };
        if (kind === "brand") return { text: "من 990 لـ 3500 جنيه", note: "سعر الهوية البصرية الكاملة" };
        if (kind === "social") return { text: "تبدأ من 1500 جنيه في الأسبوع", note: "سعر إدارة وتصميم السوشيال" };
        return { text: "من 250 لـ 300 جنيه", note: "سعر اللوجو" };
      },
      labels: function () {
        return {
          kicker: "تصميم وهوية",
          itemsTitle: "الشغل اللي بنعمله",
          featuresTitle: "ليه تشتغل معانا",
          cta: "اطلب التصميم"
        };
      },
      defaultFeatures: [
        { title: "تصميم على ذوقك", text: "بنشتغل على الستايل اللي بتحبه لحد ما توصل للشكل المناسب." },
        { title: "ملفات جاهزة", text: "بتستلم الملفات جاهزة للطباعة والسوشيال." },
        { title: "تعديلات", text: "بنعدّل معاك لحد ما الشكل يبقى مظبوط." }
      ],
      howSteps: [
        { title: "الفكرة", text: "بتقولنا النشاط والستايل اللي بتحبه." },
        { title: "التصميم", text: "بنعمل أول نسخة ونبعتلك تشوفها." },
        { title: "التسليم", text: "بنعدّل ونستلمك الملفات النهائية." }
      ]
    }
  ];

  function getType(id) {
    for (var i = 0; i < TYPES.length; i++) {
      if (TYPES[i].id === id) return TYPES[i];
    }
    return null;
  }

  function getTheme(id) {
    return THEMES[id] || THEMES.violet;
  }

  // ----------------------------------------------------------
  //  السعر
  // ----------------------------------------------------------

  function priceFor(state) {
    var type = getType(state && state.type);
    if (!type) return { text: "", note: "السعر بيتحدد بعد مراجعة الفكرة" };
    try {
      return type.price(state) || { text: "", note: "" };
    } catch (error) {
      return { text: "", note: "" };
    }
  }

  // ----------------------------------------------------------
  //  بناء الموقع الكامل
  // ----------------------------------------------------------

  function siteCss(theme) {
    return [
      ":root{--accent:" + theme.accent + ";--accent2:" + theme.accent2 + ";--bg:" + theme.bg + ";--soft:" + theme.soft + ";--line:" + theme.line + "}",
      "*{box-sizing:border-box;margin:0;padding:0}",
      "html{scroll-behavior:smooth}",
      "body{font-family:Arial,Tahoma,sans-serif;background:var(--bg);color:#eef1ff;line-height:1.85;overflow-x:hidden}",
      "a{color:inherit;text-decoration:none}",
      "img{max-width:100%}",
      ".wrap{width:min(1100px,92%);margin:auto}",
      "header{position:sticky;top:0;z-index:20;background:rgba(0,0,0,.55);backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}",
      ".bar{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:74px}",
      ".mark{display:flex;align-items:center;gap:10px;font-weight:900}",
      ".mark .dot{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-size:15px;color:#fff;background:linear-gradient(135deg,var(--accent),var(--accent2))}",
      ".mark small{display:block;font-size:11px;font-weight:400;color:#a9b2cc}",
      "nav{display:flex;gap:18px;font-size:14px;color:#c9d0e6}",
      "nav a:hover{color:#fff}",
      ".btn{display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:12px;font-weight:700;font-size:14px;border:0;cursor:pointer;transition:.2s}",
      ".btn-main{background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff}",
      ".btn-main:hover{filter:brightness(1.08);transform:translateY(-1px)}",
      ".btn-ghost{background:rgba(255,255,255,.06);color:#fff;border:1px solid var(--line)}",
      ".hero{padding:74px 0 64px;background:radial-gradient(circle at 15% 15%,color-mix(in srgb,var(--accent) 30%,transparent),transparent 55%),radial-gradient(circle at 85% 10%,color-mix(in srgb,var(--accent2) 22%,transparent),transparent 50%)}",
      ".hero-in{display:grid;grid-template-columns:1.15fr .85fr;gap:38px;align-items:center}",
      ".kicker{display:inline-block;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid var(--line);font-size:12.5px;color:#dbe1f5;margin-bottom:16px}",
      ".hero h1{font-size:clamp(28px,4.4vw,46px);line-height:1.3;margin-bottom:14px}",
      ".hero p{color:#c3cbe2;font-size:16px;max-width:52ch}",
      ".hero-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}",
      ".hero-card{background:linear-gradient(160deg,var(--soft),rgba(255,255,255,.03));border:1px solid var(--line);border-radius:22px;padding:26px;text-align:center}",
      ".hero-card .big{width:96px;height:96px;border-radius:50%;margin:0 auto 14px;display:grid;place-items:center;font-size:30px;font-weight:900;background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff}",
      ".hero-card b{display:block;font-size:18px}",
      ".hero-card span{font-size:13px;color:#a9b2cc}",
      "section.block{padding:64px 0;border-top:1px solid var(--line)}",
      ".head{text-align:center;margin-bottom:34px}",
      ".head h2{font-size:clamp(22px,3vw,30px);margin-bottom:8px}",
      ".head p{color:#a9b2cc;font-size:14.5px}",
      ".grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px}",
      ".card{background:rgba(255,255,255,.04);border:1px solid var(--line);border-radius:16px;padding:22px;transition:.2s}",
      ".card:hover{transform:translateY(-3px);border-color:color-mix(in srgb,var(--accent) 55%,transparent)}",
      ".card .ico{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;font-size:20px;background:color-mix(in srgb,var(--accent) 22%,transparent);margin-bottom:12px}",
      ".card h3{font-size:17px;margin-bottom:6px}",
      ".card p{font-size:14px;color:#b9c1d9}",
      ".steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:16px}",
      ".step{background:rgba(255,255,255,.03);border:1px solid var(--line);border-radius:16px;padding:22px}",
      ".step b{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent2));font-size:14px;margin-bottom:10px}",
      ".step h3{font-size:16px;margin-bottom:6px}",
      ".step p{font-size:14px;color:#b9c1d9}",
      ".faq{display:grid;gap:10px;max-width:820px;margin:auto}",
      "details{background:rgba(255,255,255,.04);border:1px solid var(--line);border-radius:12px;padding:14px 18px}",
      "details summary{cursor:pointer;font-weight:700;font-size:15px}",
      "details p{margin-top:8px;font-size:14px;color:#b9c1d9}",
      ".about{display:grid;grid-template-columns:1fr 1fr;gap:28px;align-items:center}",
      ".about p{color:#c3cbe2;font-size:15.5px;white-space:pre-line}",
      ".contact{text-align:center;background:linear-gradient(160deg,var(--soft),rgba(255,255,255,.02));border:1px solid var(--line);border-radius:22px;padding:40px 24px}",
      ".contact h2{font-size:clamp(22px,3vw,30px);margin-bottom:10px}",
      ".contact p{color:#c3cbe2;margin-bottom:22px}",
      "footer{border-top:1px solid var(--line);padding:26px 0;text-align:center;color:#8f98b3;font-size:13px}",
      "footer b{color:#e6ebff}",
      ".float{position:fixed;inset-inline-end:18px;bottom:18px;z-index:30;width:54px;height:54px;border-radius:50%;display:grid;place-items:center;background:#25d366;box-shadow:0 10px 24px rgba(0,0,0,.35)}",
      ".float svg{width:28px;height:28px}",
      "@media(max-width:820px){",
      "nav{display:none}",
      ".hero{padding:52px 0 44px}",
      ".hero-in,.about{grid-template-columns:1fr}",
      ".hero-card{order:-1}",
      "section.block{padding:46px 0}",
      ".bar{min-height:66px}",
      "}"
    ].join("\n");
  }

  function whatsappIcon() {
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#fff" d="M16 .5A15.3 15.3 0 0 0 2.8 23.5L.7 31.3l8-2.1A15.5 15.5 0 1 0 16 .5z"/><path fill="#25D366" d="M16 3.1A12.8 12.8 0 0 0 5 22.5l.4.7-1.2 4.5 4.6-1.2.7.4A12.8 12.8 0 1 0 16 3.1z"/><path fill="#fff" d="M23.2 19.1c-.4-.2-2.1-1-2.4-1.1-.3-.1-.6-.2-.8.2-.3.4-.9 1.1-1.1 1.3-.2.2-.4.3-.8.1-.4-.2-1.5-.6-2.9-1.8-1.1-1-1.8-2.1-2-2.5-.2-.4 0-.6.2-.8l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.5 0-.6l-1.1-2.6c-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.6.1-.9.4-.3.4-1.2 1.2-1.2 2.9s1.2 3.3 1.4 3.5c.2.2 2.4 3.7 5.9 5.1.8.3 1.4.5 1.9.6.8.3 1.5.2 2.1.1.7-.1 2.1-.9 2.4-1.7.3-.8.3-1.5.2-1.7-.1-.2-.3-.3-.7-.5z"/></svg>';
  }

  function buildSiteHtml(state) {
    var type = getType(state.type) || TYPES[0];
    var theme = getTheme(state.theme);
    var labels = type.labels(state);
    var isApp = type.id === "app";
    var name = clean(state.name) || "مشروعي";
    var idea = String(state.idea || "").trim();
    var tagline = firstLine(idea, 140);
    var wa = waNumber(state.phone);
    var waHref = "https://wa.me/" + (wa || ALTOFAN_PHONE);
    var items = parseLines(state.answers.items, 8);
    var chosen = (state.sections || []).slice();
    var year = new Date().getFullYear();

    var features = type.defaultFeatures;
    var howSteps = type.howSteps;

    function sectionOn(id) {
      return chosen.indexOf(id) !== -1;
    }

    // ---- الهيدر ----
    var navLinks = [];
    if (sectionOn("features")) navLinks.push('<a href="#features">' + esc(labels.featuresTitle) + "</a>");
    if (sectionOn("services") && items.length) navLinks.push('<a href="#services">' + esc(labels.itemsTitle) + "</a>");
    if (sectionOn("how")) navLinks.push('<a href="#how">طريقة العمل</a>');
    if (sectionOn("faq")) navLinks.push('<a href="#faq">أسئلة شائعة</a>');
    if (sectionOn("about")) navLinks.push('<a href="#about">عننا</a>');

    var head =
      '<header><div class="wrap bar">' +
        '<div class="mark"><span class="dot">' + esc(initials(name)) + "</span>" +
          "<span>" + esc(name) + "<small>" + esc(labels.kicker) + "</small></span></div>" +
        "<nav>" + navLinks.join("") + "</nav>" +
        '<a class="btn btn-main" href="' + esc(waHref) + '" target="_blank" rel="noopener">واتساب</a>' +
      "</div></header>";

    // ---- الهيرو ----
    var hero =
      '<section class="hero"><div class="wrap hero-in">' +
        '<div><span class="kicker">' + esc(labels.kicker) + "</span>" +
          "<h1>" + esc(name) + "</h1>" +
          "<p>" + esc(tagline || "أهلاً بيك — إحنا هنا عشان نساعدك.") + "</p>" +
          '<div class="hero-actions">' +
            '<a class="btn btn-main" href="' + esc(waHref) + '" target="_blank" rel="noopener">' + esc(labels.cta) + "</a>" +
            (sectionOn("services") && items.length ? '<a class="btn btn-ghost" href="#services">شوف ' + esc(labels.itemsTitle) + "</a>" : "") +
            (isApp ? '<button type="button" class="btn btn-ghost" data-install>ثبّت التطبيق</button>' : "") +
          "</div></div>" +
        '<div class="hero-card"><div class="big">' + esc(initials(name)) + "</div>" +
          "<b>" + esc(name) + "</b><span>" + esc(labels.kicker) + "</span></div>" +
      "</div></section>";

    // ---- المميزات ----
    var featuresHtml = "";
    if (sectionOn("features")) {
      featuresHtml =
        '<section class="block" id="features"><div class="wrap">' +
          '<div class="head"><h2>' + esc(labels.featuresTitle) + "</h2><p>اللي بيميّزنا فعلًا</p></div>" +
          '<div class="grid">' +
            features.map(function (f, i) {
              return '<article class="card"><div class="ico">' + ["✨", "⚡", "🛡️", "🎯", "🤝", "🚀"][i % 6] + "</div>" +
                "<h3>" + esc(f.title) + "</h3><p>" + esc(f.text) + "</p></article>";
            }).join("") +
          "</div></div></section>";
    }

    // ---- الخدمات / المنتجات ----
    var servicesHtml = "";
    if (sectionOn("services") && items.length) {
      servicesHtml =
        '<section class="block" id="services"><div class="wrap">' +
          '<div class="head"><h2>' + esc(labels.itemsTitle) + "</h2><p>اختار اللي يناسبك وكلّمنا</p></div>" +
          '<div class="grid">' +
            items.map(function (item, i) {
              return '<article class="card"><div class="ico">' + ["🛍️", "📦", "⭐", "🔥", "💎", "🎁", "🧾", "✅"][i % 8] + "</div>" +
                "<h3>" + esc(item) + "</h3>" +
                '<p><a href="' + esc(waHref) + '" target="_blank" rel="noopener" style="color:var(--accent2)">اطلب على واتساب ←</a></p></article>';
            }).join("") +
          "</div></div></section>";
    }

    // ---- طريقة العمل ----
    var howHtml = "";
    if (sectionOn("how")) {
      howHtml =
        '<section class="block" id="how"><div class="wrap">' +
          '<div class="head"><h2>طريقة العمل</h2><p>3 خطوات وخلاص</p></div>' +
          '<div class="steps">' +
            howSteps.map(function (step, i) {
              return '<div class="step"><b>' + (i + 1) + "</b><h3>" + esc(step.title) + "</h3><p>" + esc(step.text) + "</p></div>";
            }).join("") +
          "</div></div></section>";
    }

    // ---- أسئلة شائعة ----
    var faqHtml = "";
    if (sectionOn("faq")) {
      var qa = [
        {
          q: "إزاي أطلب؟",
          a: "كلّمنا على واتساب" + (wa ? " على الرقم " + wa : "") + " وقولنا محتاج إيه، وإحنا نكمّل معاك."
        },
        {
          q: "إيه اللي بتقدموه؟",
          a: items.length
            ? items.slice(0, 5).join("، ") + "."
            : tagline || "بنقدّم خدمة على أعلى مستوى."
        }
      ];
      if (state.answers.delivery === "yes") {
        qa.push({ q: "بتوصلوا فين؟", a: "التوصيل متاح لكل مصر، وبنحدد الميعاد معاك على واتساب." });
      }
      if (state.answers.payment === "yes") {
        qa.push({ q: "الدفع إزاي؟", a: "الدفع بيتفق عليه معاك على واتساب قبل ما نبدأ." });
      }
      if (state.answers.subs === "yes") {
        qa.push({ q: "في اشتراك شهري؟", a: "أيوه، فيه اشتراك شهري وبنشرح تفاصيله على واتساب." });
      }
      qa.push({ q: "بتشتغلوا إمتى؟", a: "طول الأسبوع، وبنرد على واتساب في أسرع وقت." });

      faqHtml =
        '<section class="block" id="faq"><div class="wrap">' +
          '<div class="head"><h2>أسئلة شائعة</h2><p>أكتر حاجة بيسألوا عنها</p></div>' +
          '<div class="faq">' +
            qa.map(function (item) {
              return "<details><summary>" + esc(item.q) + "</summary><p>" + esc(item.a) + "</p></details>";
            }).join("") +
          "</div></div></section>";
    }

    // ---- عننا ----
    var aboutHtml = "";
    if (sectionOn("about")) {
      aboutHtml =
        '<section class="block" id="about"><div class="wrap about">' +
          "<div><h2>عننا</h2><p>" + esc(idea || name + " — " + labels.kicker) + "</p></div>" +
          '<div class="card"><div class="ico">💬</div><h3>كلمنا في أي وقت</h3>' +
            '<p>إحنا على واتساب طول اليوم، ابعتلنا وأي حد من الفريق هيرد عليك.</p>' +
            '<p style="margin-top:12px"><a class="btn btn-main" href="' + esc(waHref) + '" target="_blank" rel="noopener">' + esc(labels.cta) + "</a></p>" +
          "</div>" +
        "</div></section>";
    }

    // ---- تواصل ----
    var contactHtml = "";
    if (sectionOn("contact")) {
      contactHtml =
        '<section class="block" id="contact"><div class="wrap">' +
          '<div class="contact"><h2>تحب تبدأ؟</h2>' +
            "<p>" + esc(wa ? "كلّمنا على واتساب: " + wa : "ابعتلنا رسالة على واتساب وهنرد عليك.") + "</p>" +
            '<a class="btn btn-main" href="' + esc(waHref) + '" target="_blank" rel="noopener">' + esc(labels.cta) + "</a>" +
          "</div></div></section>";
    }

    var footer =
      "<footer><div class=\"wrap\">© " + year + " <b>" + esc(name) + "</b> — كل الحقوق محفوظة" +
        (isApp ? '<div style="margin-top:6px;font-size:12px">تطبيق ويب — بيتثبت على شاشة الموبايل من المتصفح</div>' : "") +
        '<div style="margin-top:6px;font-size:12px">اتعمل بـ <b>صاروخ الطوفان</b> من الطوفان سوشيال</div>' +
      "</div></footer>";

    var floatBtn =
      '<a class="float" href="' + esc(waHref) + '" target="_blank" rel="noopener" aria-label="واتساب">' + whatsappIcon() + "</a>";

    // ---- بيئة الأندرويد: تطبيق ويب (PWA) بيتثبت على الشاشة ----
    //  ملاحظة صريحة: ده تطبيق ويب، مش ملف APK ومش على Play Store.
    //  التثبيت والتشغيل أوفلاين بيشتغلوا لما الملف يترفع على دومين HTTPS
    //  ومعه ملف sw.js (الكود بتاعه مكتوب تحت في تعليق).
    var pwaHead = "";
    var pwaScript = "";

    if (isApp) {
      pwaHead = [
        '<meta name="theme-color" content="' + theme.accent + '">',
        '<meta name="mobile-web-app-capable" content="yes">',
        '<meta name="apple-mobile-web-app-capable" content="yes">',
        '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
        '<meta name="apple-mobile-web-app-title" content="' + esc(name) + '">',
        '<link rel="manifest" id="pwa-manifest">',
        '<link rel="apple-touch-icon" id="pwa-apple-icon">'
      ].join("\n");

      pwaScript = [
        "<script>",
        "(function () {",
        '  var PWA = {',
        '    name: ' + JSON.stringify(name) + ",",
        '    short: ' + JSON.stringify(clean(name).slice(0, 12)) + ",",
        '    desc: ' + JSON.stringify(tagline || name) + ",",
        '    accent: ' + JSON.stringify(theme.accent) + ",",
        '    accent2: ' + JSON.stringify(theme.accent2) + ",",
        '    bg: ' + JSON.stringify(theme.bg) + ",",
        '    mono: ' + JSON.stringify(initials(name)) + "",
        "  };",
        "",
        "  // أيقونة التطبيق بتترسم هنا على طول (مفيش ملفات خارجية)",
        "  function icon(size) {",
        '    var c = document.createElement("canvas");',
        "    c.width = c.height = size;",
        '    var g = c.getContext("2d");',
        "    var grad = g.createLinearGradient(0, 0, size, size);",
        "    grad.addColorStop(0, PWA.accent);",
        "    grad.addColorStop(1, PWA.accent2);",
        "    g.fillStyle = grad;",
        "    g.fillRect(0, 0, size, size);",
        '    g.fillStyle = "#fff";',
        '    g.font = "bold " + Math.round(size * 0.36) + "px Arial, Tahoma, sans-serif";',
        '    g.textAlign = "center";',
        '    g.textBaseline = "middle";',
        "    g.fillText(PWA.mono, size / 2, size / 2 + size * 0.02);",
        '    return c.toDataURL("image/png");',
        "  }",
        "",
        "  var icon192 = icon(192);",
        "  var icon512 = icon(512);",
        "",
        "  var manifest = {",
        "    name: PWA.name,",
        "    short_name: PWA.short,",
        "    description: PWA.desc,",
        '    start_url: "./",',
        '    scope: "./",',
        '    display: "standalone",',
        '    orientation: "portrait",',
        "    background_color: PWA.bg,",
        "    theme_color: PWA.accent,",
        '    lang: "ar",',
        '    dir: "rtl",',
        "    icons: [",
        '      { src: icon192, sizes: "192x192", type: "image/png", purpose: "any" },',
        '      { src: icon512, sizes: "512x512", type: "image/png", purpose: "any maskable" }',
        "    ]",
        "  };",
        "",
        "  try {",
        '    var link = document.getElementById("pwa-manifest");',
        '    link.href = URL.createObjectURL(new Blob([JSON.stringify(manifest)], { type: "application/manifest+json" }));',
        '    var apple = document.getElementById("pwa-apple-icon");',
        "    if (apple) apple.href = icon192;",
        "  } catch (e) {}",
        "",
        "  // زرار التثبيت",
        '  var installBtns = document.querySelectorAll("[data-install]");',
        "  var promptEvent = null;",
        "",
        '  window.addEventListener("beforeinstallprompt", function (event) {',
        "    event.preventDefault();",
        "    promptEvent = event;",
        "  });",
        "",
        "  Array.prototype.forEach.call(installBtns, function (btn) {",
        '    btn.addEventListener("click", function () {',
        "      if (promptEvent) {",
        "        promptEvent.prompt();",
        "        promptEvent = null;",
        "        return;",
        "      }",
        "      var inFrame = false;",
        "      try { inFrame = window.parent !== window; } catch (e) { inFrame = true; }",
        "      if (inFrame) {",
        '        btn.textContent = "التثبيت بيتفعّل بعد ما المشروع يترفع على دومين";',
        "      } else {",
        '        btn.textContent = "افتح المشروع من كروم على الموبايل واضغط تثبيت";',
        "      }",
        "    });",
        "  });",
        "",
        "  // سيرفس وركر: بيشتغل لما المشروع يترفع على دومين HTTPS ومعاه ملف sw.js",
        "  var hosted = false;",
        '  try { hosted = !window.frameElement && /^https?:$/.test(location.protocol); } catch (e) { hosted = false; }',
        '  if ("serviceWorker" in navigator && hosted) {',
        '    fetch("sw.js", { method: "HEAD" })',
        '      .then(function (r) { if (r.ok) return navigator.serviceWorker.register("sw.js"); })',
        '      .catch(function () {});',
        "  }",
        "})();",
        "<\/script>",
        "",
        "<!-- ============================================================",
        "     لما ترفع المشروع على دومين، اعمل ملف اسمه sw.js جنبه بالكود ده",
        "     عشان التطبيق يشتغل أوفلاين بعد أول زيارة:",
        "",
        "     var CACHE = 'app-v1';",
        "     self.addEventListener('install', function (e) {",
        "       e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(['./']); }));",
        "       self.skipWaiting();",
        "     });",
        "     self.addEventListener('activate', function (e) {",
        "       e.waitUntil(caches.keys().then(function (keys) {",
        "         return Promise.all(keys.filter(function (k) { return k !== CACHE; })",
        "           .map(function (k) { return caches.delete(k); }));",
        "       }));",
        "       self.clients.claim();",
        "     });",
        "     self.addEventListener('fetch', function (e) {",
        "       if (e.request.method !== 'GET') return;",
        "       e.respondWith(fetch(e.request)",
        "         .then(function (r) { var copy = r.clone();",
        "           caches.open(CACHE).then(function (c) { c.put(e.request, copy); });",
        "           return r; })",
        "         .catch(function () { return caches.match(e.request); }));",
        "     });",
        "     ============================================================ -->"
      ].join("\n");
    }

    return [
      "<!DOCTYPE html>",
      '<html lang="ar" dir="rtl">',
      "<head>",
      '<meta charset="UTF-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
      "<title>" + esc(name) + " | " + esc(labels.kicker) + "</title>",
      '<meta name="description" content="' + esc(tagline || name) + '">',
      pwaHead,
      "<style>",
      siteCss(theme),
      "</style>",
      "</head>",
      "<body>",
      head,
      "<main>",
      hero,
      featuresHtml,
      servicesHtml,
      howHtml,
      faqHtml,
      aboutHtml,
      contactHtml,
      "</main>",
      footer,
      floatBtn,
      pwaScript,
      "</body>",
      "</html>"
    ].join("\n");
  }

  // ----------------------------------------------------------
  //  نص رسالة الطلب
  //  ------------------------------------------------------------
  //  الرسالة دي بتوصل واتساب الطوفان سوشيال، وفيها كل اللي إحنا
  //  محتاجينه عشان ننفّذ المشروع ونبعت للعميل بعد ما يدفع:
  //  اسمه، رقمه، نوع المشروع، الفكرة، إجابات الأسئلة، والسعر.
  //  العميل نفسه مش بياخد ملف ولا لينك — الطلب بيوصلنا إحنا.
  // ----------------------------------------------------------
  function buildOrderMessage(state) {
    var type = getType(state.type);
    var price = priceFor(state);
    var answers = state.answers || {};
    var lines = [];

    lines.push("مرحبًا الطوفان سوشيال 👋");
    lines.push("طلب جديد من صاروخ الطوفان 🚀");
    lines.push("");

    lines.push("اسم العميل: " + (clean(state.clientName) || "—"));
    lines.push("رقم الموبايل: " + (clean(state.phone) || "—"));
    lines.push("نوع المشروع: " + (type ? type.name : "—") + variantLabel(state));
    lines.push("اسم المشروع: " + (clean(state.name) || "—"));
    lines.push("السعر التقديري: " + (price.text || "بيتحدد بعد المراجعة"));
    lines.push("");

    lines.push("الفكرة زي ما كتبها العميل:");
    lines.push(String(state.idea || "").trim() || "—");
    lines.push("");

    lines.push("التفاصيل:");
    if (type && type.fields) {
      type.fields.forEach(function (field) {
        if (field.id === "variant" || field.id === "kind") return;
        var raw = answers[field.id];
        if (raw == null || clean(raw) === "") return;
        var text = field.type === "textarea" ? parseLines(raw, 12).join("، ") : clean(raw);
        if (!text) return;
        if (field.type === "select") {
          var picked = "";
          (field.options || []).forEach(function (option) {
            if (option.value === raw) picked = option.label;
          });
          text = picked || text;
        }
        var label = clean(field.label.replace(/\s*\([^)]*\)\s*/g, " "));
        lines.push("- " + label + ": " + text);
      });
    }
    if (answers.style) lines.push("- الستايل: " + clean(answers.style));
    lines.push("- الألوان: " + getTheme(state.theme).name);
    lines.push("- الأقسام: " + sectionsLabel(state.sections));

    lines.push("");
    lines.push("الطلب محتاج تأكيد من حساب الإدارة، والتسليم بعد الدفع — الدفع لسه ما اتأكدش.");

    // ⬇️⬇️ مكان الإضافة الجاي (سبناه فاضي بالقصد) ⬇️⬇️
    // لما الـWorker يرجع ويبقى في سيرفر، ضيف هنا سطرين:
    //   lines.push("");
    //   lines.push("لينك المعاينة: " + state.previewUrl);
    // بشرط: اللينك يكون محمي (مش لينك عام أي حد يفتحه)، زي لينك بيتطلب
    // تسجيل دخول أو توكن خاص. ممنوع أي لينك عام في الرسالة.
    // لحد ما ده يحصل، العميل بيشوف المعاينة على شاشته وبيبعت الطلب،
    // ومفيش أي ملف بيتسلّم للعميل قبل تأكيد الدفع من الإدارة.

    return lines.join("\n");
  }

  function variantLabel(state) {
    var type = getType(state.type);
    var answers = state.answers || {};
    if (!type || !type.fields) return "";
    var out = "";
    type.fields.forEach(function (field) {
      if (field.id !== "variant" && field.id !== "kind") return;
      (field.options || []).forEach(function (option) {
        if (option.value === answers[field.id]) out = " — " + option.label;
      });
    });
    return out;
  }

  function sectionsLabel(ids) {
    var names = [];
    (ids || []).forEach(function (id) {
      SECTIONS.forEach(function (section) {
        if (section.id === id) names.push(section.label);
      });
    });
    return names.length ? names.join("، ") : "—";
  }

  function orderHref(state) {
    return "https://wa.me/" + ALTOFAN_PHONE + "?text=" + encodeURIComponent(buildOrderMessage(state));
  }

  // ----------------------------------------------------------
  //  التصدير
  // ----------------------------------------------------------

  var ENGINE = {
    ALTOFAN_PHONE: ALTOFAN_PHONE,
    TYPES: TYPES,
    THEMES: THEMES,
    THEME_ORDER: THEME_ORDER,
    SECTIONS: SECTIONS,
    getType: getType,
    getTheme: getTheme,
    priceFor: priceFor,
    buildSiteHtml: buildSiteHtml,
    buildOrderMessage: buildOrderMessage,
    orderHref: orderHref,
    parseLines: parseLines,
    waNumber: waNumber
  };

  global.ROCKET_ENGINE = ENGINE;
  if (typeof module !== "undefined" && module.exports) module.exports = ENGINE;
})(typeof window !== "undefined" ? window : globalThis);
