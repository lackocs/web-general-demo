(() => {
  const DEMO = window.DEMO;
  const params = new URLSearchParams(location.search);
  const allowed = ["general", "reno", "workshop", "clinic", "shop"];
  const requested = params.get("sector");
  const state = {
    lang: params.get("lang") || localStorage.getItem("demo-lang") || "ca",
    sector: allowed.includes(requested) ? requested : "general",
    customName: params.get("name") || localStorage.getItem("demo-name") || "",
    filter: "all",
    answers: {}
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  function t(key) {
    return DEMO.ui[state.lang][key] || key;
  }

  function sector() {
    return DEMO.sectors[state.sector];
  }

  function businessName() {
    return state.customName.trim() || sector().defaultName[state.lang];
  }

  function toast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { el.hidden = true; }, 2200);
  }

  function persist() {
    localStorage.setItem("demo-lang", state.lang);
    localStorage.setItem("demo-name", state.customName);
    const url = new URL(location.href);
    url.searchParams.set("lang", state.lang);
    url.searchParams.set("sector", state.sector);
    if (state.customName.trim()) url.searchParams.set("name", state.customName.trim());
    else url.searchParams.delete("name");
    history.replaceState(null, "", url);
  }

  function applyStaticCopy() {
    document.documentElement.lang = state.lang;
    $$("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    $$("[data-i18n-placeholder]").forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    $$("[data-i18n-aria]").forEach((el) => {
      el.setAttribute("aria-label", t(el.dataset.i18nAria));
    });
    $$(".lang__btn").forEach((btn) => {
      const on = btn.dataset.lang === state.lang;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
    $("#site-nav").setAttribute("aria-label", t("navLabel"));
    const mail = `mailto:lackocs09@gmail.com?subject=${encodeURIComponent(`${t("mailSubject")} ${businessName()}`)}&body=${encodeURIComponent(t("mailBody").replace("Nom del negoci:", `Nom del negoci: ${businessName()}`).replace("Nombre del negocio:", `Nombre del negocio: ${businessName()}`))}`;
    $("#offer-mail").href = mail;
    $("#float-mail").href = mail;
    $("#sheet-mail").href = mail;
    $("#offer-mail").textContent = t("offerMail");
    $("#sheet-title").textContent = t("sheetTitle");
    $("#sheet-lead").textContent = t("sheetLead");
    $("#sheet-copy").textContent = t("copySummary");
    $("#sheet-mail").textContent = t("requestWeb");
    const colors = {
      general: "#f4efe6",
      reno: "#f3efe6",
      workshop: "#f2f0eb",
      clinic: "#f3f6f5",
      shop: "#f7f2ec"
    };
    $('meta[name="theme-color"]').setAttribute("content", colors[state.sector] || "#f4efe6");
  }

  function renderChrome() {
    const data = sector();
    const name = businessName();
    document.documentElement.dataset.theme = data.theme;
    document.title = `${name} · ${t("demoTitle")}`;
    $("#brand-name").textContent = name;
    $("#brand-tag").textContent = data.tag[state.lang];
    $("#brand-mark").textContent = name.trim().charAt(0).toUpperCase() || data.mark || "N";
    $("#footer-name").textContent = name;
    $("#hero-kicker").textContent = data.kicker[state.lang];
    $("#hero-title").textContent = data.title[state.lang];
    const tagline = $("#hero-tagline");
    if (tagline) {
      tagline.textContent = data.tagline ? data.tagline[state.lang] : "";
      tagline.hidden = !tagline.textContent;
    }
    $("#hero-lead").textContent = data.lead[state.lang].replaceAll("{name}", name);
    $("#hero-cta").textContent = data.cta[state.lang];
    $("#hero-secondary").textContent = data.secondary[state.lang];
    $("#header-cta").textContent = data.cta[state.lang];
    const hero = $("#hero-image");
    hero.src = data.heroImage;
    hero.alt = data.heroAlt[state.lang];
    $("#hero-meta").innerHTML = data.meta[state.lang].map((item) => (
      `<div><small>${item.label}</small><strong>${item.value.replaceAll("{name}", name)}</strong></div>`
    )).join("");
    $("#strip").innerHTML = data.strip[state.lang].map((item) => `<span>${item}</span>`).join("");

    const banner = $("#example-banner");
    const isExample = state.sector !== "general";
    banner.hidden = !isExample;
    if (isExample) {
      $("#example-banner-text").textContent = t("exampleBanner").replaceAll("{sector}", data.exampleLabel[state.lang]);
    }
  }

  function renderServices() {
    const data = sector();
    $("#services-kicker").textContent = data.servicesKicker[state.lang];
    $("#services-title").textContent = data.servicesTitle[state.lang];
    $("#services-lead").textContent = data.servicesLead[state.lang];
    const filters = data.filters && data.filters[state.lang];
    const filterBox = $("#service-filters");
    if (filters && filters.length > 1) {
      filterBox.hidden = false;
      filterBox.innerHTML = filters.map((item) => (
        `<button type="button" class="filter-btn${state.filter === item.id ? " is-active" : ""}" data-filter="${item.id}">${item.label}</button>`
      )).join("");
    } else {
      filterBox.hidden = true;
      filterBox.innerHTML = "";
      state.filter = "all";
    }
    const items = data.services[state.lang].filter((item) => !filters || state.filter === "all" || item.cat === state.filter);
    $("#service-grid").innerHTML = items.map((item) => `
      <article class="card">
        <img src="${item.img}" alt="${item.title}" width="1200" height="800">
        <div class="card__body">
          <h3>${item.title}</h3>
          <p>${item.text}</p>
        </div>
      </article>
    `).join("");
  }

  function defaultAnswers() {
    const fields = sector().fields[state.lang];
    const answers = {};
    fields.forEach((field) => {
      answers[field.id] = field.type === "text" ? "" : field.options[0];
    });
    return answers;
  }

  function remapAnswers(prevLang) {
    const oldFields = sector().fields[prevLang] || [];
    const newFields = sector().fields[state.lang];
    const next = defaultAnswers();
    newFields.forEach((field) => {
      const old = oldFields.find((item) => item.id === field.id);
      if (!old) return;
      if (field.type === "text") {
        next[field.id] = state.answers[field.id] || "";
        return;
      }
      const idx = old.options.indexOf(state.answers[field.id]);
      if (idx >= 0 && field.options[idx]) next[field.id] = field.options[idx];
    });
    state.answers = next;
  }

  function renderTool() {
    const data = sector();
    $("#tool-kicker").textContent = data.toolKicker[state.lang];
    $("#tool-title").textContent = data.toolTitle[state.lang];
    $("#tool-lead").textContent = data.toolLead[state.lang];
    $("#summary-title").textContent = data.summaryTitle[state.lang];
    $("#summary-note").textContent = data.summaryNote[state.lang];
    $("#summary-action").textContent = data.summaryAction[state.lang];
    $("#tool-panel").innerHTML = data.fields[state.lang].map((field) => {
      if (field.type === "text") {
        return `<label class="field"><span>${field.label}</span><input type="text" data-field="${field.id}" maxlength="60" placeholder="${field.placeholder}" value="${state.answers[field.id] || ""}"></label>`;
      }
      return `<div class="field"><span>${field.label}</span><div class="choices">${field.options.map((opt) => (
        `<button type="button" class="choice${state.answers[field.id] === opt ? " is-active" : ""}" data-field="${field.id}" data-value="${opt}">${opt}</button>`
      )).join("")}</div></div>`;
    }).join("");
    renderSummary();
    renderCompare();
  }

  function labelFor(fieldId, value) {
    const field = sector().fields[state.lang].find((item) => item.id === fieldId);
    if (!field) return value;
    if (field.type === "text") return value || field.placeholder;
    return value;
  }

  function renderSummary() {
    const fields = sector().fields[state.lang];
    $("#summary-list").innerHTML = fields.map((field) => (
      `<div><dt>${field.label}</dt><dd>${labelFor(field.id, state.answers[field.id])}</dd></div>`
    )).join("") + `<div><dt>${t("summaryName")}</dt><dd>${businessName()}</dd></div>`;
  }

  function renderCompare() {
    const data = sector();
    $("#compare-kicker").textContent = data.compareKicker[state.lang];
    $("#compare-title").textContent = data.compareTitle[state.lang];
    $("#compare-lead").textContent = data.compareLead[state.lang];
    $("#ba-before").src = data.compareBefore;
    $("#ba-after").src = data.compareAfter;
    $("#ba-before").alt = data.compareBeforeLabel[state.lang];
    $("#ba-after").alt = data.compareAfterLabel[state.lang];
    $("#ba-label-before").textContent = data.compareBeforeLabel[state.lang];
    $("#ba-label-after").textContent = data.compareAfterLabel[state.lang];
  }

  function renderGallery() {
    const data = sector();
    $("#gallery-kicker").textContent = data.galleryKicker[state.lang];
    $("#gallery-title").textContent = data.galleryTitle[state.lang];
    $("#gallery").innerHTML = data.gallery[state.lang].map((item, index) => `
      <button type="button" data-index="${index}">
        <img src="${item.img}" alt="${item.caption}" width="1200" height="800">
        <span>${item.caption}</span>
      </button>
    `).join("");
  }

  function renderSteps() {
    const data = sector();
    $("#steps-kicker").textContent = data.stepsKicker[state.lang];
    $("#steps-title").textContent = data.stepsTitle[state.lang];
    $("#steps").innerHTML = data.steps[state.lang].map((item, index) => `
      <li>
        <strong>0${index + 1}</strong>
        <h3>${item.title}</h3>
        <p>${item.text}</p>
      </li>
    `).join("");
  }

  function renderFaq() {
    const data = sector();
    $("#faq-title").textContent = data.faqTitle[state.lang];
    $("#faq").innerHTML = data.faq[state.lang].map((item) => `
      <details>
        <summary>${item.q}</summary>
        <p>${item.a}</p>
      </details>
    `).join("");
  }

  function barcelonaNow() {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Madrid",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date());
    const map = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    const days = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 0 };
    return {
      day: days[map.weekday],
      minutes: Number(map.hour) * 60 + Number(map.minute)
    };
  }

  function toMinutes(value) {
    const [h, m] = value.split(":").map(Number);
    return h * 60 + m;
  }

  function hoursFor(day) {
    const row = sector().hours.find((item) => item.d === day);
    return row ? row.open : [];
  }

  function isOpen() {
    const now = barcelonaNow();
    return hoursFor(now.day).some(([start, end]) => now.minutes >= toMinutes(start) && now.minutes < toMinutes(end));
  }

  function renderVisit() {
    const data = sector();
    $("#visit-title").textContent = data.visitTitle[state.lang];
    $("#visit-lead").textContent = data.visitLead[state.lang];
    $("#visit-facts").innerHTML = data.facts[state.lang].map((item) => (
      `<li><small>${item.label}</small>${item.value}</li>`
    )).join("");
    $("#hours-status").textContent = isOpen() ? t("openNow") : t("closedNow");
    const days = t("days");
    $("#hours-table").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((day) => {
      const shifts = hoursFor(day);
      const label = shifts.length ? shifts.map(([a, b]) => `${a}–${b}`).join(" · ") : t("closed");
      return `<tr><td>${days[day]}</td><td>${label}</td></tr>`;
    }).join("");
  }

  function renderExamples() {
    $("#example-grid").innerHTML = DEMO.examples.map((item) => `
      <article class="example-card">
        <img src="${item.img}" alt="${item.title[state.lang]}" width="1200" height="800">
        <div class="example-card__body">
          <h3>${item.title[state.lang]}</h3>
          <p>${item.text[state.lang]}</p>
          <button type="button" data-sector="${item.id}">${t("seeExample")}</button>
        </div>
      </article>
    `).join("");
  }

  function renderAll() {
    applyStaticCopy();
    renderChrome();
    renderServices();
    renderTool();
    renderGallery();
    renderSteps();
    renderFaq();
    renderVisit();
    renderExamples();
    persist();
    measureHeader();
    revealVisible();
  }

  function measureHeader() {
    const header = $("#site-header");
    document.documentElement.style.setProperty("--header-h", `${header.offsetHeight}px`);
  }

  function setSector(id) {
    if (!allowed.includes(id) || id === state.sector) return;
    document.body.classList.add("is-switching");
    state.sector = id;
    state.filter = "all";
    state.answers = defaultAnswers();
    renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => document.body.classList.remove("is-switching"), 450);
  }

  function setLang(lang) {
    if (lang === state.lang) return;
    const prev = state.lang;
    state.lang = lang;
    remapAnswers(prev);
    renderAll();
  }

  function summaryText() {
    const fields = sector().fields[state.lang];
    const lines = [
      `${t("summaryName")}: ${businessName()}`,
      ...fields.map((field) => `${field.label}: ${labelFor(field.id, state.answers[field.id])}`),
      t("demoDisclaimer")
    ];
    return lines.join("\n");
  }

  function setCompare(value) {
    const pct = Math.max(0, Math.min(100, Number(value)));
    $("#ba-range").value = String(pct);
    $("#ba-before-wrap").style.width = `${pct}%`;
    $("#ba-handle").style.left = `${pct}%`;
    const box = $("#ba").getBoundingClientRect();
    $("#ba-before").style.setProperty("--ba-width", `${box.width}px`);
  }

  function bind() {
    $$(".lang__btn").forEach((btn) => btn.addEventListener("click", () => setLang(btn.dataset.lang)));
    $("#business-name").addEventListener("input", (event) => {
      state.customName = event.target.value;
      renderChrome();
      renderSummary();
      applyStaticCopy();
      persist();
    });
    $("#example-reset").addEventListener("click", () => setSector("general"));
    $("#example-grid").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-sector]");
      if (btn) setSector(btn.dataset.sector);
    });
    $("#service-filters").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-filter]");
      if (!btn) return;
      state.filter = btn.dataset.filter;
      renderServices();
    });
    $("#tool-panel").addEventListener("click", (event) => {
      const btn = event.target.closest(".choice");
      if (!btn) return;
      state.answers[btn.dataset.field] = btn.dataset.value;
      renderTool();
    });
    $("#tool-panel").addEventListener("input", (event) => {
      const input = event.target.closest("[data-field]");
      if (!input || input.tagName !== "INPUT") return;
      state.answers[input.dataset.field] = input.value;
      renderSummary();
    });
    $("#summary-action").addEventListener("click", () => {
      $("#sheet-body").textContent = summaryText();
      $("#request-sheet").showModal();
    });
    $("#sheet-copy").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(summaryText());
        toast(t("copied"));
      } catch {
        toast(t("copyFail"));
      }
    });
    $("#offer-copy").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("lackocs09@gmail.com");
        toast(t("copiedEmail"));
      } catch {
        toast(t("copyFail"));
      }
    });
    $("#nav-toggle").addEventListener("click", () => {
      const nav = $("#site-nav");
      const open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      $("#nav-toggle").setAttribute("aria-expanded", String(open));
    });
    $("#site-nav").addEventListener("click", () => {
      $("#site-nav").classList.remove("is-open");
      $("#nav-toggle").setAttribute("aria-expanded", "false");
    });
    $("#gallery").addEventListener("click", (event) => {
      const btn = event.target.closest("button");
      if (!btn) return;
      const item = sector().gallery[state.lang][Number(btn.dataset.index)];
      $("#lightbox-image").src = item.img;
      $("#lightbox-image").alt = item.caption;
      $("#lightbox-caption").textContent = item.caption;
      $("#lightbox").showModal();
    });
    $("#lightbox-close").addEventListener("click", () => $("#lightbox").close());
    $("#lightbox").addEventListener("click", (event) => {
      if (event.target === $("#lightbox")) $("#lightbox").close();
    });
    $("#ba-range").addEventListener("input", (event) => setCompare(event.target.value));
    window.addEventListener("resize", () => {
      setCompare($("#ba-range").value);
      measureHeader();
    });

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("is-in");
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach((el) => io.observe(el));
    revealVisible();
    window.addEventListener("scroll", revealVisible, { passive: true });

    const offerFloat = $("#offer-float");
    const salesSections = [$("#inclou"), $("#oferta")];
    const floatIo = new IntersectionObserver(() => {
      const visible = salesSections.some((section) => {
        const rect = section.getBoundingClientRect();
        return rect.top < window.innerHeight * 0.72 && rect.bottom > window.innerHeight * 0.28;
      });
      offerFloat.classList.toggle("is-hidden", visible);
    }, { threshold: [0, 0.15, 0.35, 0.6] });
    salesSections.forEach((section) => floatIo.observe(section));
    window.addEventListener("scroll", () => {
      const visible = salesSections.some((section) => {
        const rect = section.getBoundingClientRect();
        return rect.top < window.innerHeight * 0.72 && rect.bottom > window.innerHeight * 0.28;
      });
      offerFloat.classList.toggle("is-hidden", visible);
    }, { passive: true });
  }

  function revealVisible() {
    $$(".reveal").forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94 && rect.bottom > 48) {
        el.classList.add("is-in");
      }
    });
  }

  document.documentElement.classList.remove("no-js");
  document.documentElement.classList.add("js");
  if (state.lang !== "ca" && state.lang !== "es") state.lang = "ca";
  if (!DEMO.sectors[state.sector]) state.sector = "general";
  state.answers = defaultAnswers();
  $("#business-name").value = state.customName;
  bind();
  renderAll();
  setCompare(52);
})();
