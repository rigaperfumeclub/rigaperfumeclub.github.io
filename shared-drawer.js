import {
  buildDecantOrderMessage,
  computeDecantBag,
  formatEuro,
  formatInspiredText,
  formatSeasons,
  formatTitle,
  getChannelDirectUrl,
  getChannelUrl,
  getLocalizedField,
  getTopPopularItems,
  getWhatsAppOrderUrl,
  resolveInspiredAction,
} from "./catalog-utils.js";
import { I18N, copyToClipboard, copyToClipboardSync, esc } from "./i18n.js";
import { translateAccord, translateNote } from "./notes-i18n.js";

/**
 * Shared accessible native fragrance profile modal (studio bottle + verified Top/Heart/Base pyramid
 * or flat card notes + real Fragrantica accord bars + wear profile + Share) and Cart drawer.
 */
export function mountSharedOverlays(getState, onChange) {
  const root = document.createElement("div");
  root.innerHTML = `
    <div class="ov-backdrop" id="photoModalBackdrop" hidden>
      <div class="ov-photo-dialog" role="dialog" aria-modal="true" aria-labelledby="ovPhotoTitle">
        <button type="button" class="ov-close" id="ovPhotoClose" aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
        <div class="ov-photo-grid">
          <div class="ov-photo-media">
            <img id="ovPhotoImg" src="" alt="" width="720" height="720" decoding="async" />
          </div>
          <div class="ov-photo-info">
            <div class="ov-header-block">
              <p class="ov-photo-brand" id="ovPhotoBrand"></p>
              <h2 class="ov-photo-title" id="ovPhotoTitle"></h2>
              <div id="ovPhotoInspiredSlot"></div>
              <p class="ov-inspired-note" id="ovPhotoDisclaimer" hidden></p>
            </div>

            <div class="ov-block" id="ovPyramidBlock">
              <p class="ov-block-label" id="ovPyramidLabel"></p>
              <dl class="ov-pyramid" id="ovPyramid"></dl>
              <div class="ov-flat-notes" id="ovFlatNotes" hidden></div>
            </div>

            <div class="ov-block" id="ovAccordsBlock">
              <p class="ov-block-label" id="ovAccordsLabel"></p>
              <div class="ov-accords" id="ovAccords"></div>
            </div>

            <div class="ov-wear-row" id="ovWearRow"></div>

            <div class="ov-modal-links">
              <a class="ov-tg-link" id="ovPhotoTg" href="#" target="_blank" rel="noopener noreferrer"></a>
              <button type="button" class="ov-share-btn" id="ovShareBtn"></button>
            </div>

            <div class="ov-photo-actions" id="ovPhotoActions"></div>
          </div>
        </div>
      </div>
    </div>

    <div class="ov-drawer-backdrop" id="bagDrawerBackdrop" hidden>
      <aside class="ov-drawer" role="dialog" aria-modal="true" aria-labelledby="ovBagTitle">
        <div class="ov-drawer-head">
          <div>
            <h2 class="ov-drawer-title" id="ovBagTitle"></h2>
            <p class="ov-drawer-sub num" id="ovBagSub"></p>
          </div>
          <a href="#howToOrder" class="ov-drawer-howto" id="ovBagHowTo"></a>
          <button type="button" class="ov-close" id="ovBagClose" aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
        <div class="ov-drawer-body" id="ovBagLines"></div>
        <div class="ov-drawer-foot" id="ovBagFoot">
          <p class="ov-pickup" id="ovPickup"></p>
          <div class="ov-total-row">
            <span id="ovTotalLabel"></span>
            <strong class="num" id="ovTotalVal"></strong>
          </div>
          <p class="ov-avail-note" id="ovAvailNote"></p>
          <div class="ov-fallback-box" id="ovFallbackBox" hidden>
            <p class="ov-fallback-msg" id="ovFallbackMsg"></p>
            <textarea class="ov-order-textarea num" id="ovOrderTextarea" readonly></textarea>
            <a class="ov-tg-direct-link" id="ovTgDirectLink" href="#" target="_blank" rel="noopener noreferrer"></a>
          </div>
          <button type="button" class="ov-primary" id="ovSendTgBtn"></button>
          <a class="ov-secondary ov-wa-btn" id="ovSendWaBtn" href="#" target="_blank" rel="noopener noreferrer"></a>
          <div class="ov-foot-row">
            <button type="button" class="ov-secondary" id="ovCopyBtn"></button>
            <button type="button" class="ov-ghost" id="ovClearBtn"></button>
          </div>
        </div>
      </aside>
    </div>

    <div class="ov-toast" id="ovToast" role="status" aria-live="polite" hidden></div>
  `;
  document.body.appendChild(root);

  let activePhotoId = null;
  let lastFocusEl = null;
  let toastTimer = null;
  let clearedBagBackup = null;
  let undoTimer = null;

  function hideToast() {
    clearTimeout(toastTimer);
    document.getElementById("ovToast").hidden = true;
  }

  function toast(msg) {
    if (!document.getElementById("bagDrawerBackdrop").hidden) return;
    const el = document.getElementById("ovToast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2000);
  }

  function isAnyOpen() {
    return (
      !document.getElementById("photoModalBackdrop").hidden ||
      !document.getElementById("bagDrawerBackdrop").hidden
    );
  }

  function trapFocus(container, e) {
    const focusables = [
      ...container.querySelectorAll(
        'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
      ),
    ].filter((el) => el.offsetParent !== null);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function renderNoteButtons(notes, lang) {
    return notes
      .map((n) => {
        const localized = translateNote(n, lang);
        return `<button type="button" class="ov-note-btn" data-ov-note="${esc(localized)}">${esc(localized)}</button>`;
      })
      .join('<span class="ov-note-sep" aria-hidden="true">·</span>');
  }

  function renderPhoto(id, opts = {}) {
    const st = getState();
    const item = st.items.find((i) => i.id === id);
    if (!item) return;
    const newlyOpening = !activePhotoId;
    if (newlyOpening) lastFocusEl = document.activeElement;
    activePhotoId = id;

    const d = I18N[st.lang] || I18N.en;

    document.getElementById("ovPhotoClose").setAttribute("aria-label", d.ariaClose);
    const imgEl = document.getElementById("ovPhotoImg");
    imgEl.src = item.bottle_image || item.image;
    imgEl.alt = formatTitle(item);

    document.getElementById("ovPhotoBrand").textContent = item.brand;
    document.getElementById("ovPhotoTitle").textContent = item.name;

    // A1 + A2 + A3: Honest similarity line + subtle disclaimer in modal only
    const inspText = formatInspiredText(item, st.lang, { inGrid: false });
    const inspSlot = document.getElementById("ovPhotoInspiredSlot");
    const discEl = document.getElementById("ovPhotoDisclaimer");
    if (inspText) {
      const action = resolveInspiredAction(item, st.items, st.lang);
      if (action.mode === "none") {
        inspSlot.innerHTML = `<p class="ov-photo-inspired-text">${esc(inspText)}</p>`;
      } else {
        inspSlot.innerHTML = `<button type="button" class="ov-photo-inspired" data-ov-insp-mode="${esc(action.mode)}" data-ov-insp-val="${esc(action.value)}">${esc(inspText)}</button>`;
      }
      discEl.textContent = d.inspiredDisclaimer;
      discEl.hidden = false;
    } else {
      inspSlot.innerHTML = "";
      discEl.textContent = "";
      discEl.hidden = true;
    }

    // A4.2: Verified pyramid (Top/Heart/Base) OR flat Main notes directly from card_notes
    const pyr = item.pyramid || { top: [], heart: [], base: [] };
    const tiers = [
      [d.noteTop, pyr.top || []],
      [d.noteHeart, pyr.heart || []],
      [d.noteBase, pyr.base || []],
    ].filter(([, notes]) => notes.length > 0);
    const cardNotes = item.card_notes || [];

    const pyrBlock = document.getElementById("ovPyramidBlock");
    const pyrEl = document.getElementById("ovPyramid");
    const flatEl = document.getElementById("ovFlatNotes");

    if (item.pyramid_verified !== false && tiers.length > 0) {
      pyrBlock.hidden = false;
      document.getElementById("ovPyramidLabel").textContent = d.pyramidTitle;
      pyrEl.hidden = false;
      flatEl.hidden = true;
      pyrEl.innerHTML = tiers
        .map(
          ([label, notes]) => `
          <div class="ov-pyr-row">
            <dt>${esc(label)}</dt>
            <dd>${renderNoteButtons(notes, st.lang)}</dd>
          </div>`,
        )
        .join("");
    } else if (cardNotes.length > 0) {
      pyrBlock.hidden = false;
      document.getElementById("ovPyramidLabel").textContent = d.mainNotesTitle;
      pyrEl.hidden = true;
      flatEl.hidden = false;
      flatEl.innerHTML = renderNoteButtons(cardNotes, st.lang);
    } else {
      pyrBlock.hidden = true;
    }

    // Real Fragrantica main accord bars
    const mainAccords = item.main_accords || [];
    const accBlock = document.getElementById("ovAccordsBlock");
    if (mainAccords.length > 0) {
      accBlock.hidden = false;
      document.getElementById("ovAccordsLabel").textContent = d.accordsTitle;
      document.getElementById("ovAccords").innerHTML = mainAccords
        .slice(0, 5)
        .map((acc, idx) => {
          const label = translateAccord(acc.key, st.lang);
          if (acc.pct == null || Number.isNaN(Number(acc.pct))) {
            return `<div class="ov-acc-text-only">${esc(label)}</div>`;
          }
          const pct = Math.max(10, Math.min(100, Number(acc.pct)));
          return `
            <div class="ov-acc-row">
              <span class="ov-acc-name">${esc(label)}</span>
              <span class="ov-acc-track" aria-hidden="true">
                <span class="ov-acc-fill ${idx === 0 ? "lead" : ""}" style="width:${pct}%"></span>
              </span>
            </div>`;
        })
        .join("");
    } else {
      accBlock.hidden = true;
    }

    // Wear profile + real Fragrantica rating
    const cells = [];
    const fr = item.fragrantica_rating;
    if (fr?.score) {
      const votesFmt = fr.votes ? ` (${fr.votes.toLocaleString("en-US").replace(/,/g, "\u00a0")})` : "";
      cells.push(`
        <div class="ov-wear-cell">
          <span class="ov-block-label">${esc(d.ratingLabel)}</span>
          <span class="ov-wear-val num ov-nowrap">★ ${fr.score.toFixed(1)}${esc(votesFmt)}</span>
        </div>`);
    }
    const seasons = item.seasons || [];
    if (seasons.length > 0) {
      const seasonText = formatSeasons(seasons, d.seasons);
      cells.push(`
        <div class="ov-wear-cell">
          <span class="ov-block-label">${esc(d.wearSeasons)}</span>
          <span class="ov-wear-val">${esc(seasonText)}</span>
        </div>`);
    }
    if (item.time_of_day) {
      const timeText =
        item.time_of_day === "day"
          ? d.timeDay
          : item.time_of_day === "night"
            ? d.timeNight
            : d.timeBoth;
      cells.push(`
        <div class="ov-wear-cell">
          <span class="ov-block-label">${esc(d.wearTime)}</span>
          <span class="ov-wear-val">${esc(timeText)}</span>
        </div>`);
    }
    const wearRow = document.getElementById("ovWearRow");
    if (cells.length > 0) {
      wearRow.hidden = false;
      wearRow.innerHTML = cells.join("");
    } else {
      wearRow.hidden = true;
    }

    const variants = [
      ["2ml", 2, item.prices?.["2ml"] ?? 1],
      ["5ml", 5, item.prices?.["5ml"] ?? 2],
    ];
    document.getElementById("ovPhotoActions").innerHTML = variants
      .map(([vKey, ml, price]) => {
        const entry = st.bag.find((b) => b.id === item.id && b.variant === vKey);
        if (entry) {
          return `
            <div class="ov-modal-stepper">
              <button type="button" data-ov-mstep="${esc(item.id)}" data-ov-var="${vKey}" data-ov-delta="-1" aria-label="${esc(d.ariaDecrease)}">−</button>
              <span class="num">${esc(d.ml(ml))} × ${entry.qty}</span>
              <button type="button" data-ov-mstep="${esc(item.id)}" data-ov-var="${vKey}" data-ov-delta="1" aria-label="${esc(d.ariaIncrease)}">+</button>
            </div>`;
        }
        return `
          <button type="button" class="ov-decant-btn num" data-ov-pick="${esc(item.id)}" data-ov-var="${vKey}">
            <span>+ ${esc(d.ml(ml))}</span>
            <span>${esc(formatEuro(price))}</span>
          </button>`;
      })
      .join("");

    const tg = document.getElementById("ovPhotoTg");
    tg.href = getLocalizedField(item.telegram_urls, st.lang) || getChannelUrl(st.lang);
    tg.textContent = `${d.openInTelegram} ↗`;

    document.getElementById("ovShareBtn").textContent = d.shareBtn;

    document.getElementById("photoModalBackdrop").hidden = false;
    document.body.style.overflow = "hidden";

    if (opts.focusVariant) {
      const actions = document.getElementById("ovPhotoActions");
      const entry = st.bag.find((b) => b.id === item.id && b.variant === opts.focusVariant);
      const target = entry
        ? actions.querySelector(`[data-ov-mstep][data-ov-var="${opts.focusVariant}"][data-ov-delta="1"]`)
        : actions.querySelector(`[data-ov-pick][data-ov-var="${opts.focusVariant}"]`);
      if (target) target.focus();
    } else if (newlyOpening) {
      if (!opts.fromPopstate) onChange({ type: "modalOpened", id, isDirect: Boolean(opts.isDirect) });
      document.getElementById("ovPhotoClose").focus();
    }
  }

  function closePhoto(opts = {}) {
    if (!activePhotoId) return;
    activePhotoId = null;
    document.getElementById("photoModalBackdrop").hidden = true;
    if (document.getElementById("bagDrawerBackdrop").hidden) {
      document.body.style.overflow = "";
    }
    if (!opts.fromPopstate && !opts.skipHistoryNotify) {
      onChange({ type: "modalClosed" });
    }
    if (!opts.skipFocusRestore && lastFocusEl && typeof lastFocusEl.focus === "function") {
      lastFocusEl.focus();
    }
  }

  function renderBag() {
    const st = getState();
    const d = I18N[st.lang] || I18N.en;
    const summary = computeDecantBag(st.bag, st.items);

    document.getElementById("ovBagClose").setAttribute("aria-label", d.ariaClose);
    document.getElementById("ovOrderTextarea").setAttribute("aria-label", d.ariaOrderText);
    document.getElementById("ovBagTitle").textContent = d.cart;
    document.getElementById("ovBagHowTo").textContent = d.navHowTo;
    document.getElementById("ovBagSub").textContent =
      summary.totalVials > 0 ? `${d.vialsCount(summary.totalVials)} · ${d.ml(summary.totalMl)}` : "";

    const linesEl = document.getElementById("ovBagLines");
    const footEl = document.getElementById("ovBagFoot");
    document.getElementById("ovFallbackBox").hidden = true;

    const undoHtml = clearedBagBackup
      ? `<div class="ov-undo-bar" id="ovUndoBar">
           <span>${esc(d.clearedUndo)}</span>
           <button type="button" id="ovUndoBtn">${esc(d.undo)}</button>
         </div>`
      : "";

    if (summary.lines.length === 0) {
      const top3 = getTopPopularItems(st.items, 3);
      const picksHtml = top3.length
        ? `<div class="ov-empty-picks">
             <p class="ov-block-label">${esc(d.cartEmptyPopular)}</p>
             ${top3
               .map((it) => {
                 const p2 = it.prices?.["2ml"] ?? 1;
                 return `
                   <div class="ov-line">
                     <img class="ov-line-img" src="${esc(it.bottle_image || it.image)}" alt="${esc(formatTitle(it))}" width="44" height="44" loading="lazy" decoding="async" />
                     <div class="ov-line-main">
                       <p class="ov-line-name">${esc(formatTitle(it))}</p>
                       <p class="ov-line-meta num">${esc(formatEuro(p2))}</p>
                     </div>
                     <button type="button" class="ov-quick-add num" data-ov-empty-add="${esc(it.id)}">+ ${esc(d.ml(2))}</button>
                   </div>`;
               })
               .join("")}
           </div>`
        : "";
      linesEl.innerHTML = `${undoHtml}<p class="ov-empty">${esc(d.cartEmpty)}</p>${picksHtml}`;
      footEl.hidden = true;
      return;
    }

    footEl.hidden = false;
    linesEl.innerHTML =
      undoHtml +
      summary.lines
        .map(
          (line) => `
      <div class="ov-line">
        <img class="ov-line-img" src="${esc(line.item.bottle_image || line.item.image)}" alt="${esc(formatTitle(line.item))}" width="44" height="44" loading="lazy" decoding="async" />
        <div class="ov-line-main">
          <p class="ov-line-name">${esc(formatTitle(line.item))}</p>
          <p class="ov-line-meta num">${esc(d.ml(line.ml))} · ${esc(formatEuro(line.lineTotal))}</p>
        </div>
        <div class="ov-qty">
          <button type="button" data-ov-qty="${esc(line.item.id)}" data-ov-var="${esc(line.variant)}" data-ov-delta="-1" aria-label="${esc(d.ariaDecrease)}">−</button>
          <span class="num">${line.qty}</span>
          <button type="button" data-ov-qty="${esc(line.item.id)}" data-ov-var="${esc(line.variant)}" data-ov-delta="1" aria-label="${esc(d.ariaIncrease)}">+</button>
        </div>
      </div>`,
        )
        .join("");

    document.getElementById("ovPickup").textContent = d.pickup;
    document.getElementById("ovTotalLabel").textContent = `${d.totalLabel} (${d.ml(summary.totalMl)})`;
    document.getElementById("ovTotalVal").textContent = formatEuro(summary.totalEur);
    document.getElementById("ovAvailNote").textContent = d.availabilityNote;
    document.getElementById("ovSendTgBtn").textContent = d.sendTelegram;
    const waBtn = document.getElementById("ovSendWaBtn");
    waBtn.textContent = d.sendWhatsApp;
    waBtn.href = getWhatsAppOrderUrl(buildDecantOrderMessage(st.bag, st.items, st.lang));
    document.getElementById("ovCopyBtn").textContent = d.copyOnly;
    document.getElementById("ovClearBtn").textContent = d.clearList;
  }

  function showOrderFallback(text, copiedOk) {
    const st = getState();
    const d = I18N[st.lang] || I18N.en;
    const box = document.getElementById("ovFallbackBox");
    const msg = document.getElementById("ovFallbackMsg");
    const ta = document.getElementById("ovOrderTextarea");
    const link = document.getElementById("ovTgDirectLink");

    msg.textContent = copiedOk ? d.copiedBanner : d.copyFailedBanner;
    msg.classList.toggle("ok", copiedOk);
    ta.value = text;
    link.href = getChannelDirectUrl(st.lang);
    link.textContent = `${d.openTelegramDirect} ↗`;
    box.hidden = false;
  }

  function openBag() {
    hideToast();
    lastFocusEl = document.activeElement;
    renderBag();
    document.getElementById("bagDrawerBackdrop").hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("ovBagClose").focus();
  }

  function closeBag() {
    document.getElementById("bagDrawerBackdrop").hidden = true;
    if (document.getElementById("photoModalBackdrop").hidden) {
      document.body.style.overflow = "";
    }
    if (lastFocusEl && typeof lastFocusEl.focus === "function") lastFocusEl.focus();
  }

  document.getElementById("ovPhotoClose").addEventListener("click", () => closePhoto());
  document.getElementById("photoModalBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "photoModalBackdrop") closePhoto();
  });
  document.getElementById("ovPhotoInspiredSlot").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-ov-insp-mode]");
    if (!btn) return;
    const mode = btn.dataset.ovInspMode;
    const val = btn.dataset.ovInspVal;
    closePhoto({ skipHistoryNotify: true, skipFocusRestore: true });
    onChange({ type: "applyInspiredFromModal", mode, value: val });
  });
  const onModalNoteClick = (e) => {
    const btn = e.target.closest("[data-ov-note]");
    if (!btn) return;
    const note = btn.dataset.ovNote;
    closePhoto({ skipHistoryNotify: true, skipFocusRestore: true });
    onChange({ type: "applyNoteFromModal", note });
  };
  document.getElementById("ovPyramid").addEventListener("click", onModalNoteClick);
  document.getElementById("ovFlatNotes").addEventListener("click", onModalNoteClick);

  document.getElementById("ovPhotoActions").addEventListener("click", (e) => {
    const pick = e.target.closest("[data-ov-pick]");
    if (pick) {
      onChange({ type: "qty", id: pick.dataset.ovPick, variant: pick.dataset.ovVar, delta: 1, fromModal: true });
      renderPhoto(pick.dataset.ovPick, { focusVariant: pick.dataset.ovVar });
      return;
    }
    const step = e.target.closest("[data-ov-mstep]");
    if (step) {
      onChange({
        type: "qty",
        id: step.dataset.ovMstep,
        variant: step.dataset.ovVar,
        delta: Number(step.dataset.ovDelta),
        fromModal: true,
      });
      renderPhoto(step.dataset.ovMstep, { focusVariant: step.dataset.ovVar });
    }
  });
  document.getElementById("ovShareBtn").addEventListener("click", async () => {
    if (!activePhotoId) return;
    const st = getState();
    const d = I18N[st.lang] || I18N.en;
    const item = st.items.find((i) => i.id === activePhotoId);
    const shareUrl = `${window.location.origin}${window.location.pathname}?lang=${st.lang}&scent=${encodeURIComponent(activePhotoId)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: item ? formatTitle(item) : d.clubName, url: shareUrl });
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }
    const ok = await copyToClipboard(shareUrl);
    if (ok) toast(d.linkCopiedToast);
  });

  document.getElementById("ovOrderTextarea").addEventListener("focus", (e) => {
    e.target.select();
  });

  document.getElementById("ovBagClose").addEventListener("click", closeBag);
  document.getElementById("ovBagHowTo").addEventListener("click", (e) => {
    e.preventDefault();
    closeBag();
    onChange({ type: "scrollToHowTo" });
  });
  document.getElementById("bagDrawerBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "bagDrawerBackdrop") closeBag();
  });
  document.getElementById("ovBagLines").addEventListener("click", (e) => {
    const emptyAdd = e.target.closest("[data-ov-empty-add]");
    if (emptyAdd) {
      onChange({ type: "qty", id: emptyAdd.dataset.ovEmptyAdd, variant: "2ml", delta: 1, fromModal: true });
      renderBag();
      return;
    }
    if (e.target.id === "ovUndoBtn" && clearedBagBackup) {
      clearTimeout(undoTimer);
      const restore = clearedBagBackup;
      clearedBagBackup = null;
      onChange({ type: "restoreBag", bag: restore });
      renderBag();
      return;
    }
    const btn = e.target.closest("[data-ov-qty]");
    if (!btn) return;
    onChange({
      type: "qty",
      id: btn.dataset.ovQty,
      variant: btn.dataset.ovVar,
      delta: Number(btn.dataset.ovDelta),
      fromModal: true,
    });
    renderBag();
  });

  document.getElementById("ovSendTgBtn").addEventListener("click", () => {
    const st = getState();
    const text = buildDecantOrderMessage(st.bag, st.items, st.lang);
    if (!text) return;
    const directUrl = getChannelDirectUrl(st.lang);

    const copiedSync = copyToClipboardSync(text);
    if (copiedSync) {
      window.open(directUrl, "_blank", "noopener,noreferrer");
      showOrderFallback(text, true);
      return;
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(text)
        .then(() => showOrderFallback(text, true))
        .catch(() => showOrderFallback(text, false));
    } else {
      showOrderFallback(text, false);
    }
  });

  document.getElementById("ovCopyBtn").addEventListener("click", async () => {
    const st = getState();
    const text = buildDecantOrderMessage(st.bag, st.items, st.lang);
    if (!text) return;
    const ok = await copyToClipboard(text);
    showOrderFallback(text, ok);
  });

  document.getElementById("ovClearBtn").addEventListener("click", () => {
    const st = getState();
    clearedBagBackup = st.bag.map((b) => ({ ...b }));
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => {
      clearedBagBackup = null;
      const bar = document.getElementById("ovUndoBar");
      if (bar) bar.remove();
    }, 5000);
    onChange({ type: "clearBag" });
    renderBag();
  });

  window.addEventListener("keydown", (e) => {
    const photoBack = document.getElementById("photoModalBackdrop");
    const bagBack = document.getElementById("bagDrawerBackdrop");
    if (e.key === "Escape") {
      if (!photoBack.hidden) closePhoto();
      else if (!bagBack.hidden) closeBag();
      return;
    }
    if (e.key === "Tab") {
      if (!photoBack.hidden) trapFocus(photoBack.querySelector(".ov-photo-dialog"), e);
      else if (!bagBack.hidden) trapFocus(bagBack.querySelector(".ov-drawer"), e);
    }
  });

  return {
    openPhoto: renderPhoto,
    closePhoto,
    openBag,
    isAnyOpen,
    trapFocus,
    toast,
    refresh() {
      if (activePhotoId) renderPhoto(activePhotoId);
      if (!document.getElementById("bagDrawerBackdrop").hidden) renderBag();
    },
  };
}
