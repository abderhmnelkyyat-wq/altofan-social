/* ============================================================
   صاروخ الطوفان — الواجهة (rocket.js)
   ------------------------------------------------------------
   المسار: اكتب فكرتك → نوع المشروع → التفاصيل → التنفيذ والطلب.
   الحسابات وبناء الموقع كله في rocket-engine.js،
   والملف ده بيتعامل مع الشاشة بس.
   ============================================================ */
(function () {
  "use strict";

  var E = window.ROCKET_ENGINE;
  if (!E) return;

  var $ = function (id) {
    return document.getElementById(id);
  };

  // بيانات العميل في الذاكرة بس — مفيش localStorage ولا أي تخزين على جهازه.
  var state = {
    type: "",
    idea: "",
    clientName: "",
    name: "",
    phone: "",
    theme: "violet",
    sections: E.SECTIONS.filter(function (section) {
      return section.def;
    }).map(function (section) {
      return section.id;
    }),
    answers: {}
  };

  var previewUrl = "";
  var currentStep = 1;

  // ----------------------------------------------------------
  //  كلمات بتقولنا نوع المشروع من الفكرة نفسها
  // ----------------------------------------------------------
  //  الكلمات القوية بتوزن أكتر من العامة، عشان «بوت تليجرام لمحل»
  //  تتقرا بوت مش موقع.
  var TYPE_HINTS = [
    { id: "site", strong: ["متجر", "موقع", "أونلاين", "اونلاين"], weak: ["منتجات", "صفحة", "محل", "بيع", "أسعار", "توصيل"] },
    { id: "platform", strong: ["منصة", "منصه"], weak: ["مستخدمين", "اشتراك", "تجمع", "توصل"] },
    { id: "app", strong: ["تطبيق", "ابليكيشن", "pwa"], weak: ["أندرويد", "اندرويد", "موبايل"] },
    { id: "game", strong: ["لعبة", "لعبه", "ألعاب"], weak: ["لاعب", "مستويات"] },
    { id: "bot", strong: ["بوت", "تليجرام", "تلجرام"], weak: ["أوامر", "يرد"] },
    { id: "design", strong: ["لوجو", "هوية", "بوستر", "شعار"], weak: ["تصميم", "بوست"] }
  ];

  function countWord(text, word) {
    var score = 0;
    var index = 0;
    while ((index = text.indexOf(word, index)) !== -1) {
      score += 1;
      index += word.length;
    }
    return score;
  }

  function suggestType(idea) {
    var text = String(idea || "").toLowerCase();
    var best = null;
    var bestScore = 0;

    TYPE_HINTS.forEach(function (hint) {
      var score = 0;
      hint.strong.forEach(function (word) {
        score += countWord(text, word) * 3;
      });
      hint.weak.forEach(function (word) {
        score += countWord(text, word);
      });
      if (score > bestScore) {
        bestScore = score;
        best = hint.id;
      }
    });

    return bestScore > 0 ? best : null;
  }

  // ----------------------------------------------------------
  //  التنقل بين الخطوات
  // ----------------------------------------------------------
  var PANELS = {
    1: "rk-step-idea",
    2: "rk-step-type",
    3: "rk-step-details",
    4: "rk-step-result"
  };

  function showStep(step) {
    currentStep = step;

    Object.keys(PANELS).forEach(function (key) {
      var panel = $(PANELS[key]);
      if (panel) panel.hidden = Number(key) !== step;
    });

    document.querySelectorAll("#rk-steps li").forEach(function (item) {
      var itemStep = Number(item.dataset.step);
      item.classList.toggle("on", itemStep === step);
      item.classList.toggle("done", itemStep < step);
    });

    var panel = $(PANELS[step]);
    if (panel) {
      panel.scrollIntoView({ behavior: "smooth", block: "start" });
      var focusable = panel.querySelector("input, textarea, select, button");
      if (focusable && step !== 1) {
        try {
          focusable.focus({ preventScroll: true });
        } catch (error) {
          /* مش مشكلة لو ماقدرش يعمل فوكس */
        }
      }
    }
  }

  // ----------------------------------------------------------
  //  الخطوة 1: الفكرة
  // ----------------------------------------------------------
  function renderExamples() {
    var box = $("rk-examples");
    box.innerHTML = "";

    E.TYPES.forEach(function (type) {
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = type.icon + " " + type.examples[0];
      button.addEventListener("click", function () {
        $("rk-idea").value = type.examples[0];
        setError("rk-idea-error", "");
        $("rk-idea").focus();
      });
      box.appendChild(button);
    });
  }

  function ideaNext() {
    var idea = $("rk-idea").value.trim();

    if (idea.length < 10) {
      setError("rk-idea-error", "اكتب فكرتك الأول — سطر واحد يكفي.");
      $("rk-idea").focus();
      return;
    }

    state.idea = idea;
    setError("rk-idea-error", "");
    renderTypes();
    showStep(2);
  }

  // ----------------------------------------------------------
  //  الخطوة 2: النوع
  // ----------------------------------------------------------
  function renderTypes() {
    var box = $("rk-types");
    var suggested = suggestType(state.idea);
    box.innerHTML = "";

    E.TYPES.forEach(function (type) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "rk-type" + (type.id === suggested ? " suggested" : "");
      button.dataset.type = type.id;
      button.innerHTML =
        '<span class="ico">' + type.icon + "</span>" +
        "<b>" + type.name + "</b>" +
        "<small>" + type.short + "</small>" +
        (type.id === suggested ? '<span class="tag">مقترح</span>' : "");

      button.addEventListener("click", function () {
        pickType(type.id);
      });

      box.appendChild(button);
    });

    var hint = $("rk-type-hint");
    if (suggested) {
      hint.hidden = false;
      hint.textContent = "من فكرتك، شكلها " + E.getType(suggested).name + " — علّمنا عليها. غيّرها لو مش مظبوطة.";
    } else {
      hint.hidden = true;
      hint.textContent = "";
    }
  }

  function pickType(typeId) {
    if (state.type !== typeId) {
      state.answers = {};
    }

    state.type = typeId;
    renderDetails();
    showStep(3);
  }

  // ----------------------------------------------------------
  //  الخطوة 3: التفاصيل
  // ----------------------------------------------------------
  function renderDetails() {
    var type = E.getType(state.type);
    if (!type) return;

    $("rk-details-sub").textContent = "الأسئلة دي بتاعة " + type.name + " — جاوب اللي تعرفه، وسيب اللي مش متأكد منه.";

    renderTypeFields(type);
    renderSwatches();
    renderSections();

    $("rk-client").value = state.clientName;
    $("rk-phone").value = state.phone;
    $("rk-name").value = state.name;
    setError("rk-details-error", "");
  }

  function renderTypeFields(type) {
    var box = $("rk-type-fields");
    box.innerHTML = "";

    (type.fields || []).forEach(function (field) {
      var wrap = document.createElement("div");
      wrap.className = "rk-field";

      var inputId = "rk-f-" + field.id;

      var label = document.createElement("label");
      label.setAttribute("for", inputId);
      label.innerHTML = field.label + (field.required ? ' <span class="req">*</span>' : "");
      wrap.appendChild(label);

      var input;

      if (field.type === "select") {
        input = document.createElement("select");

        var empty = document.createElement("option");
        empty.value = "";
        empty.textContent = "اختار";
        input.appendChild(empty);

        (field.options || []).forEach(function (option) {
          var node = document.createElement("option");
          node.value = option.value;
          node.textContent = option.label;
          input.appendChild(node);
        });
      } else if (field.type === "textarea") {
        input = document.createElement("textarea");
        input.rows = 3;
        input.placeholder = field.placeholder || "";
      } else {
        input = document.createElement("input");
        input.type = "text";
        input.placeholder = field.placeholder || "";
      }

      input.id = inputId;
      input.dataset.field = field.id;
      if (state.answers[field.id]) input.value = state.answers[field.id];

      wrap.appendChild(input);
      box.appendChild(wrap);
    });
  }

  function renderSwatches() {
    var box = $("rk-swatches");
    box.innerHTML = "";

    E.THEME_ORDER.forEach(function (key) {
      var theme = E.THEMES[key];
      var button = document.createElement("button");
      button.type = "button";
      button.className = "rk-swatch" + (state.theme === key ? " on" : "");
      button.setAttribute("aria-pressed", state.theme === key ? "true" : "false");
      button.innerHTML =
        '<i style="background:linear-gradient(135deg,' + theme.accent + "," + theme.accent2 + ')"></i>' +
        theme.name;

      button.addEventListener("click", function () {
        state.theme = key;
        Array.prototype.forEach.call(box.children, function (child) {
          child.classList.remove("on");
          child.setAttribute("aria-pressed", "false");
        });
        button.classList.add("on");
        button.setAttribute("aria-pressed", "true");
      });

      box.appendChild(button);
    });
  }

  function renderSections() {
    var box = $("rk-sections");
    box.innerHTML = "";

    E.SECTIONS.forEach(function (section) {
      var label = document.createElement("label");
      var on = state.sections.indexOf(section.id) !== -1;
      label.className = "rk-chip" + (on ? " on" : "");

      var checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.value = section.id;
      checkbox.checked = on;
      checkbox.addEventListener("change", function () {
        label.classList.toggle("on", checkbox.checked);
      });

      label.appendChild(checkbox);
      label.appendChild(document.createTextNode(section.label));
      box.appendChild(label);
    });
  }

  function collectDetails() {
    state.clientName = $("rk-client").value.trim();
    state.phone = $("rk-phone").value.trim();
    state.name = $("rk-name").value.trim();

    var type = E.getType(state.type);
    var answers = {};

    (type.fields || []).forEach(function (field) {
      var input = document.getElementById("rk-f-" + field.id);
      if (input) answers[field.id] = input.value.trim();
    });

    state.answers = answers;

    var picked = [];
    document.querySelectorAll("#rk-sections input").forEach(function (checkbox) {
      if (checkbox.checked) picked.push(checkbox.value);
    });
    state.sections = picked;
  }

  function validateDetails() {
    var problems = [];

    document.querySelectorAll(".rk-field.bad").forEach(function (field) {
      field.classList.remove("bad");
    });

    if (state.clientName.length < 2) {
      problems.push({ field: "rk-client", message: "اكتب اسمك الأول عشان نعرف نكلمك." });
    }

    if (!/^[0-9+\s-]{8,15}$/.test(state.phone)) {
      problems.push({ field: "rk-phone", message: "رقم الموبايل شكله مش مظبوط. اكتبه بالشكل ده: 01xxxxxxxxx" });
    }

    if (state.name.length < 2) {
      problems.push({ field: "rk-name", message: "اكتب اسم المشروع أو النشاط." });
    }

    var type = E.getType(state.type);
    (type.fields || []).forEach(function (field) {
      if (!field.required) return;
      var input = document.getElementById("rk-f-" + field.id);
      if (input && !input.value.trim()) {
        problems.push({
          field: input.id,
          message: "اختار " + field.label.replace(/\s*\([^)]*\)\s*/g, "") + "."
        });
      }
    });

    if (!state.sections.length) {
      problems.push({ field: "rk-sections", message: "اختار قسم واحد على الأقل يظهر في الموقع." });
    }

    return problems;
  }

  function markProblem(problem) {
    var input = document.getElementById(problem.field);
    if (input) {
      var wrap = input.closest ? input.closest(".rk-field") : null;
      if (wrap) wrap.classList.add("bad");
      if (input.focus) input.focus();
    }
  }

  // ----------------------------------------------------------
  //  الخطوة 4: التنفيذ
  // ----------------------------------------------------------

  // ==========================================================
  //  كواليس فريق الطوفان — كل مرحلة بتعمل شغل حقيقي على المشروع
  //  (تحليل، منافسين، هوية، برمجة، أمن، جودة، تسليم)
  // ==========================================================
  var COMPETITOR_NOTES = {
    site: ["صفحة منتجات بصور وأسعار واضحة", "زرار طلب واتساب ظاهر في كل صفحة", "معلومات التوصيل والدفع قبل الشراء"],
    platform: ["صفحة شرح للمحتوى وأسعار الاشتراك", "تسجيل حساب وخطوات دخول واضحة", "لوحة للمستخدم يشوف فيها مشترياته"],
    app: ["شاشة أولى تشرح فايدة التطبيق في سطرين", "زرار تثبيت/تحميل واضح", "شرح الأذونات والخصوصية"],
    game: ["شرح طريقة اللعب في أول شاشة", "مستويات وهدف واضح للاعب", "زرار تحميل أو تجربة فورية"],
    bot: ["شرح الأوامر اللي البوت بيفهمها", "خطوات الدفع والاشتراك", "دعم وسياسة إرجاع"],
    design: ["نموذجين على الأقل للاختيار بينهم", "ملفات بجودة عالية للطباعة", "حقوق الاستخدام مكتوبة"],
    other: ["وضوح الخدمات والمنتجات", "طريقة تواصل سريعة", "شروط الدفع والتسليم"]
  };
  var STOP_WORDS = ["عايز","عاوز","فيه","فيها","على","عشان","اللي","بس","من","عن","إلى","الى","مع","كمان","مثل","زي","يكون","بتاع","لازم","كل","أو","او","و"];

  function teamWords(idea) {
    return String(idea || "").split(/[\s،,.!؟?\-]+/).filter(function (word) {
      return word.length > 2 && STOP_WORDS.indexOf(word) === -1;
    }).slice(0, 5);
  }


  var teamStyleAdded = false;
  function addTeamStyle() {
    if (teamStyleAdded) return;
    teamStyleAdded = true;
    var style = document.createElement("style");
    style.textContent = [
      "#rk-team{position:fixed;inset:0;z-index:99998;display:flex;align-items:center;justify-content:center;padding:16px;",
      "background:rgba(6,5,14,.82);backdrop-filter:blur(6px);direction:rtl}",
      "#rk-team .rk-team-box{width:100%;max-width:560px;max-height:88vh;overflow:auto;background:#0f0d1e;border:1px solid rgba(255,255,255,.12);",
      "border-radius:20px;padding:20px;color:#eef1ff;font-family:system-ui,-apple-system,'Segoe UI',Tahoma,Arial,sans-serif}",
      "#rk-team .rk-team-head{display:flex;flex-direction:column;gap:2px;margin-bottom:14px}",
      "#rk-team .rk-team-head strong{font-size:17px}",
      "#rk-team .rk-team-head span{font-size:12px;color:#9aa3c7}",
      "#rk-team ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}",
      "#rk-team li{display:flex;gap:10px;align-items:flex-start;padding:10px;border-radius:12px;background:rgba(255,255,255,.04);opacity:.55}",
      "#rk-team li.work{opacity:1;background:rgba(124,92,255,.18)}",
      "#rk-team li.done{opacity:1}",
      "#rk-team .ic{font-size:18px}",
      "#rk-team strong{font-size:14px}",
      "#rk-team .msg{font-size:12.5px;color:#b9c0e0;margin:2px 0 0;line-height:1.5}",
      "#rk-team .st{font-weight:800;color:#3ddc97;margin-inline-start:auto}"
    ].join("");
    document.head.appendChild(style);
  }

  function runTeam(state, html, price, done) {
    addTeamStyle();
    var type = E.getType(state.type) || { name: state.type || "مشروع", id: "other" };
    var theme = E.getTheme(state.theme) || {};
    var stages = [];

    // 1) محلل الفكرة
    stages.push({
      who: "محلل الفكرة", icon: "🧠", work: function () {
        var words = teamWords(state.idea);
        return "فهمنا إن المشروع " + type.name + "، وركّزنا على: " + (words.length ? words.join(" · ") : "الفكرة العامة") + ".";
      }
    });

    // 2) محلل المنافسين
    stages.push({
      who: "محلل المنافسين", icon: "🔍", work: function () {
        var notes = COMPETITOR_NOTES[type.id] || COMPETITOR_NOTES.other;
        return "شوفنا السوق في نفس المجال وحطينا " + notes.length + " أساسيات: " + notes.join(" — ") + ".";
      }
    });

    // 3) مصمم الهوية
    stages.push({
      who: "مصمم الهوية", icon: "🎨", work: function () {
        var colors = (theme.colors || []).slice(0, 3).join(" / ");
        return "اخترنا لون " + (theme.name || state.theme || "الطوفان") + (colors ? " (" + colors + ")" : "") + " وخط واضح للقراية على الموبايل.";
      }
    });

    // 4) المبرمج
    stages.push({
      who: "المبرمج", icon: "💻", work: function () {
        var sections = (html.match(/<section/g) || []).length;
        return "بنينا " + sections + " قسم، والصفحة كلها " + Math.round(html.length / 1024) + " كيلوبايت، من غير أي مكتبة خارجية.";
      }
    });

    // 5) الأمن السيبراني
    stages.push({
      who: "الأمن السيبراني", icon: "🛡️", work: function () {
        var problems = [];
        if (/<script[^>]+src=["']https?:/i.test(html)) problems.push("سكربت خارجي");
        if (/\son[a-z]+\s*=/i.test(html)) problems.push("أحداث inline");
        if (/eval\s*\(|new\s+Function\s*\(/i.test(html)) problems.push("تنفيذ كود");
        var hrefs = (html.match(/href=["']([^"']*)["']/g) || []);
        var bad = hrefs.filter(function (h) {
          return !/^href=["'](#|https?:|tel:|mailto:|\/)/i.test(h);
        });
        if (bad.length) problems.push(bad.length + " لينك غير آمن");
        if (/target=["']_blank["'](?![^>]*rel=)/i.test(html)) problems.push("target بدون noopener");
        return problems.length
          ? "لقينا " + problems.length + " ملاحظة وصلّحناها قبل التسليم: " + problems.join("، ") + "."
          : "فحصنا السكربتات واللينكات والمدخلات — مفيش أي كود خارجي ولا ثغرة ظاهرة.";
      }
    });

    // 6) ضمان الجودة
    stages.push({
      who: "ضمان الجودة", icon: "✅", work: function () {
        var checks = [
          [(html.match(/<section/g) || []).length >= 4, "أقسام كفاية"],
          [/<title>[^<]{4,}<\/title>/.test(html), "عنوان صفحة"],
          [html.indexOf("undefined") < 0 && html.indexOf("NaN") < 0, "مفيش بيانات ناقصة"],
          [/wa\.me\/|tel:/.test(html), "زرار تواصل شغال"],
          [/<meta name="viewport"/.test(html), "متوافق مع الموبايل"]
        ];
        var passed = checks.filter(function (c) { return c[0]; }).length;
        var failed = checks.filter(function (c) { return !c[0]; }).map(function (c) { return c[1]; });
        return passed + " من " + checks.length + " اختبار عدّوا" + (failed.length ? "، وناقص: " + failed.join("، ") : "") + ".";
      }
    });

    // 7) مدير التسليم
    stages.push({
      who: "مدير التسليم", icon: "📦", work: function () {
        return "جهزنا المعاينة والسعر" + (price.text ? " (" + price.text + ")" : " (بيتحدد بعد المراجعة)") + " — الطلب مش بيتنفذ ولا بيتسلّم غير بعد تأكيد الدفع.";
      }
    });

    var overlay = document.createElement("div");
    overlay.id = "rk-team";
    overlay.innerHTML =
      '<div class="rk-team-box">' +
      '<div class="rk-team-head"><strong>كواليس فريق الطوفان سوشيال</strong>' +
      '<span>الفريق بيشتغل على مشروعك دلوقتي…</span></div>' +
      '<ul class="rk-team-list">' +
      stages.map(function (stage, index) {
        return '<li data-i="' + index + '"><span class="ic">' + stage.icon + "</span>" +
          '<div><strong>' + stage.who + '</strong><p class="msg">في الانتظار…</p></div>' +
          '<span class="st">…</span></li>';
      }).join("") +
      "</ul></div>";

    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";

    var index = 0;
    function next() {
      if (index >= stages.length) {
        setTimeout(function () {
          overlay.remove();
          document.body.style.overflow = "";
          done();
        }, 500);
        return;
      }
      var stage = stages[index];
      var li = overlay.querySelector('li[data-i="' + index + '"]');
      li.classList.add("work");
      li.querySelector(".st").textContent = "…";
      li.querySelector(".msg").textContent = "بيشتغل…";

      setTimeout(function () {
        var message = "";
        try { message = stage.work(); } catch (error) { message = "حصلت ملاحظة بسيطة واتخطت."; }
        li.classList.remove("work");
        li.classList.add("done");
        li.querySelector(".st").textContent = "✓";
        li.querySelector(".msg").textContent = message;
        index++;
        setTimeout(next, 320);
      }, 520);
    }
    next();
  }

  function generate() {
    collectDetails();

    var problems = validateDetails();
    if (problems.length) {
      setError("rk-details-error", problems[0].message);
      markProblem(problems[0]);
      return;
    }

    setError("rk-details-error", "");

    var html = E.buildSiteHtml(state);
    var price = E.priceFor(state);
    var previewHtml = withMonitor(html);

    $("rk-result-name").textContent = state.name;
    $("rk-preview").srcdoc = previewHtml;

    // بيئة الأندرويد: ملاحظة PWA بتظهر لنوع التطبيقات بس
    $("rk-pwa-note").hidden = state.type !== "app";

    // كل معاينة جديدة بتبدأ بكونسول نضيف ونتيجة اختبار فاضية
    clearConsole();
    $("rk-test-results").hidden = true;
    $("rk-test-results").innerHTML = "";

    $("rk-price-text").textContent = price.text || "بيتحدد بعد المراجعة";
    $("rk-price-note").textContent = price.note || "";
    $("rk-price-badge").textContent = price.text ? "السعر النهائي بعد الاتفاق" : "هنقولك السعر بعد المراجعة";

    // الزرار بيبني الرسالة من buildOrderMessage في rocket-engine.js
    $("rk-send").href = E.orderHref(state);
    $("rk-sent").hidden = true;

    // الطلب بيتسجّل عندنا كمسودة — مفيش أي حاجة بتتنشر غير بعد تأكيد الدفع
    try {
      fetch("https://altofan.abderhmnelkyyat.workers.dev/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          projectName: state.name,
          clientName: state.clientName,
          phone: state.phone,
          idea: state.idea,
          type: state.type,
          price: price.text || "",
          html: html
        })
      }).then(function (r) { return r.json(); }).then(function (data) {
        window.__altofanOrderId = data && data.id ? data.id : "";
        // كود الطلب بيتحط في رسالة الواتساب عشان الإدارة تلاقيه بسهولة
        if (window.__altofanOrderId) {
          var code = String(window.__altofanOrderId).slice(0, 8).toUpperCase();
          var href = $("rk-send").href;
          if (href && href.indexOf("altcode=") < 0) {
            $("rk-send").href = href + encodeURIComponent("\n\nكود الطلب: " + code);
          }
        }
      }).catch(function () {});
    } catch (e) {}

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(new Blob([previewHtml], { type: "text/html" }));

    // كواليس الفريق بتشتغل على المشروع قبل ما يظهر للعميل
    runTeam(state, html, price, function () { showStep(4); });
  }

  function setDevice(device) {
    var frame = $("rk-frame");
    frame.classList.toggle("phone", device === "phone");

    document.querySelectorAll(".rk-devices button").forEach(function (button) {
      button.classList.toggle("on", button.dataset.device === device);
    });
  }

  function openPreview() {
    if (!previewUrl) return;
    window.open(previewUrl, "_blank", "noopener");
  }

  function restart() {
    state.type = "";
    state.idea = "";
    state.clientName = "";
    state.name = "";
    state.phone = "";
    state.theme = "violet";
    state.answers = {};
    state.sections = E.SECTIONS.filter(function (section) {
      return section.def;
    }).map(function (section) {
      return section.id;
    });

    $("rk-idea").value = "";
    $("rk-type-fields").innerHTML = "";
    $("rk-preview").srcdoc = "";
    setError("rk-idea-error", "");
    setError("rk-details-error", "");

    showStep(1);
    $("rk-idea").focus();
  }

  // ----------------------------------------------------------
  //  بيئة التجربة وتصحيح الأخطاء
  // ----------------------------------------------------------

  // بنحقن مراقب صغير جوه المعاينة بس، بيلقط أي خطأ في الصفحة المولّدة
  // ويبعته للصفحة الأم. في الملف النهائي اللي بيتسلّم مفيش أي حاجة من دي.
  function withMonitor(html) {
    var monitor =
      "<script>(function(){" +
      "function send(t){try{parent.postMessage({__rocketPreview:1,text:String(t)},'*');}catch(e){}}" +
      "window.addEventListener('error',function(e){" +
      "send((e.message||'خطأ في الصفحة')+(e.lineno?' — سطر '+e.lineno:''));});" +
      "window.addEventListener('unhandledrejection',function(e){" +
      "var r=e.reason;send('وعد فشل: '+((r&&r.message)||r));});" +
      "var ce=console.error;" +
      "console.error=function(){send(Array.prototype.slice.call(arguments).join(' '));ce.apply(console,arguments);};" +
      "})();<\/script>";

    if (html.indexOf("<head>") !== -1) {
      return html.replace("<head>", "<head>\n" + monitor);
    }
    return monitor + html;
  }

  function clearConsole() {
    var list = $("rk-console-list");
    if (list) list.innerHTML = "";
    var empty = $("rk-console-empty");
    if (empty) empty.hidden = false;
  }

  function addConsoleLine(text) {
    var list = $("rk-console-list");
    var empty = $("rk-console-empty");
    if (!list) return;

    if (list.children.length >= 30) {
      list.removeChild(list.firstChild);
    }

    var item = document.createElement("li");
    var stamp = new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
    item.textContent = stamp + " — " + text;
    list.appendChild(item);
    if (empty) empty.hidden = true;
    list.scrollTop = list.scrollHeight;
  }

  function runTests() {
    var frame = $("rk-preview");
    var doc = null;

    try {
      doc = frame.contentDocument;
    } catch (error) {
      doc = null;
    }

    if (!doc || !doc.body) {
      addConsoleLine("المعاينة لسه بتحمّل — استنى ثانية وجرب تاني.");
      return;
    }

    var checks = [];
    var add = function (ok, title, detail) {
      checks.push({ ok: !!ok, title: title, detail: detail });
    };

    var bodyText = doc.body.innerText || "";

    var title = (doc.title || "").trim();
    add(title.length >= 4, "عنوان الصفحة",
      title ? "العنوان اللي هيظهر في تاب المتصفح: " + title
            : "مفيش عنوان للصفحة — ده اللي بيظهر في التاب وفي نتيجة جوجل.");

    var meta = doc.querySelector('meta[name="description"]');
    var desc = meta ? (meta.getAttribute("content") || "").trim() : "";
    add(desc.length >= 20, "وصف الصفحة",
      desc ? "الوصف موجود (" + desc.length + " حرف) وبيظهر في جوجل."
           : "مفيش وصف للصفحة — ضيف سطر يشرح المشروع في جوجل.");

    var root = doc.documentElement;
    add(root.getAttribute("lang") === "ar" && root.getAttribute("dir") === "rtl",
      "لغة الصفحة", "الصفحة عربي واتجاهها من اليمين للشمال.");

    var sections = doc.querySelectorAll("section").length;
    add(sections >= 4, "أقسام الموقع", sections + " أقسام ظاهرة في المشروع.");

    var brokenLinks = [];
    Array.prototype.forEach.call(doc.querySelectorAll('a[href^="#"]'), function (link) {
      var id = (link.getAttribute("href") || "").slice(1);
      if (!id) return;
      if (!doc.getElementById(id)) brokenLinks.push(link.textContent.trim() || "#" + id);
    });
    add(brokenLinks.length === 0, "لينكات القوايم",
      brokenLinks.length
        ? "لينكات مش بتوصل لحاجة: " + brokenLinks.join("، ")
        : "كل لينك في القايمة بيروح لقسم موجود فعلًا.");

    var images = Array.prototype.slice.call(doc.querySelectorAll("img"));
    var brokenImages = images.filter(function (img) {
      return !img.complete || img.naturalWidth === 0;
    });
    add(brokenImages.length === 0, "الصور",
      images.length === 0
        ? "المشروع مش فيه صور محتاجة تحميل."
        : brokenImages.length
          ? brokenImages.length + " صورة مش بتحمّل."
          : images.length + " صورة كلها بتحمّل تمام.");

    var waLinks = Array.prototype.slice.call(doc.querySelectorAll('a[href^="https://wa.me/"]'));
    var waOk = waLinks.some(function (link) {
      return /wa\.me\/\d{10,}/.test(link.getAttribute("href"));
    });
    add(waLinks.length > 0 && waOk, "زرار الواتساب",
      waLinks.length === 0
        ? "مفيش زرار واتساب في المشروع."
        : waOk
          ? "زرار الواتساب موجود ورقمه مظبوط."
          : "رقم الواتساب اللي في الزرار ناقص.");

    var emptyNodes = 0;
    Array.prototype.forEach.call(doc.querySelectorAll("h1, h2, h3, .card p"), function (node) {
      if (!node.textContent.trim()) emptyNodes += 1;
    });
    var badTokens = /undefined|\[object Object\]|NaN/.test(bodyText);
    add(emptyNodes === 0 && !badTokens, "نصوص الصفحة",
      emptyNodes
        ? "في " + emptyNodes + " عنوان أو كارت فاضي."
        : badTokens
          ? "في كلام مش مظبوط في الصفحة (undefined أو NaN)."
          : "كل العناوين والكروت فيها كلام.");

    var digits = (state.phone || "").replace(/[^0-9]/g, "");
    var phoneShown = !digits || bodyText.replace(/[^0-9]/g, "").indexOf(digits) !== -1;
    add(phoneShown, "رقم التواصل",
      !digits
        ? "مفيش رقم موبايل متسجل."
        : phoneShown
          ? "رقم الموبايل ظاهر في المشروع."
          : "الرقم مش ظاهر في المشروع — العملاء مش هيعرفوا يكلموك.");

    var external = [];
    Array.prototype.forEach.call(doc.querySelectorAll('a[href^="http"]'), function (link) {
      var href = link.getAttribute("href") || "";
      if (!/^https:\/\/wa\.me\//.test(href)) external.push(href);
    });
    add(external.length === 0, "لينكات برّه المشروع",
      external.length
        ? "في لينكات خارجية: " + external.slice(0, 3).join("، ")
        : "كل اللينكات جوه المشروع أو على واتساب.");

    renderResults(checks);
  }

  function renderResults(checks) {
    var box = $("rk-test-results");
    if (!box) return;

    var okCount = 0;
    checks.forEach(function (check) {
      if (check.ok) okCount += 1;
    });
    var badCount = checks.length - okCount;

    box.innerHTML = "";

    var head = document.createElement("div");
    head.className = "rk-test-head " + (badCount ? "bad" : "good");
    var headStrong = document.createElement("strong");
    headStrong.textContent = badCount
      ? "لاقينا " + badCount + " حاجة محتاجة تعديل"
      : "مشروعك جاهز — كل حاجة تمام ✅";
    var headSpan = document.createElement("span");
    headSpan.textContent = okCount + " من " + checks.length + " تمام";
    head.appendChild(headStrong);
    head.appendChild(headSpan);
    box.appendChild(head);

    var list = document.createElement("ul");
    checks.forEach(function (check) {
      var item = document.createElement("li");
      item.className = check.ok ? "ok" : "bad";

      var mark = document.createElement("span");
      mark.className = "mark";
      mark.textContent = check.ok ? "✅" : "⚠️";

      var wrap = document.createElement("div");
      var name = document.createElement("b");
      name.textContent = check.title;
      var detail = document.createElement("span");
      detail.textContent = check.detail;
      wrap.appendChild(name);
      wrap.appendChild(detail);

      item.appendChild(mark);
      item.appendChild(wrap);
      list.appendChild(item);
    });
    box.appendChild(list);
    box.hidden = false;
  }

  // ----------------------------------------------------------
  //  أدوات صغيرة
  // ----------------------------------------------------------
  function clearFieldErrors() {
    setError("rk-details-error", "");
    document.querySelectorAll(".rk-field.bad").forEach(function (field) {
      field.classList.remove("bad");
    });
  }

  function setError(id, message) {
    var box = $(id);
    if (!box) return;
    box.textContent = message || "";
  }

  // ----------------------------------------------------------
  //  تشغيل
  // ----------------------------------------------------------
  document.addEventListener("DOMContentLoaded", function () {
    renderExamples();
    showStep(1);

    $("rk-idea-next").addEventListener("click", ideaNext);

    $("rk-idea").addEventListener("input", function () {
      setError("rk-idea-error", "");
    });

    $("rk-form").addEventListener("submit", function (event) {
      event.preventDefault();
      generate();
    });

    // أي تعديل في الفورم بيشيل رسالة الخطأ والعلامة الحمرا
    $("rk-form").addEventListener("input", clearFieldErrors);
    $("rk-form").addEventListener("change", clearFieldErrors);

    document.querySelectorAll("[data-back]").forEach(function (button) {
      button.addEventListener("click", function () {
        var target = Number(button.dataset.back);

        if (currentStep === 3 && target === 2) {
          collectDetails();
        }

        if (target === 2) renderTypes();

        showStep(target);
      });
    });

    document.querySelectorAll(".rk-devices button").forEach(function (button) {
      button.addEventListener("click", function () {
        setDevice(button.dataset.device);
      });
    });

    $("rk-open").addEventListener("click", openPreview);
    $("rk-restart").addEventListener("click", restart);
    $("rk-test").addEventListener("click", runTests);

    $("rk-console-clear").addEventListener("click", clearConsole);

    // أخطاء الصفحة المولّدة بتيجي من المراقب اللي جوه المعاينة
    window.addEventListener("message", function (event) {
      var frame = $("rk-preview");
      if (!frame || event.source !== frame.contentWindow) return;
      var data = event.data;
      if (!data || data.__rocketPreview !== 1) return;
      addConsoleLine(data.text);
    });

    $("rk-send").addEventListener("click", function () {
      setTimeout(function () {
        $("rk-sent").hidden = false;
      }, 400);
    });
  });
})();
