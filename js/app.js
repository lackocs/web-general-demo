(() => {
  document.documentElement.classList.remove("no-js");
  document.documentElement.classList.add("js");
  const EMAIL = "lackocs09@gmail.com";
  const params = new URLSearchParams(location.search);
  const state = {
    lang: params.get("lang") || localStorage.getItem("demo-lang") || "ca",
    sector: params.get("sector") || localStorage.getItem("demo-sector") || "salon",
    customName: params.get("name") || localStorage.getItem("demo-name") || "",
    filter: "all",
    answers: {}
  };
  if (!window.DEMO.ui[state.lang]) state.lang = "ca";
  if (!window.DEMO.sectors[state.sector]) state.sector = "salon";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const ui = () => window.DEMO.ui[state.lang];
  const sector = () => window.DEMO.sectors[state.sector];
  const t = (value) => (value && typeof value === "object" && (value.ca || value.es) ? value[state.lang] : value);

  function businessName() {
    return state.customName.trim() || t(sector().defaultName);
  }

  function mailHref(extra) {
    const name = businessName();
    const subject = `${ui().mailSubject} ${name}`;
    const body = extra || ui().mailBody.replace("Nom del negoci:", `Nom del negoci: ${name}`).replace("Nombre del negocio:", `Nombre del negocio: ${name}`);
    return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function applyI18n() {
    const dict = ui();
    document.documentElement.lang = state.lang;
    $$("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
    $$("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (dict[key]) el.setAttribute("placeholder", dict[key]);
    });
    $$("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      if (dict[key]) el.setAttribute("aria-label", dict[key]);
    });
    $$(".lang__btn").forEach((btn) => {
      const on = btn.dataset.lang === state.lang;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
  }

  function setTheme() {
    document.documentElement.setAttribute("data-theme", sector().theme);
    const colors = {
      salon: "#161114",
      reno: "#101214",
      clinic: "#f4f7f6",
      shop: "#f6f1ea"
    };
    $('meta[name="theme-color"]').setAttribute("content", colors[state.sector]);
  }

  function renderHero() {
    const s = sector();
    const name = businessName();
    $("#brand-mark").textContent = (name.trim()[0] || s.mark).toUpperCase();
    $("#brand-name").textContent = name;
    $("#brand-tag").textContent = t(s.tag);
    $("#footer-name").textContent = name;
    $("#hero-image").src = s.heroImage;
    $("#hero-image").alt = t(s.heroAlt);
    $("#hero-kicker").textContent = t(s.kicker);
    $("#hero-title").textContent = t(s.title);
    $("#hero-lead").textContent = t(s.lead);
    $("#hero-cta").textContent = t(s.cta);
    $("#header-cta").textContent = t(s.cta);
    $("#hero-cta").href = "#eina";
    $("#header-cta").href = "#eina";
    const secondary = $(".hero__actions .btn--ghost");
    secondary.textContent = t(s.secondary);
    $("#hero-meta").innerHTML = t(s.meta)
      .map((item) => `<div><small>${item.label}</small><strong>${item.value}</strong></div>`)
      .join("");
    document.title = `${name} · demo`;
  }

  function renderStrip() {
    $("#strip").innerHTML = t(sector().strip).map((item) => `<span>${item}</span>`).join("");
  }

  function renderServices() {
    const s = sector();
    $("#services-kicker").textContent = t(s.servicesKicker);
    $("#services-title").textContent = t(s.servicesTitle);
    $("#services-lead").textContent = t(s.servicesLead);
    const filters = t(s.filters);
    const filterBox = $("#service-filters");
    if (filters) {
      filterBox.hidden = false;
      filterBox.innerHTML = filters
        .map((f) => `<button type="button" class="filter-btn${state.filter === f.id ? " is-active" : ""}" data-filter="${f.id}">${f.label}</button>`)
        .join("");
    } else {
      filterBox.hidden = true;
      filterBox.innerHTML = "";
      state.filter = "all";
    }
    const items = t(s.services).filter((item) => state.filter === "all" || item.cat === state.filter);
    $("#service-grid").innerHTML = items
      .map(
        (item) => `
        <article class="card">
          <img src="${item.img}" alt="${item.title}" loading="lazy" width="1200" height="800">
          <div class="card__body">
            <h3>${item.title}</h3>
            <p>${item.text}</p>
          </div>
        </article>`
      )
      .join("");
  }

  function defaultAnswers() {
    const fields = t(sector().fields);
    const next = {};
    fields.forEach((field) => {
      next[field.id] = field.type === "choice" ? field.options[0] : "";
    });
    state.answers = next;
  }

  function renderTool() {
    const s = sector();
    $("#tool-kicker").textContent = t(s.toolKicker);
    $("#tool-title").textContent = t(s.toolTitle);
    $("#tool-lead").textContent = t(s.toolLead);
    $("#summary-title").textContent = t(s.summaryTitle);
    $("#summary-note").textContent = t(s.summaryNote);
    $("#summary-action").textContent = t(s.summaryAction);
    const fields = t(s.fields);
    $("#tool-panel").innerHTML = fields
      .map((field) => {
        if (field.type === "choice") {
          return `<div class="field"><span>${field.label}</span><div class="choices">${field.options
            .map(
              (opt) =>
                `<button type="button" class="choice${state.answers[field.id] === opt ? " is-active" : ""}" data-field="${field.id}" data-value="${opt}">${opt}</button>`
            )
            .join("")}</div></div>`;
        }
        return `<label class="field"><span>${field.label}</span><input type="text" data-field="${field.id}" maxlength="80" placeholder="${field.placeholder || ""}" value="${state.answers[field.id] || ""}"></label>`;
      })
      .join("");
    renderSummary();
  }

  function renderSummary() {
    const fields = t(sector().fields);
    $("#summary-list").innerHTML = fields
      .map((field) => {
        const value = state.answers[field.id] || "—";
        return `<div><dt>${field.label}</dt><dd>${value}</dd></div>`;
      })
      .join("");
  }

  function summaryText() {
    const fields = t(sector().fields);
    const lines = [
      businessName(),
      t(sector().tag),
      "",
      ...fields.map((field) => `${field.label}: ${state.answers[field.id] || "—"}`)
    ];
    return lines.join("\n");
  }

  function renderCompare() {
    const s = sector();
    $("#compare-kicker").textContent = t(s.compareKicker);
    $("#compare-title").textContent = t(s.compareTitle);
    $("#compare-lead").textContent = t(s.compareLead);
    $("#ba-before").src = s.compareBefore;
    $("#ba-after").src = s.compareAfter;
    $("#ba-before").onload = () => setCompare(Number($("#ba-range").value));
    $("#ba-after").onload = () => setCompare(Number($("#ba-range").value));
    $("#ba-before").alt = t(s.compareBeforeLabel);
    $("#ba-after").alt = t(s.compareAfterLabel);
    $("#ba-label-before").textContent = t(s.compareBeforeLabel);
    $("#ba-label-after").textContent = t(s.compareAfterLabel);
    setCompare(Number($("#ba-range").value));
  }

  function setCompare(value) {
    const pct = Math.max(0, Math.min(100, value));
    $("#ba-range").value = String(pct);
    $("#ba-before-wrap").style.width = `${pct}%`;
    $("#ba-handle").style.left = `${pct}%`;
    const box = $("#ba").getBoundingClientRect();
    $("#ba").style.setProperty("--ba-width", `${box.width}px`);
  }

  function renderGallery() {
    const s = sector();
    $("#gallery-kicker").textContent = t(s.galleryKicker);
    $("#gallery-title").textContent = t(s.galleryTitle);
    $("#gallery").innerHTML = t(s.gallery)
      .map(
        (item) => `
        <button type="button" data-full="${item.img}" data-caption="${item.caption}">
          <img src="${item.img}" alt="${item.caption}" loading="lazy" width="1200" height="800">
          <span>${item.caption}</span>
        </button>`
      )
      .join("");
  }

  function renderSteps() {
    const s = sector();
    $("#steps-kicker").textContent = t(s.stepsKicker);
    $("#steps-title").textContent = t(s.stepsTitle);
    $("#steps").innerHTML = t(s.steps)
      .map(
        (step, i) => `
        <li>
          <strong>0${i + 1}</strong>
          <h3>${step.title}</h3>
          <p>${step.text}</p>
        </li>`
      )
      .join("");
  }

  function renderFaq() {
    $("#faq-title").textContent = t(sector().faqTitle);
    $("#faq").innerHTML = t(sector().faq)
      .map((item) => `<details><summary>${item.q}</summary><p>${item.a}</p></details>`)
      .join("");
  }

  function minutes(hhmm) {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  }

  function isOpenNow(hours) {
    const now = new Date();
    const today = hours.find((row) => row.d === now.getDay());
    if (!today || !today.open.length) return false;
    const current = now.getHours() * 60 + now.getMinutes();
    return today.open.some(([start, end]) => {
      const a = minutes(start);
      const b = end === "00:00" ? 24 * 60 : minutes(end);
      return current >= a && current < b;
    });
  }

  function formatOpen(ranges) {
    if (!ranges.length) return ui().closed;
    return ranges.map(([a, b]) => `${a}–${b}`).join(" · ");
  }

  function renderVisit() {
    const s = sector();
    $("#visit-title").textContent = t(s.visitTitle);
    $("#visit-lead").textContent = t(s.visitLead);
    $("#visit-facts").innerHTML = t(s.facts)
      .map((item) => `<li><small>${item.label}</small><strong>${item.value}</strong></li>`)
      .join("");
    const open = isOpenNow(s.hours);
    $("#hours-status").textContent = open ? ui().openNow : ui().closedNow;
    const order = [1, 2, 3, 4, 5, 6, 0];
    $("#hours-table").innerHTML = order
      .map((d) => {
        const row = s.hours.find((item) => item.d === d);
        return `<tr><td>${ui().days[d]}</td><td>${formatOpen(row.open)}</td></tr>`;
      })
      .join("");
  }

  function renderOffer() {
    const href = mailHref();
    $("#offer-mail").href = href;
    $("#float-mail").href = href;
    $("#sheet-mail").href = href;
    $("#offer-mail").textContent = state.lang === "ca" ? `Escriure a ${EMAIL}` : `Escribir a ${EMAIL}`;
  }

  function renderAll(resetAnswers) {
    setTheme();
    applyI18n();
    if (resetAnswers) {
      state.filter = "all";
      defaultAnswers();
    }
    renderHero();
    renderStrip();
    renderServices();
    renderTool();
    renderCompare();
    renderGallery();
    renderSteps();
    renderFaq();
    renderVisit();
    renderOffer();
    $$(".sector-btn").forEach((btn) => {
      const on = btn.dataset.sector === state.sector;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", String(on));
    });
    observeReveals();
  }

  function toast(message) {
    const el = $("#toast");
    el.hidden = false;
    el.textContent = message;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => {
      el.hidden = true;
    }, 1800);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      toast(ui().copied);
    } catch {
      toast(text);
    }
  }

  function observeReveals() {
    const items = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach((el) => io.observe(el));
    setTimeout(() => items.forEach((el) => el.classList.add("is-in")), 1200);
  }

  function switchSector(next) {
    if (!window.DEMO.sectors[next] || next === state.sector) return;
    document.body.classList.add("is-switching");
    state.sector = next;
    localStorage.setItem("demo-sector", next);
    const url = new URL(location.href);
    url.searchParams.set("sector", next);
    history.replaceState({}, "", url);
    renderAll(true);
    setTimeout(() => document.body.classList.remove("is-switching"), 450);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function bind() {
    $$(".lang__btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lang = btn.dataset.lang;
        localStorage.setItem("demo-lang", state.lang);
        const url = new URL(location.href);
        url.searchParams.set("lang", state.lang);
        history.replaceState({}, "", url);
        renderAll(true);
      });
    });

    $$(".sector-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchSector(btn.dataset.sector));
    });

    $("#business-name").value = state.customName;
    $("#business-name").addEventListener("input", (event) => {
      state.customName = event.target.value;
      localStorage.setItem("demo-name", state.customName);
      const url = new URL(location.href);
      if (state.customName.trim()) url.searchParams.set("name", state.customName.trim());
      else url.searchParams.delete("name");
      history.replaceState({}, "", url);
      renderHero();
      renderOffer();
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
      const input = event.target.closest("input[data-field]");
      if (!input) return;
      state.answers[input.dataset.field] = input.value;
      renderSummary();
    });

    $("#summary-action").addEventListener("click", () => {
      $("#sheet-title").textContent = ui().sheetTitle;
      $("#sheet-lead").textContent = ui().sheetLead;
      $("#sheet-body").textContent = summaryText();
      $("#sheet-mail").href = mailHref(`${ui().mailBody}\n\n${summaryText()}`);
      $("#request-sheet").showModal();
    });

    $("#sheet-copy").addEventListener("click", () => copyText(summaryText()));
    $("#offer-copy").addEventListener("click", () => copyText(EMAIL));

    $("#ba-range").addEventListener("input", (event) => setCompare(Number(event.target.value)));
    window.addEventListener("resize", () => setCompare(Number($("#ba-range").value)));

    $("#gallery").addEventListener("click", (event) => {
      const btn = event.target.closest("button[data-full]");
      if (!btn) return;
      $("#lightbox-image").src = btn.dataset.full;
      $("#lightbox-image").alt = btn.dataset.caption;
      $("#lightbox-caption").textContent = btn.dataset.caption;
      $("#lightbox").showModal();
    });
    $("#lightbox-close").addEventListener("click", () => $("#lightbox").close());
    $("#lightbox").addEventListener("click", (event) => {
      if (event.target === $("#lightbox")) $("#lightbox").close();
    });

    const toggle = $("#nav-toggle");
    const nav = $("#site-nav");
    toggle.addEventListener("click", () => {
      const open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? ui().menuClose : ui().menuOpen);
    });
    nav.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });

    const chrome = $("#demo-chrome");
    const setChrome = () => {
      document.documentElement.style.setProperty("--chrome-h", `${chrome.offsetHeight}px`);
    };
    setChrome();
    window.addEventListener("resize", setChrome);
  }

  bind();
  renderAll(true);
})();
