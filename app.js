import {
  CHANNEL_HANDLES,
  computeDecantBag,
  computeFacetCounts,
  extractOriginalHouse,
  filterAndSortDecants,
  formatEuro,
  getChannelUrl,
  getLocalizedField,
  getMinDecantPrice,
  resolveInspiredAction,
  resolveModalCloseMode,
} from "./catalog-utils.js";
import {
  ACCORD_KEYS,
  I18N,
  detectLang,
  esc,
  loadBag,
  loadDelivery,
  saveBag,
  saveDelivery,
  saveLang,
} from "./i18n.js";
import { mountSharedOverlays } from "./shared-drawer.js";

function readFiltersFromUrl() {
  const p = new URLSearchParams(window.location.search);
  const validSorts = new Set(["popular", "rating", "dna", "brand", "newest", "name"]);
  return {
    section: p.get("tab") === "bundles" ? "bundles" : "catalog",
    query: p.get("q") || "",
    weather: ["warm", "cool"].includes(p.get("weather")) ? p.get("weather") : "all",
    accord: ACCORD_KEYS.includes(p.get("accord")) ? p.get("accord") : "all",
    dnaHouse: p.get("dna") || "all",
    brand: p.get("brand") || "all",
    sort: validSorts.has(p.get("sort")) ? p.get("sort") : "popular",
    scent: p.get("scent") || "",
  };
}

const initialUrl = readFiltersFromUrl();

const state = {
  items: [],
  assetPrefix: "",
  lang: detectLang(),
  section: initialUrl.section,
  query: initialUrl.query,
  weather: initialUrl.weather,
  accord: initialUrl.accord,
  dnaHouse: initialUrl.dnaHouse,
  brand: initialUrl.brand,
  sort: initialUrl.sort,
  delivery: loadDelivery(),
  bag: loadBag(),
  loadError: false,
  activeScentId: "",
  modalPushedHistory: false,
};

function buildUrl() {
  const url = new URL(window.location.href);
  const setOrDel = (k, v, def = "") => {
    if (!v || v === def) url.searchParams.delete(k);
    else url.searchParams.set(k, v);
  };
  url.searchParams.set("lang", state.lang);
  setOrDel("tab", state.section, "catalog");
  setOrDel("q", state.query.trim(), "");
  setOrDel("weather", state.weather, "all");
  setOrDel("accord", state.accord, "all");
  setOrDel("dna", state.dnaHouse, "all");
  setOrDel("brand", state.brand, "all");
  setOrDel("sort", state.sort, "popular");
  setOrDel("scent", state.activeScentId, "");
  return url;
}

function syncUrl(push = false) {
  const url = buildUrl();
  const snapshot = { scent: state.activeScentId, pushed: push };
  if (push) window.history.pushState(snapshot, "", url);
  else window.history.replaceState(snapshot, "", url);
}

const overlays = mountSharedOverlays(
  () => state,
  (action) => {
    if (action.type === "qty") {
      adjustBagQty(action.id, action.variant, action.delta, Boolean(action.fromModal));
      return;
    } else if (action.type === "delivery") {
      state.delivery = action.delivery;
      saveDelivery(state.delivery);
      return;
    } else if (action.type === "clearBag") {
      state.bag = [];
      saveBag(state.bag);
      renderBagButton();
      renderGrid();
      return;
    } else if (action.type === "restoreBag") {
      state.bag = action.bag || [];
      saveBag(state.bag);
      renderBagButton();
      renderGrid();
      return;
    } else if (action.type === "applyNoteFromModal") {
      state.activeScentId = "";
      state.modalPushedHistory = false;
      setSection("catalog");
      state.weather = "all";
      state.accord = "all";
      state.dnaHouse = "all";
      state.brand = "all";
      syncSearchInputs(action.note);
      // Replace the modal ?scent= entry with the filtered view so Back cleanly returns to pre-modal state!
      syncUrl(false);
      renderSidebar();
      renderGrid();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    } else if (action.type === "applyInspiredFromModal") {
      state.activeScentId = "";
      state.modalPushedHistory = false;
      setSection("catalog");
      state.weather = "all";
      state.accord = "all";
      state.brand = "all";
      if (action.mode === "dnaHouse") {
        syncSearchInputs("");
        state.dnaHouse = action.value;
      } else {
        state.dnaHouse = "all";
        syncSearchInputs(action.value);
      }
      syncUrl(false);
      renderSidebar();
      renderGrid();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    } else if (action.type === "modalOpened") {
      state.activeScentId = action.id;
      if (action.isDirect) {
        state.modalPushedHistory = false;
        syncUrl(false);
      } else {
        state.modalPushedHistory = true;
        syncUrl(true);
      }
      return;
    } else if (action.type === "modalClosed") {
      const mode = resolveModalCloseMode({ pushedBySite: state.modalPushedHistory });
      state.activeScentId = "";
      state.modalPushedHistory = false;
      if (mode === "back") {
        window.history.back();
      } else {
        syncUrl(false);
      }
      return;
    } else if (action.type === "scrollToHowTo") {
      scrollToHowTo();
      return;
    }
  },
);

function scrollToHowTo() {
  if (state.section !== "catalog") {
    setSection("catalog");
    syncUrl(false);
  }
  const target = document.getElementById("howToOrder");
  if (target) target.scrollIntoView({ behavior: "smooth" });
}

function d() {
  return I18N[state.lang] || I18N.en;
}

function adjustBagQty(id, variant, delta, fromModal = false) {
  const existing = state.bag.find((b) => b.id === id && b.variant === variant);
  if (existing) {
    existing.qty += delta;
    if (existing.qty <= 0) {
      state.bag = state.bag.filter((b) => !(b.id === id && b.variant === variant));
    }
  } else if (delta > 0) {
    state.bag.push({ id, variant, qty: delta });
  }
  saveBag(state.bag);
  renderBagButton();
  updateCardActionsInPlace(id, variant, !fromModal);
}

function buildCardActionsHtml(item) {
  const dict = d();
  const variants = [
    ["2ml", 2, item.prices?.["2ml"] ?? 1],
    ["5ml", 5, item.prices?.["5ml"] ?? 2],
  ];
  return variants
    .map(([vKey, ml, price]) => {
      const entry = state.bag.find((b) => b.id === item.id && b.variant === vKey);
      if (entry) {
        return `
          <div class="pick-stepper" data-var-box="${vKey}">
            <button type="button" class="step-btn" data-step="${esc(item.id)}" data-var="${vKey}" data-delta="-1" aria-label="${esc(dict.ariaDecrease)}">−</button>
            <span class="step-val mono" title="${esc(dict.ml(ml))}">${entry.qty}</span>
            <button type="button" class="step-btn" data-step="${esc(item.id)}" data-var="${vKey}" data-delta="1" aria-label="${esc(dict.ariaIncrease)}">+</button>
          </div>`;
      }
      return `
        <button type="button" class="pick-btn mono" data-pick="${esc(item.id)}" data-var="${vKey}">
          <span><span class="pick-plus">+</span> ${esc(dict.ml(ml))}</span>
          <span>${esc(formatEuro(price, state.lang))}</span>
        </button>`;
    })
    .join("");
}

/** Update ONLY the clicked card's action buttons; restore focus only when triggered from the grid (never steal focus from open modal!). */
function updateCardActionsInPlace(id, variant, restoreFocus = true) {
  const item = state.items.find((i) => i.id === id);
  const card = document.querySelector(`.card[data-card-id="${CSS.escape(id)}"]`);
  if (!item || !card) return;
  const actionsEl = card.querySelector(".card-actions");
  if (!actionsEl) return;
  actionsEl.innerHTML = buildCardActionsHtml(item);
  if (restoreFocus && !overlays.isAnyOpen()) {
    const entry = state.bag.find((b) => b.id === id && b.variant === variant);
    const focusTarget = entry
      ? actionsEl.querySelector(`.step-btn[data-var="${variant}"][data-delta="1"]`)
      : actionsEl.querySelector(`.pick-btn[data-var="${variant}"]`);
    if (focusTarget) focusTarget.focus();
  }
}

function getDnaHouseRows(dnaCounts) {
  const allCounts = new Map();
  for (const item of state.items) {
    const h = extractOriginalHouse(getLocalizedField(item.inspired_by, state.lang));
    allCounts.set(h, (allCounts.get(h) || 0) + 1);
  }
  const named = [...allCounts.entries()]
    .filter(([k, c]) => k !== "original" && k !== "other" && c >= 2)
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => [k, dnaCounts[k] || 0]);
  const rows = [["all", dnaCounts.all || 0], ...named];
  if (allCounts.get("other")) rows.push(["other", dnaCounts.other || 0]);
  if (allCounts.get("original")) rows.push(["original", dnaCounts.original || 0]);
  return rows;
}

function getDynamicHeading() {
  const dict = d();
  if (state.dnaHouse !== "all") {
    if (state.dnaHouse === "other") return dict.otherNiche;
    if (state.dnaHouse === "original") return dict.originalScents;
    return state.dnaHouse;
  }
  if (state.brand !== "all") return state.brand;
  if (state.accord !== "all") return dict.accords[state.accord];
  if (state.weather === "warm") return dict.weatherWarm;
  if (state.weather === "cool") return dict.weatherCool;
  return dict.pageTitle;
}

function setSection(section) {
  state.section = section === "bundles" ? "bundles" : "catalog";
  document.getElementById("catalogSection").hidden = state.section !== "catalog";
  document.getElementById("bundlesSection").hidden = state.section !== "bundles";

  document.querySelectorAll(".nav-tab").forEach((btn) => {
    const active = btn.dataset.section === state.section;
    btn.classList.toggle("active", active);
    if (active) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });
}

function renderStatic() {
  const dict = d();
  document.documentElement.lang = state.lang;

  document.getElementById("primaryNav").setAttribute("aria-label", dict.ariaMainNav);
  document.getElementById("langSeg").setAttribute("aria-label", dict.ariaLang);
  document.getElementById("sidebar").setAttribute("aria-label", dict.ariaFilters);
  document.getElementById("closeSidebarBtn").setAttribute("aria-label", dict.ariaClose);
  document.getElementById("bagBtn").setAttribute("aria-label", dict.ariaCart);
  document.getElementById("brandSelect").setAttribute("aria-label", dict.brandLabel);

  document.getElementById("navCatalogBtn").textContent = dict.navCatalog;
  document.getElementById("navBundlesLabel").textContent = dict.navBundles;
  document.getElementById("navBundlesSoon").textContent = dict.soonTag;
  document.getElementById("navHowToLink").textContent = dict.navHowTo;
  document.getElementById("mobileHowToLink").textContent = `${dict.navHowTo} ↓`;

  const minPrice = getMinDecantPrice(state.items);
  document.getElementById("pageIntro").textContent = dict.introLine(formatEuro(minPrice, state.lang));

  document.getElementById("howToTitle").textContent = dict.howToTitle;
  document.getElementById("howToSteps").innerHTML = dict.howToSteps.map((s) => `<li>${esc(s)}</li>`).join("");
  document.getElementById("howToDelivery").textContent = dict.howToDelivery;

  document.getElementById("bundlesTitle").textContent = dict.bundlesTitle;
  document.getElementById("bundlesSub").textContent = dict.bundlesSub;
  document.getElementById("bundlesEmptyTitle").textContent = dict.bundlesEmptyTitle;
  document.getElementById("bundlesEmptyDesc").textContent = dict.bundlesEmptyDesc;
  document.getElementById("bundlesCtaBtn").textContent = dict.bundlesCta;

  const handle = CHANNEL_HANDLES[state.lang] || CHANNEL_HANDLES.en;
  const chLink = document.getElementById("channelLink");
  chLink.href = getChannelUrl(state.lang);
  chLink.textContent = `@${handle} ↗`;

  document.getElementById("searchInput").placeholder = dict.search;
  document.getElementById("mobileSearchInput").placeholder = dict.search;
  document.getElementById("weatherHeading").textContent = dict.weatherLabel;
  document.getElementById("familyHeading").textContent = dict.familyLabel;
  document.getElementById("dnaHeading").textContent = dict.dnaLabel;
  document.getElementById("brandHeading").textContent = dict.brandLabel;
  document.getElementById("sidebarMobileTitle").textContent = dict.filters;
  document.getElementById("mobileFilterLabel").textContent = dict.filters;
  document.getElementById("sortLabel").textContent = dict.sortLabel;
  document.getElementById("resetBtn").textContent = dict.clearFilters;

  document.querySelectorAll(".lang-seg button").forEach((b) => {
    b.classList.toggle("active", b.dataset.lang === state.lang);
  });

  const sortSel = document.getElementById("sortSelect");
  sortSel.innerHTML = `
    <option value="popular">${esc(dict.sortPopular)}</option>
    <option value="rating">${esc(dict.sortRating)}</option>
    <option value="dna">${esc(dict.sortDna)}</option>
    <option value="brand">${esc(dict.sortBrand)}</option>
    <option value="newest">${esc(dict.sortNewest)}</option>
    <option value="name">${esc(dict.sortName)}</option>
  `;
  sortSel.value = state.sort;
}

function hasActiveFilters() {
  return (
    Boolean(state.query.trim()) ||
    state.weather !== "all" ||
    state.accord !== "all" ||
    state.dnaHouse !== "all" ||
    state.brand !== "all"
  );
}

function renderActiveFilterChips() {
  const dict = d();
  const chips = [];
  if (state.query.trim()) chips.push(["query", `“${state.query.trim()}”`]);
  if (state.weather !== "all") {
    chips.push(["weather", state.weather === "warm" ? dict.weatherWarm : dict.weatherCool]);
  }
  if (state.brand !== "all") chips.push(["brand", state.brand]);
  if (state.accord !== "all") chips.push(["accord", dict.accords[state.accord]]);
  if (state.dnaHouse !== "all") {
    const lbl =
      state.dnaHouse === "other"
        ? dict.otherNiche
        : state.dnaHouse === "original"
          ? dict.originalScents
          : state.dnaHouse;
    chips.push(["dnaHouse", lbl]);
  }

  const wrap = document.getElementById("activeFilters");
  if (chips.length === 0) {
    wrap.hidden = true;
    wrap.innerHTML = "";
    return;
  }
  wrap.hidden = false;
  wrap.innerHTML =
    chips
      .map(
        ([k, lbl]) =>
          `<button type="button" class="af-chip" data-clear-chip="${k}">${esc(lbl)} <span class="af-x" aria-hidden="true">×</span></button>`,
      )
      .join("") + `<button type="button" class="af-clear" data-clear-chip="all">${esc(dict.clearFilters)}</button>`;
}

function renderSidebar() {
  const dict = d();
  const counts = computeFacetCounts(state.items, {
    query: state.query,
    weather: state.weather,
    accord: state.accord,
    dnaHouse: state.dnaHouse,
    brand: state.brand,
    lang: state.lang,
  });

  document.getElementById("weatherSeg").innerHTML = [
    ["all", dict.all],
    ["warm", dict.weatherWarm],
    ["cool", dict.weatherCool],
  ]
    .map(
      ([key, label]) =>
        `<button type="button" class="${state.weather === key ? "active" : ""}" aria-pressed="${state.weather === key}" data-weather="${key}">${esc(label)}</button>`,
    )
    .join("");

  document.getElementById("accordList").innerHTML = ACCORD_KEYS.map((acc) => {
    const count = counts.accords[acc] ?? 0;
    return `
      <button type="button" class="facet-row ${state.accord === acc ? "active" : ""}" data-accord="${acc}" ${count === 0 && state.accord !== acc ? "disabled" : ""}>
        <span class="facet-name">${esc(dict.accords[acc])}</span>
        <span class="facet-count mono">${count}</span>
      </button>`;
  }).join("");

  document.getElementById("dnaList").innerHTML = getDnaHouseRows(counts.dna)
    .map(([key, count]) => {
      const label =
        key === "all"
          ? dict.all
          : key === "other"
            ? dict.otherNiche
            : key === "original"
              ? dict.originalScents
              : key;
      return `
        <button type="button" class="facet-row ${state.dnaHouse === key ? "active" : ""}" data-dna="${esc(key)}" ${count === 0 && state.dnaHouse !== key ? "disabled" : ""}>
          <span class="facet-name">${esc(label)}</span>
          <span class="facet-count mono">${count}</span>
        </button>`;
    })
    .join("");

  const allBrands = [...new Set(state.items.map((i) => i.brand))].sort((a, b) => a.localeCompare(b));
  const sel = document.getElementById("brandSelect");
  sel.innerHTML = `<option value="all">${esc(dict.all)} (${counts.brandsTotal})</option>`;
  for (const b of allBrands) {
    const c = counts.brands[b] || 0;
    if (c === 0 && state.brand !== b) continue;
    const opt = document.createElement("option");
    opt.value = b;
    opt.textContent = `${b} (${c})`;
    sel.appendChild(opt);
  }
  sel.value = state.brand;

  const dirty = hasActiveFilters();
  document.getElementById("resetBtn").hidden = !dirty;
  document.getElementById("mobileFilterDot").hidden = !dirty;
}

function renderGrid() {
  const dict = d();
  const grid = document.getElementById("grid");
  const empty = document.getElementById("empty");
  renderActiveFilterChips();

  if (state.loadError) {
    document.getElementById("pageTitle").textContent = dict.pageTitle;
    document.getElementById("pageSub").textContent = "";
    grid.innerHTML = "";
    empty.hidden = false;
    document.getElementById("emptyTitle").textContent = dict.loadErrorTitle;
    document.getElementById("emptySub").textContent = dict.loadErrorSub;
    document.getElementById("emptyReset").textContent = dict.retry;
    return;
  }

  const list = filterAndSortDecants(state.items, {
    query: state.query,
    weather: state.weather,
    accord: state.accord,
    dnaHouse: state.dnaHouse,
    brand: state.brand,
    sort: state.sort,
    lang: state.lang,
  });

  document.getElementById("pageTitle").textContent = getDynamicHeading();
  document.getElementById("pageSub").textContent = dict.showing(list.length, state.items.length);
  document.getElementById("applySidebarBtn").textContent = dict.showResults(list.length);

  if (list.length === 0) {
    grid.innerHTML = "";
    empty.hidden = false;
    document.getElementById("emptyTitle").textContent = dict.emptyTitle;
    document.getElementById("emptySub").textContent = dict.emptySub;
    document.getElementById("emptyReset").textContent = dict.clearFilters;
    return;
  }

  empty.hidden = true;
  grid.innerHTML = list
    .map((item, idx) => {
      const insp = getLocalizedField(item.inspired_by, state.lang);
      const imgSrc = item.bottle_image || item.image;
      const rating = item.fragrantica_rating?.score;
      const imgLoadAttrs = idx < 4 ? 'fetchpriority="high"' : idx < 10 ? "" : 'loading="lazy"';

      let inspHtml = "";
      if (insp) {
        const action = resolveInspiredAction(item, state.items, state.lang);
        if (action.mode === "none") {
          inspHtml = `<span class="card-inspired-text">${esc(dict.inspiredPrefix)} ${esc(insp)}</span>`;
        } else {
          inspHtml = `<button type="button" class="card-inspired-btn" data-insp-mode="${esc(action.mode)}" data-insp-val="${esc(action.value)}">${esc(dict.inspiredPrefix)} ${esc(insp)}</button>`;
        }
      }

      return `
        <article class="card" data-card-id="${esc(item.id)}">
          <button type="button" class="card-media" data-open="${esc(item.id)}" aria-label="${esc(item.brand + " " + item.name)}">
            <img src="${esc(imgSrc)}" alt="${esc(item.brand + " " + item.name)}" width="400" height="400" ${imgLoadAttrs} decoding="async" />
          </button>
          <div class="card-head">
            <div class="card-brand-row">
              <p class="card-brand">${esc(item.brand)}</p>
              ${rating ? `<span class="card-rating mono" title="Fragrantica">★ ${rating.toFixed(1)}</span>` : ""}
            </div>
            <h2 class="card-name">
              <button type="button" class="card-name-btn" data-open="${esc(item.id)}">${esc(item.name)}</button>
            </h2>
            ${inspHtml}
          </div>
          <div class="card-actions">${buildCardActionsHtml(item)}</div>
        </article>`;
    })
    .join("");
}

function renderBagButton() {
  const dict = d();
  const s = computeDecantBag(state.bag, state.items);
  const btn = document.getElementById("bagBtn");
  document.getElementById("bagBtnLabel").textContent = dict.cart;
  btn.classList.toggle("has-items", s.totalVials > 0);
  document.getElementById("bagBtnMeta").textContent =
    s.totalVials > 0 ? `${s.totalVials} · ${formatEuro(s.totalEur, state.lang)}` : "0";
}

function syncSearchInputs(val) {
  state.query = val;
  const desktop = document.getElementById("searchInput");
  const mobile = document.getElementById("mobileSearchInput");
  if (desktop.value !== val) desktop.value = val;
  if (mobile.value !== val) mobile.value = val;
}

function openSidebarDrawer() {
  document.getElementById("sidebar").classList.add("open");
  document.getElementById("sidebarScrim").hidden = false;
  document.body.style.overflow = "hidden";
  document.getElementById("closeSidebarBtn").focus();
}

function closeSidebarDrawer() {
  const sb = document.getElementById("sidebar");
  if (!sb.classList.contains("open")) return;
  sb.classList.remove("open");
  document.getElementById("sidebarScrim").hidden = true;
  if (!overlays.isAnyOpen()) document.body.style.overflow = "";
}

function resetFilters() {
  syncSearchInputs("");
  state.weather = "all";
  state.accord = "all";
  state.dnaHouse = "all";
  state.brand = "all";
  syncUrl(false);
  renderSidebar();
  renderGrid();
}

function bind() {
  document.getElementById("brandHome").addEventListener("click", (e) => {
    e.preventDefault();
    setSection("catalog");
    resetFilters();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      setSection(btn.dataset.section);
      syncUrl(false);
    });
  });

  document.getElementById("navHowToLink").addEventListener("click", (e) => {
    e.preventDefault();
    scrollToHowTo();
  });

  document.getElementById("mobileHowToLink").addEventListener("click", (e) => {
    e.preventDefault();
    scrollToHowTo();
  });

  document.getElementById("bundlesCtaBtn").addEventListener("click", () => {
    setSection("catalog");
    syncUrl(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  document.querySelectorAll(".lang-seg button").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lang = btn.dataset.lang;
      saveLang(state.lang);
      syncUrl(false);
      renderStatic();
      renderSidebar();
      renderGrid();
      renderBagButton();
      overlays.refresh();
    });
  });

  const onSearch = (e) => {
    syncSearchInputs(e.target.value);
    syncUrl(false);
    renderSidebar();
    renderGrid();
  };
  document.getElementById("searchInput").addEventListener("input", onSearch);
  document.getElementById("mobileSearchInput").addEventListener("input", onSearch);

  document.getElementById("weatherSeg").addEventListener("click", (e) => {
    const b = e.target.closest("[data-weather]");
    if (!b) return;
    state.weather = b.dataset.weather;
    syncUrl(false);
    renderSidebar();
    renderGrid();
  });

  document.getElementById("accordList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-accord]");
    if (!b || b.disabled) return;
    state.accord = b.dataset.accord;
    syncUrl(false);
    renderSidebar();
    renderGrid();
  });

  document.getElementById("dnaList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-dna]");
    if (!b || b.disabled) return;
    state.dnaHouse = b.dataset.dna;
    syncUrl(false);
    renderSidebar();
    renderGrid();
  });

  document.getElementById("brandSelect").addEventListener("change", (e) => {
    state.brand = e.target.value;
    syncUrl(false);
    renderSidebar();
    renderGrid();
  });

  document.getElementById("sortSelect").addEventListener("change", (e) => {
    state.sort = e.target.value;
    syncUrl(false);
    renderGrid();
  });

  document.getElementById("activeFilters").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-clear-chip]");
    if (!btn) return;
    const key = btn.dataset.clearChip;
    if (key === "all") return resetFilters();
    if (key === "query") syncSearchInputs("");
    else state[key] = "all";
    syncUrl(false);
    renderSidebar();
    renderGrid();
  });

  document.getElementById("resetBtn").addEventListener("click", resetFilters);
  document.getElementById("emptyReset").addEventListener("click", () => {
    if (state.loadError) loadCatalog();
    else resetFilters();
  });
  document.getElementById("bagBtn").addEventListener("click", () => overlays.openBag());

  document.getElementById("openSidebarBtn").addEventListener("click", openSidebarDrawer);
  document.getElementById("closeSidebarBtn").addEventListener("click", closeSidebarDrawer);
  document.getElementById("applySidebarBtn").addEventListener("click", closeSidebarDrawer);
  document.getElementById("sidebarScrim").addEventListener("click", closeSidebarDrawer);

  document.getElementById("grid").addEventListener("click", (e) => {
    const pick = e.target.closest("[data-pick]");
    if (pick) {
      adjustBagQty(pick.dataset.pick, pick.dataset.var, 1, false);
      const pickedItem = state.items.find((i) => i.id === pick.dataset.pick);
      if (pickedItem) {
        overlays.toast(`${pickedItem.brand} ${pickedItem.name} · ${d().ml(pick.dataset.var.replace("ml", ""))}`);
      }
      return;
    }
    const step = e.target.closest("[data-step]");
    if (step) {
      adjustBagQty(step.dataset.step, step.dataset.var, Number(step.dataset.delta), false);
      return;
    }
    const inspBtn = e.target.closest("[data-insp-mode]");
    if (inspBtn) {
      const mode = inspBtn.dataset.inspMode;
      const val = inspBtn.dataset.inspVal;
      state.weather = "all";
      state.accord = "all";
      state.brand = "all";
      if (mode === "dnaHouse") {
        syncSearchInputs("");
        state.dnaHouse = val;
      } else {
        state.dnaHouse = "all";
        syncSearchInputs(val);
      }
      syncUrl(true);
      renderSidebar();
      renderGrid();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const open = e.target.closest("[data-open]");
    if (open) overlays.openPhoto(open.dataset.open, { isDirect: false });
  });

  // Full popstate sync: restores BOTH modal AND all filters so URL and UI always match!
  window.addEventListener("popstate", () => {
    const next = readFiltersFromUrl();
    state.section = next.section;
    state.weather = next.weather;
    state.accord = next.accord;
    state.dnaHouse = next.dnaHouse;
    state.brand = next.brand;
    state.sort = next.sort;
    syncSearchInputs(next.query);
    setSection(state.section);
    renderStatic();
    renderSidebar();
    renderGrid();

    if (next.scent && state.items.some((i) => i.id === next.scent)) {
      state.activeScentId = next.scent;
      overlays.openPhoto(next.scent, { fromPopstate: true });
    } else if (state.activeScentId) {
      state.activeScentId = "";
      state.modalPushedHistory = false;
      overlays.closePhoto({ fromPopstate: true });
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.getElementById("sidebar").classList.contains("open")) {
      closeSidebarDrawer();
      return;
    }
    if (
      e.key === "/" &&
      document.activeElement?.tagName !== "INPUT" &&
      document.activeElement?.tagName !== "TEXTAREA" &&
      state.section === "catalog" &&
      !overlays.isAnyOpen() &&
      !document.getElementById("sidebar").classList.contains("open")
    ) {
      e.preventDefault();
      document.getElementById("searchInput").focus();
    }
  });
}

async function loadCatalog() {
  state.loadError = false;
  try {
    const res = await fetch("data/catalog.json", { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    state.items = data.items || [];
  } catch {
    state.loadError = true;
  }

  syncSearchInputs(state.query);
  setSection(state.section);
  renderStatic();
  renderSidebar();
  renderGrid();
  renderBagButton();

  if (initialUrl.scent && state.items.some((i) => i.id === initialUrl.scent)) {
    state.activeScentId = initialUrl.scent;
    overlays.openPhoto(initialUrl.scent, { isDirect: true });
  }
}

bind();
loadCatalog();
