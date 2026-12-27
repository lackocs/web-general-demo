(() => {
  const DEMO = window.DEMO;
  const params = new URLSearchParams(location.search);
  const allowed = ["general", "reno", "workshop", "clinic", "shop"];
  const looks = ["light", "dark", "vivid"];
  const requested = params.get("sector");
  const state = {
    lang: params.get("lang") || localStorage.getItem("demo-lang") || "ca",
    sector: allowed.includes(requested) ? requested : "general",
    customName: params.get("name") || localStorage.getItem("demo-name") || "",
    look: looks.includes(params.get("look")) ? params.get("look") : (localStorage.getItem("demo-look") || "light"),
    filter: "all",
    answers: {},
    heroIndex: 0,
    serviceIndex: 0
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    localStorage.setItem("demo-look", state.look);
    const url = new URL(location.href);
    url.searchParams.set("lang", state.lang);
    url.searchParams.set("sector", state.sector);
    url.searchParams.set("look", state.look);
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
    const colors = { light: "#f6f0e6", dark: "#1b3328", vivid: "#f8ead6" };
    $('meta[name="theme-color"]').setAttribute("content", colors[state.look] || "#f6f0e6");
  }

  function setLook(look) {
    if (!looks.includes(look)) return;
    state.look = look;
    document.documentElement.dataset.look = look;
    $$(".look-btn").forEach((btn) => {
      const on = btn.dataset.look === look;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
    persist();
    applyStaticCopy();
  }

  function syncNameInputs() {
    const value = state.customName;
    if ($("#business-name").value !== value) $("#business-name").value = value;
    if ($("#custom-name").value !== value) $("#custom-name").value = value;
  }

  function renderTitle(text) {
    const title = $("#hero-title");
    title.textContent = text;
    title.style.opacity = "1";
    title.style.color = "";
    const length = text.trim().length;
    title.dataset.length = length > 24 ? "long" : length > 14 ? "medium" : "short";
  }

  function heroShots() {
    const data = sector();
    return data.heroShots && data.heroShots.length ? data.heroShots : [data.heroImage];
  }

  function renderHeroMedia() {
    const shots = heroShots();
    const index = state.heroIndex % shots.length;
    const main = shots[index];
    const side = shots[(index + 1) % shots.length];
    const floating = shots[(index + 2) % shots.length];
    $("#hero-image").src = main;
    $("#hero-image").alt = sector().heroAlt[state.lang];
    $("#hero-side").src = side;
    $("#hero-float").src = floating;
    $("#preview-desktop img").src = main;
    $("#preview-phone img").src = side;
    const mockImage = $(".mock--new img");
    if (mockImage) mockImage.src = floating;
    $("#hero-dots").innerHTML = shots.map((_, i) => (
      `<button type="button" class="${i === index ? "is-active" : ""}" data-hero="${i}" aria-label="${i + 1}"></button>`
    )).join("");
  }

  function renderChrome() {
    const data = sector();
    const name = businessName();
    document.documentElement.dataset.theme = data.theme;
    document.documentElement.dataset.look = state.look;
    document.title = `${name} · ${t("demoTitle")}`;
    $("#brand-name").textContent = name;
    $("#brand-tag").textContent = data.tag[state.lang];
    $("#brand-mark").textContent = name.trim().charAt(0).toUpperCase() || data.mark || "N";
    $("#footer-name").textContent = name;
    $("#hero-kicker").textContent = data.kicker[state.lang];
    renderTitle(name);
    const tagline = $("#hero-tagline");
    tagline.textContent = data.tagline ? data.tagline[state.lang] : data.title[state.lang];
    $("#hero-lead").textContent = data.lead[state.lang].replaceAll("{name}", name);
    $("#hero-cta").textContent = t("heroCta");
    $("#hero-secondary").textContent = t("heroSecondary");
    $("#header-cta").textContent = t("headerCta");
    $("#preview-desk-name").textContent = name;
    $("#preview-phone-name").textContent = name;
    $("#preview-desk-tag").textContent = tagline.textContent;
    $("#mock-new-name").textContent = name;
    const open = isOpen();
    $("#hero-hours").textContent = open ? t("openNow") : t("closedNow");
    renderHeroMedia();
    const items = data.strip[state.lang];
    $("#strip").innerHTML = [...items, ...items].map((item) => `<span>${item}</span>`).join("");
    syncNameInputs();

    const banner = $("#example-banner");
    const isExample = state.sector !== "general";
    banner.hidden = !isExample;
    if (isExample) {
      $("#example-banner-text").textContent = t("exampleBanner").replaceAll("{sector}", data.exampleLabel[state.lang]);
    }
  }

  function currentServices() {
    const data = sector();
    const filters = data.filters && data.filters[state.lang];
    return data.services[state.lang].filter((item) => !filters || state.filter === "all" || item.cat === state.filter);
  }

  function renderFeaturedService() {
    const items = currentServices();
    if (!items.length) return;
    if (state.serviceIndex >= items.length) state.serviceIndex = 0;
    const item = items[state.serviceIndex];
    $("#service-feature-img").src = item.img;
    $("#service-feature-img").alt = item.title;
    $("#service-feature-title").textContent = item.title;
    $("#service-feature-text").textContent = item.text;
    $$("#service-grid .card").forEach((card, index) => {
      card.classList.toggle("is-active", index === state.serviceIndex);
    });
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
    const items = currentServices();
    $("#service-grid").innerHTML = items.map((item, index) => `
      <button type="button" class="card${index === state.serviceIndex ? " is-active" : ""}" data-service="${index}">
        <img src="${item.img}" alt="" width="400" height="400" loading="lazy">
        <div class="card__body">
          <h3>${item.title}</h3>
          <p>${item.text}</p>
        </div>
      </button>
    `).join("");
    renderFeaturedService();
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

  function renderGallery() {
    const data = sector();
    $("#gallery-kicker").textContent = data.galleryKicker[state.lang];
    $("#gallery-title").textContent = data.galleryTitle[state.lang];
    $("#gallery").innerHTML = data.gallery[state.lang].map((item, index) => `
      <button type="button" data-index="${index}">
        <img src="${item.img}" alt="${item.caption}" width="1200" height="800" loading="lazy">
        <span>${item.caption}</span>
      </button>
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

  function renderExamples() {
    $("#example-grid").innerHTML = DEMO.examples.map((item) => `
      <article class="example-card reveal">
        <img src="${item.img}" alt="${item.title[state.lang]}" width="1200" height="800" loading="lazy">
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
    renderFaq();
    renderVisit();
    renderExamples();
    persist();
    measureHeader();
    revealVisible();
    observeReveals();
  }

  function measureHeader() {
    const header = $("#site-header");
    document.documentElement.style.setProperty("--header-h", `${header.offsetHeight}px`);
  }

  function setSector(id) {
    if (!allowed.includes(id) || id === state.sector) return;
    state.sector = id;
    state.filter = "all";
    state.serviceIndex = 0;
    state.heroIndex = 0;
    state.answers = defaultAnswers();
    renderAll();
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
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
    return [
      `${t("summaryName")}: ${businessName()}`,
      ...fields.map((field) => `${field.label}: ${labelFor(field.id, state.answers[field.id])}`),
      t("demoDisclaimer")
    ].join("\n");
  }

  function setSiteCompare(value) {
    const pct = Math.max(0, Math.min(100, Number(value)));
    $("#site-ba-range").value = String(pct);
    $("#site-before").style.width = `${pct}%`;
    $("#site-ba-handle").style.left = `${pct}%`;
    const caption = document.querySelector(".mock--new div");
    if (caption) {
      caption.style.left = `${Math.min(Math.max(pct + 3, 4), 72)}%`;
      caption.style.opacity = pct > 86 ? "0" : "1";
    }
  }

  function onNameInput(value) {
    state.customName = value;
    renderChrome();
    renderSummary();
    applyStaticCopy();
    persist();
  }

  function bind() {
    $$(".lang__btn").forEach((btn) => btn.addEventListener("click", () => setLang(btn.dataset.lang)));
    $("#business-name").addEventListener("input", (event) => onNameInput(event.target.value));
    $("#custom-name").addEventListener("input", (event) => onNameInput(event.target.value));
    $$(".look-btn").forEach((btn) => btn.addEventListener("click", () => setLook(btn.dataset.look)));
    $("#example-reset").addEventListener("click", () => setSector("general"));
    $("#example-grid").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-sector]");
      if (btn) setSector(btn.dataset.sector);
    });
    $("#service-filters").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-filter]");
      if (!btn) return;
      state.filter = btn.dataset.filter;
      state.serviceIndex = 0;
      renderServices();
    });
    $("#service-grid").addEventListener("click", (event) => {
      const card = event.target.closest("[data-service]");
      if (!card) return;
      state.serviceIndex = Number(card.dataset.service);
      renderFeaturedService();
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
    $("#site-ba-range").addEventListener("input", (event) => setSiteCompare(event.target.value));
    $("#hero-dots").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-hero]");
      if (!btn) return;
      state.heroIndex = Number(btn.dataset.hero);
      renderHeroMedia();
    });
    window.addEventListener("resize", measureHeader);

    if (!reduceMotion) {
      const stage = $("#hero-stage");
      stage.addEventListener("pointermove", (event) => {
        const rect = stage.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 18;
        document.documentElement.style.setProperty("--hero-shift", `${x}px`);
      });
      window.addEventListener("scroll", () => {
        const y = Math.min(window.scrollY, 400);
        $("#hero-image").style.transform = `scale(1.08) translate3d(0, ${y * 0.12}px, 0)`;
      }, { passive: true });
      setInterval(() => {
        if (document.hidden) return;
        state.heroIndex = (state.heroIndex + 1) % heroShots().length;
        renderHeroMedia();
      }, 5200);
    }

    const offerFloat = $("#offer-float");
    const salesSections = [$("#personalitza"), $("#abans"), $("#inclou"), $("#oferta")];
    const overlaps = (a, b) => !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
    const updateFloat = () => {
      const hero = $("#inici").getBoundingClientRect();
      const heroCovers = window.innerWidth < 860 && hero.bottom > window.innerHeight * 0.55;
      const visible = salesSections.some((section) => {
        const rect = section.getBoundingClientRect();
        return rect.top < window.innerHeight * 0.72 && rect.bottom > window.innerHeight * 0.28;
      });
      offerFloat.classList.remove("is-hidden");
      const floatRect = offerFloat.getBoundingClientRect();
      const hitsContent = ["#hero-dots", ".photo-note", "#galeria .gallery", "#serveis .service-stage", "#serveis .card-grid"].some((sel) => {
        const el = $(sel);
        return el && overlaps(floatRect, el.getBoundingClientRect());
      });
      offerFloat.classList.toggle("is-hidden", visible || heroCovers || hitsContent);
    };
    window.addEventListener("scroll", updateFloat, { passive: true });
    window.addEventListener("resize", updateFloat);
    updateFloat();
  }

  function revealVisible() {
    $$(".reveal, .gallery, .service-stage, .example-card").forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94 && rect.bottom > 48) {
        el.classList.add("is-in");
      }
    });
  }

  function observeReveals() {
    if (!observeReveals.io) {
      observeReveals.io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-in");
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });
    }
    $$(".reveal, .gallery, .service-stage, .example-card").forEach((el) => observeReveals.io.observe(el));
  }

  document.documentElement.classList.remove("no-js");
  document.documentElement.classList.add("js");
  if (state.lang !== "ca" && state.lang !== "es") state.lang = "ca";
  if (!DEMO.sectors[state.sector]) state.sector = "general";
    if (!looks.includes(state.look)) state.look = "light";
  state.answers = defaultAnswers();
  setLook(state.look);
  bind();
  renderAll();
  setSiteCompare(48);
})();
