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

    $("rk-result-name").textContent = state.name;
    $("rk-preview").srcdoc = html;

    $("rk-price-text").textContent = price.text || "بيتحدد بعد المراجعة";
    $("rk-price-note").textContent = price.note || "";
    $("rk-price-badge").textContent = price.text ? "السعر النهائي بعد الاتفاق" : "هنقولك السعر بعد المراجعة";

    // الزرار بيبني الرسالة من buildOrderMessage في rocket-engine.js
    $("rk-send").href = E.orderHref(state);
    $("rk-sent").hidden = true;

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(new Blob([html], { type: "text/html" }));

    showStep(4);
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

    $("rk-send").addEventListener("click", function () {
      setTimeout(function () {
        $("rk-sent").hidden = false;
      }, 400);
    });
  });
})();
