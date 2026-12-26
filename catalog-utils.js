/**
 * Pure decant catalog utilities: DNA house grouping, weather bucketing,
 * phonetic multilingual search (exact-first ranking + symbol tolerance + Cyrillic transliteration),
 * honest facet counts, smart Inspired-by resolution, modal history mode, sorting, bag math, and Telegram orders.
 */
import { ACCORD_DICT, NOTE_DICT, getAllNoteForms } from "./notes-i18n.js?v=10b763e206";

export const CHANNEL_HANDLES = {
  en: "rigaperfumeclubeng",
  lv: "rigaperfumeclublv",
  ru: "rigaperfumeclubru",
};

const ORIGINAL_HOUSE_RULES = [
  [/\b(pdm|parfums\s+de\s+marly)\b/i, "Parfums de Marly"],
  [/\b(kilian|killian)\b/i, "By Kilian"],
  [/\btom\s+ford\b/i, "Tom Ford"],
  [/\b(lv|louis\s+vuitton)\b/i, "Louis Vuitton"],
  [/\bcreed\b/i, "Creed"],
  [/\bdior\b/i, "Dior"],
  [/\b(ysl|yves\s+saint\s+laurent)\b/i, "YSL"],
  [/\brabanne\b/i, "Rabanne"],
  [/\b(mfk|maison\s+francis\s+kurkdjian)\b/i, "MFK"],
  [/\b(jpg|jean\s+paul\s+gaultier)\b/i, "Jean Paul Gaultier"],
  [/\bnishane\b/i, "Nishane"],
  [/\bmaison\s+margiela\b/i, "Maison Margiela"],
];

// Compact exception dictionary ONLY for abbreviations & pronunciation irregulars where phonetic key alone differs
const SEARCH_EXCEPTIONS = [
  ["луи виттон", "louis vuitton"],
  ["гри шарнель", "gris charnel"],
  ["френч авеню", "french avenue"],
  ["парис корнер", "paris corner"],
  ["свисс арабиан", "swiss arabian"],
  ["лв", "lv"],
  ["пдм", "pdm"],
  ["бдк", "bdk"],
  ["мфк", "mfk"],
  ["килиан", "kilian"],
  ["крид", "creed"],
  ["байредо", "byredo"],
  ["бэбикэт", "babycat"],
  ["бебикет", "babycat"],
  ["камра", "khamrah"],
  ["хамра", "khamrah"],
  ["одиссей", "odyssey"],
  ["хуго", "hugo"],
  ["пако", "paco"],
  ["рабан", "rabanne"],
  ["латафа", "lattafa"],
  ["латтафа", "lattafa"],
  ["готье", "gaultier"],
  ["шанель", "chanel"],
  ["живанши", "givenchy"],
  ["куркджан", "kurkdjian"],
  ["маржела", "margiela"],
  ["булгари", "bvlgari"],
  ["амуаж", "amouage"],
  ["табак", "tobacco"],
  ["нуи", "nuit"],
  ["ультра", "ultra"],
  ["анжел", "angels"],
  ["энджел", "angels"],
  ["энджелс", "angels"],
];

const CYR_MAP = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "j",
  з: "z", и: "i", й: "i", к: "k", л: "l", м: "m", н: "n", о: "o",
  п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts",
  ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "i", ь: "", э: "e", ю: "u", я: "a",
};

function stripDiacritics(str) {
  return String(str || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function transliterateCyrillic(str) {
  let out = "";
  for (const ch of String(str || "").toLowerCase()) {
    out += CYR_MAP[ch] ?? ch;
  }
  return out;
}

/**
 * Sound-based phonetic key shared by both catalog words and Cyrillic/Latin queries.
 * Normalizes c/k/q, ph/f, sh/ch/ж, x/ks, w/v, silent h/e, double letters, and vowel clusters.
 */
export function phoneticKey(word) {
  let s = stripDiacritics(String(word || "").toLowerCase()).replaceAll("ё", "e");
  if (/[а-я]/.test(s)) s = transliterateCyrillic(s);
  s = s.replace(/[^a-z0-9]/g, "");
  if (!s) return "";

  // Digraphs & phonetic equivalents
  s = s
    .replaceAll("eau", "o")
    .replaceAll("ph", "f")
    .replace(/que\b/g, "k")
    .replace(/qu(?=[aeiouy])/g, "kv")
    .replaceAll("qu", "k")
    .replaceAll("ck", "k")
    .replaceAll("x", "ks")
    .replaceAll("dg", "j")
    .replaceAll("zh", "j")
    .replaceAll("dzh", "j")
    .replaceAll("dj", "j")
    .replaceAll("sch", "S")
    .replaceAll("sh", "S")
    .replaceAll("ch", "S")
    .replaceAll("th", "t")
    .replaceAll("dh", "d")
    .replaceAll("gh", "g")
    .replaceAll("kh", "h")
    .replaceAll("rh", "r")
    .replace(/c(?=[eiy])/g, "s")
    .replaceAll("c", "k")
    .replaceAll("q", "k")
    .replace(/g(?=[eiy])/g, "j")
    .replaceAll("w", "v")
    .replaceAll("oi", "ua")
    .replace(/au|ou|oo|ew/g, "u")
    .replace(/ai|ei|ey|ay/g, "e")
    .replaceAll("y", "i");

  // Drop non-initial silent 'h' (e.g. shaheen -> Saen, tharwah -> tarva, alhambra -> alambra)
  if (s.length > 1) s = s[0] + s.slice(1).replaceAll("h", "");
  // Drop trailing silent 'e' on words >= 3 chars (noire -> nuar, male -> mal, encre -> enkr, lalique -> lalik)
  if (s.length >= 3 && s.endsWith("e")) s = s.slice(0, -1);
  // Collapse double letters
  s = s.replace(/(.)\1+/g, "$1");
  return s;
}

/** Consonant skeleton (keeps leading vowel if word starts with vowel) for vowel-tolerant matching. */
function consonantSkeleton(pkey) {
  if (!pkey || pkey.length < 3) return "";
  const first = pkey[0];
  const rest = pkey.slice(1).replace(/[aeiou]/g, "");
  return (first + rest).replace(/(.)\1+/g, "$1");
}

function tokenizeClean(str) {
  return stripDiacritics(String(str || "").toLowerCase())
    .replaceAll("ё", "e")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function normalizePhrase(str) {
  return tokenizeClean(str).join(" ");
}

// Build exact set of known note & accord phrases across EN / RU / LV (for strict no-phonetic note search)
const KNOWN_NOTE_ACCORD_PHRASES = new Set();
const NOTE_EQUIV_TERMS = new Map();

function registerNoteEquiv(phrases) {
  const norms = [...new Set(phrases.map((p) => normalizePhrase(p)).filter(Boolean))];
  for (const n of norms) {
    KNOWN_NOTE_ACCORD_PHRASES.add(n);
    const existing = NOTE_EQUIV_TERMS.get(n) || new Set();
    for (const m of norms) existing.add(m);
    NOTE_EQUIV_TERMS.set(n, existing);
  }
}

for (const [enNote, tr] of Object.entries(NOTE_DICT)) {
  const list = [enNote, tr?.ru, tr?.lv];
  if (enNote === "Oud") list.push("aoud", "oudh");
  registerNoteEquiv(list);
}
for (const [accKey, tr] of Object.entries(ACCORD_DICT)) {
  registerNoteEquiv([accKey.replaceAll("_", " "), tr?.en, tr?.ru, tr?.lv]);
}

export function getTopPopularItems(items = [], count = 3) {
  return [...items]
    .sort((a, b) => {
      const va = a.fragrantica_rating?.votes ?? 0;
      const vb = b.fragrantica_rating?.votes ?? 0;
      if (vb !== va) return vb - va;
      const sa = a.fragrantica_rating?.score ?? 0;
      const sb = b.fragrantica_rating?.score ?? 0;
      if (sb !== sa) return sb - sa;
      return formatTitle(a).localeCompare(formatTitle(b), "en", { sensitivity: "base" });
    })
    .slice(0, count);
}

/** The owner's safe picks: well liked by thousands, easy to wear, nothing for connoisseurs only. */
export const STARTER_IDS = [
  "armaf-club-de-nuit-intense-men-edt",
  "lattafa-khamrah-qahwa",
  "french-avenue-liquid-brun",
  "lattafa-bade-e-al-oud-honor-and-glory",
  "afnan-supremacy-collectors-edition",
  "lattafa-asad",
];

/** Unisex scents suit both; one without a mark (a fresh post) is never hidden. */
export function matchesGender(item, gender = "all") {
  return !gender || gender === "all" || !item.gender || item.gender === "unisex" || item.gender === gender;
}

/** What to offer in the cart: the safe picks first, then the most popular, without those already in it. */
export function getCartSuggestions(items, bag, count = 3, gender = "all") {
  const taken = new Set(bag.map((b) => b.id));
  const free = items.filter((it) => !taken.has(it.id) && matchesGender(it, gender));
  const starters = STARTER_IDS.map((id) => free.find((it) => it.id === id)).filter(Boolean);
  const rest = getTopPopularItems(free.filter((it) => !STARTER_IDS.includes(it.id)), count);
  return [...starters, ...rest].slice(0, count);
}

export function getChannelUrl(lang = "en") {
  const handle = CHANNEL_HANDLES[lang] || CHANNEL_HANDLES.en;
  return `https://t.me/${handle}`;
}

export function getChannelDirectUrl(lang = "en") {
  const handle = CHANNEL_HANDLES[lang] || CHANNEL_HANDLES.en;
  return `https://t.me/${handle}?direct`;
}

// The owner's own number, published by his decision; in parts so that simple number harvesters miss it
const WHATSAPP_PARTS = ["371", "2207", "7005"];

/** WhatsApp accepts ready text in the link, so the buyer only has to press send. */
export function getWhatsAppOrderUrl(text) {
  return `https://wa.me/${WHATSAPP_PARTS.join("")}?text=${encodeURIComponent(text)}`;
}

/** "Осень, зима": one phrase, so only the first season is capitalised. */
export function formatSeasons(seasons, names = {}) {
  return seasons.map((s, i) => (i ? (names[s] || s).toLowerCase() : names[s] || s)).join(", ");
}

export function formatEuro(amount) {
  const value = Number.isInteger(amount) ? String(amount) : amount.toFixed(2).replace(/\.00$/, "");
  return `${value} €`;
}

const INSPIRED_TEMPLATES = {
  ru: {
    close: (x) => `Похож на ${x}`,
    style: (x) => `В духе ${x}`,
    far: (x) => `Отдалённо напоминает ${x}`,
    disputed: (x) => `Кому-то напоминает ${x}, но большинство не согласно`,
    nuance: {
      lighter: ", но легче",
      spicier: ", но прянее",
      fresher: ", но свежее",
      sweeter: ", но слаще",
    },
  },
  lv: {
    close: (x) => `Līdzīgs ${x}`,
    style: (x) => `${x} stilā`,
    far: (x) => `Attāli atgādina ${x}`,
    disputed: (x) => `Dažiem atgādina ${x}, bet vairākums nepiekrīt`,
    nuance: {
      lighter: ", bet vieglāks",
      spicier: ", bet pikantāks",
      fresher: ", bet svaigāks",
      sweeter: ", bet saldāks",
    },
  },
  en: {
    close: (x) => `Similar to ${x}`,
    style: (x) => `In the style of ${x}`,
    far: (x) => `Distantly recalls ${x}`,
    disputed: (x) => `Some find it close to ${x}, most disagree`,
    nuance: {
      lighter: ", but lighter",
      spicier: ", but spicier",
      fresher: ", but fresher",
      sweeter: ", but sweeter",
    },
  },
};

export function formatInspiredText(item, lang = "en", { inGrid = false } = {}) {
  const insp = getLocalizedField(item?.inspired_by, lang).trim();
  if (!insp) return "";
  const tpl = INSPIRED_TEMPLATES[lang] || INSPIRED_TEMPLATES.en;
  if (item?.disputed) {
    return inGrid ? "" : tpl.disputed(insp);
  }
  const kind = item?.inspired_kind && tpl[item.inspired_kind] ? item.inspired_kind : "style";
  const nuance = item?.inspired_nuance && tpl.nuance[item.inspired_nuance] ? tpl.nuance[item.inspired_nuance] : "";
  return `${tpl[kind](insp)}${nuance}`;
}

export function formatTitle(item) {
  if (!item) return "";
  if (!item.brand) return item.name || "";
  if (!item.name || item.name.toLowerCase() === item.brand.toLowerCase()) return item.brand;
  return `${item.brand} ${item.name}`;
}

export function getLocalizedField(field, lang = "en") {
  if (!field) return "";
  if (typeof field === "string") return field;
  return field[lang] || field.en || field.ru || field.lv || "";
}

export function extractOriginalHouse(inspiredBy = "") {
  const text = String(inspiredBy || "").trim();
  if (!text) return "original";
  for (const [pattern, house] of ORIGINAL_HOUSE_RULES) {
    if (pattern.test(text)) return house;
  }
  return "other";
}

export function getWeatherBucket(seasons = []) {
  const set = new Set(seasons || []);
  const warm = (set.has("spring") ? 1 : 0) + (set.has("summer") ? 1 : 0);
  const cool = (set.has("autumn") ? 1 : 0) + (set.has("winter") ? 1 : 0);
  if (warm === 0 && cool === 0) return "unknown";
  if (warm === 2 && cool === 2) return "all";
  if (warm > cool) return "warm";
  if (cool > warm) return "cool";
  return "all";
}

export function resolveInspiredAction(item, allItems, lang = "en") {
  if (item?.disputed) return { mode: "none" };
  const insp = getLocalizedField(item?.inspired_by, lang).trim();
  if (!insp) return { mode: "none" };

  const inspLow = insp.toLowerCase();
  const sameOriginalCount = allItems.filter(
    (it) => !it.disputed && getLocalizedField(it.inspired_by, lang).trim().toLowerCase() === inspLow,
  ).length;
  if (sameOriginalCount >= 2) {
    return { mode: "query", value: insp };
  }

  const house = extractOriginalHouse(insp);
  if (house !== "original" && house !== "other") {
    const sameHouseCount = allItems.filter(
      (it) => !it.disputed && extractOriginalHouse(getLocalizedField(it.inspired_by, lang)) === house,
    ).length;
    if (sameHouseCount >= 2) {
      return { mode: "dnaHouse", value: house };
    }
  }

  return { mode: "none" };
}

export function resolveModalCloseMode({ pushedBySite = false } = {}) {
  return pushedBySite ? "back" : "replace";
}

function editDistanceAtMostOne(a, b) {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < la && j < lb) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
    } else {
      edits += 1;
      if (edits > 1) return false;
      if (la > lb) i += 1;
      else if (lb > la) j += 1;
      else {
        i += 1;
        j += 1;
      }
    }
  }
  if (i < la || j < lb) edits += 1;
  return edits <= 1;
}

function parseQueryTokens(raw) {
  let clean = stripDiacritics(String(raw || "").toLowerCase())
    .replaceAll("ё", "e")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
  if (!clean) return [];

  // Apply multi-word exceptions first
  for (const [alias, canonical] of SEARCH_EXCEPTIONS) {
    if (alias.includes(" ") && clean.includes(alias)) {
      clean = clean.replaceAll(alias, canonical);
    }
  }

  return clean.split(/\s+/).filter(Boolean).map((tok) => {
    const exactVariants = new Set([tok]);
    const phoneticVariants = new Set();

    // Exact or prefix match against single-word Russian exceptions
    if (tok.length >= 2) {
      for (const [alias, canonical] of SEARCH_EXCEPTIONS) {
        if (!alias.includes(" ") && (alias === tok || (tok.length >= 3 && alias.startsWith(tok)))) {
          exactVariants.add(canonical);
        }
      }
    }

    if (/[а-я]/.test(tok)) {
      const tr = transliterateCyrillic(tok);
      exactVariants.add(tr);
      phoneticVariants.add(phoneticKey(tok));
      // Also allow 'h' <-> 'k' for khadlaj/хадлаж and 'c' <-> 'k'
      if (tr.startsWith("h")) phoneticVariants.add("k" + phoneticKey(tok).slice(1));
    } else {
      phoneticVariants.add(phoneticKey(tok));
    }

    const pkeys = [...phoneticVariants].filter(Boolean);
    const skels = pkeys.map((pk) => consonantSkeleton(pk)).filter((sk) => sk.length >= 2);
    return { raw: tok, exactVariants: [...exactVariants], pkeys, skels };
  });
}

const searchCache = new WeakMap();

function getSearchIndex(item) {
  const cached = searchCache.get(item);
  if (cached) return cached;

  const inspiredEn = item.inspired_by?.en || "";
  const house = extractOriginalHouse(inspiredEn);
  const pyramidNotes = [
    ...(item.pyramid?.top || []),
    ...(item.pyramid?.heart || []),
    ...(item.pyramid?.base || []),
    ...(item.card_notes || []),
    ...(item.notes || []),
  ];
  const localizedNotes = pyramidNotes.flatMap((n) => getAllNoteForms(n));
  const accordLabels = (item.main_accords || []).flatMap((a) => {
    const d = ACCORD_DICT[a.key];
    return d ? [a.key, d.en, d.ru, d.lv] : [a.key];
  });
  const brandExtra = (item.brand || "").toLowerCase() === "rabanne" ? "paco rabanne" : "";

  const coreText = [
    item.brand,
    brandExtra,
    item.name,
    inspiredEn,
    house !== "original" && house !== "other" ? house : "",
  ]
    .filter(Boolean)
    .join(" ");

  const fullText = [
    coreText,
    item.inspired_by?.ru,
    item.inspired_by?.lv,
    ...localizedNotes,
    ...accordLabels,
    ...(item.accords || []),
  ]
    .filter(Boolean)
    .join(" ");

  const words = [...new Set(tokenizeClean(fullText))];
  const coreWords = [...new Set(tokenizeClean(coreText))];
  const normText = words.join(" ");
  const collapsedWords = words.map((w) => w.replace(/(.)\1+/g, "$1"));
  // Phonetic keys computed strictly on core identity words (brand, name, original) to prevent false hits on translated Russian adjectives like "свежий"
  const corePkeys = coreWords.map((w) => phoneticKey(w)).filter(Boolean);
  const coreSkels = corePkeys.map((pk) => consonantSkeleton(pk)).filter((sk) => sk.length >= 2);
  const enNoteWords = [...new Set(tokenizeClean(pyramidNotes.join(" ")))];
  const notePkeys = enNoteWords.map((w) => phoneticKey(w)).filter(Boolean);

  // Exact normalized note & accord phrases + brand/name whole words for strict note/accord matching
  const exactNoteSet = new Set(localizedNotes.map((n) => normalizePhrase(n)).filter(Boolean));
  const exactAccordSet = new Set(accordLabels.map((a) => normalizePhrase(a)).filter(Boolean));
  const titleWords = new Set(tokenizeClean(`${item.brand || ""} ${item.name || ""}`));

  const index = {
    normText,
    words,
    collapsedWords,
    corePkeys,
    coreSkels,
    notePkeys,
    exactNoteSet,
    exactAccordSet,
    titleWords,
  };
  searchCache.set(item, index);
  return index;
}

function matchesExactNoteOrAccord(index, cleanQuery) {
  const equivs = NOTE_EQUIV_TERMS.get(cleanQuery) || new Set([cleanQuery]);
  for (const term of equivs) {
    if (index.exactNoteSet.has(term) || index.exactAccordSet.has(term)) return true;
    // Also match whole word in perfume brand/name (e.g. "Bade'e Al Oud" for "уд" / "oud")
    if (!term.includes(" ") && index.titleWords.has(term)) return true;
  }
  return false;
}

/**
 * Returns match tier:
 *   0 = direct / prefix match
 *   1 = phonetic / consonant-skeleton / 1-typo fuzzy match
 *  -1 = no match
 */
function scoreTokenMatch(index, tokenObj) {
  const { normText, words, collapsedWords, corePkeys, coreSkels, notePkeys } = index;

  // Tier 0: direct word-start prefix match (for tokens <= 4 chars ONLY from word start, never mid-word!)
  for (const v of tokenObj.exactVariants) {
    if (words.some((w) => w.startsWith(v))) return 0;
    if (v.length >= 3 && collapsedWords.some((w) => w.startsWith(v.replace(/(.)\1+/g, "$1")))) return 0;
    if (v.length >= 5 && normText.includes(v)) return 0;
  }

  // Tier 1: phonetic key match on brand / name / original (and English notes)
  for (const pk of tokenObj.pkeys) {
    if (pk.length >= 2 && corePkeys.some((wp) => wp === pk || (pk.length >= 3 && wp.startsWith(pk)))) {
      return 1;
    }
    if (pk.length >= 3 && notePkeys.some((wp) => wp === pk || (pk.length >= 4 && wp.startsWith(pk)))) {
      return 1;
    }
  }

  // Consonant skeleton match on core identity words ONLY
  for (const sk of tokenObj.skels) {
    if (sk.length >= 3) {
      if (coreSkels.some((ws) => ws === sk || (sk.length >= 4 && ws.startsWith(sk)))) return 1;
    } else if (sk.length === 2 && tokenObj.raw.length >= 3) {
      if (coreSkels.some((ws) => ws === sk)) return 1;
    }
  }

  // Single-character typo tolerance for tokens >= 5 chars (e.g. "vanila" -> "vanilla")
  for (const v of tokenObj.exactVariants) {
    if (v.length >= 5 && words.some((w) => w.length >= 4 && editDistanceAtMostOne(v, w))) return 1;
  }

  return -1;
}

/** A group of ticked values: [] or "all" means the whole group, one string is an old single choice. */
export function toList(value) {
  if (Array.isArray(value)) return value;
  return value && value !== "all" ? [value] : [];
}

export function toggleValue(list, value) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function filterAndSortDecants(items, options = {}) {
  const {
    query = "",
    brand = "all",
    accord = "all",
    weather = "all",
    dnaHouse = "all",
    gender = "all",
    sort = "popular",
    lang = "en",
  } = options;

  const cleanFullQuery = normalizePhrase(query);
  const isStrictNoteOrAccord = Boolean(cleanFullQuery && KNOWN_NOTE_ACCORD_PHRASES.has(cleanFullQuery));
  const queryTokens = isStrictNoteOrAccord ? [] : parseQueryTokens(query);

  const brands = toList(brand);
  const accords = toList(accord);
  const houses = toList(dnaHouse);

  const scored = [];
  for (const item of items) {
    const inspired = getLocalizedField(item.inspired_by, lang);
    const house = extractOriginalHouse(inspired);
    const bucket = getWeatherBucket(item.seasons);

    if (!matchesGender(item, gender)) continue;
    if (brands.length && !brands.includes(item.brand)) continue;
    if (accords.length && !accords.some((a) => (item.accords || []).includes(a))) continue;
    if (weather && weather !== "all") {
      if (bucket === "unknown") continue;
      if (weather === "warm" && bucket === "cool") continue;
      if (weather === "cool" && bucket === "warm") continue;
    }
    if (houses.length && (item.disputed || !houses.includes(house))) continue;

    let maxTier = 0;
    if (isStrictNoteOrAccord) {
      const idx = getSearchIndex(item);
      if (!matchesExactNoteOrAccord(idx, cleanFullQuery)) continue;
    } else if (queryTokens.length > 0) {
      const idx = getSearchIndex(item);
      let ok = true;
      for (const tok of queryTokens) {
        const tier = scoreTokenMatch(idx, tok);
        if (tier === -1) {
          ok = false;
          break;
        }
        if (tier > maxTier) maxTier = tier;
      }
      if (!ok) continue;
    }
    scored.push({ item, tier: maxTier });
  }

  const compareItems = (a, b) => {
    if (sort === "popular") {
      const va = a.fragrantica_rating?.votes ?? 0;
      const vb = b.fragrantica_rating?.votes ?? 0;
      if (vb !== va) return vb - va;
      const sa = a.fragrantica_rating?.score ?? 0;
      const sb = b.fragrantica_rating?.score ?? 0;
      if (sb !== sa) return sb - sa;
      return formatTitle(a).localeCompare(formatTitle(b), "en", { sensitivity: "base" });
    }
    if (sort === "rating") {
      const sa = a.fragrantica_rating?.score ?? 0;
      const sb = b.fragrantica_rating?.score ?? 0;
      if (sb !== sa) return sb - sa;
      const va = a.fragrantica_rating?.votes ?? 0;
      const vb = b.fragrantica_rating?.votes ?? 0;
      if (vb !== va) return vb - va;
      return formatTitle(a).localeCompare(formatTitle(b), "en", { sensitivity: "base" });
    }
    if (sort === "dna") {
      const ia = getLocalizedField(a.inspired_by, lang);
      const ib = getLocalizedField(b.inspired_by, lang);
      if (Boolean(ia) !== Boolean(ib)) return ia ? -1 : 1;
      const cmp = ia.localeCompare(ib, "en", { sensitivity: "base" });
      if (cmp !== 0) return cmp;
      return formatTitle(a).localeCompare(formatTitle(b), "en", { sensitivity: "base" });
    }
    if (sort === "brand") {
      const cmp = (a.brand || "").localeCompare(b.brand || "", "en", { sensitivity: "base" });
      if (cmp !== 0) return cmp;
      return (a.name || "").localeCompare(b.name || "", "en", { sensitivity: "base" });
    }
    if (sort === "name") {
      const cmp = (a.name || "").localeCompare(b.name || "", "en", { sensitivity: "base" });
      if (cmp !== 0) return cmp;
      return (a.brand || "").localeCompare(b.brand || "", "en", { sensitivity: "base" });
    }
    return (b.date || "").localeCompare(a.date || "") || (b.post_order || 0) - (a.post_order || 0);
  };

  scored.sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    if (gender !== "all" && sort === "popular") {
      const own = Number(b.item.gender === gender) - Number(a.item.gender === gender);
      if (own !== 0) return own;
    }
    return compareItems(a.item, b.item);
  });

  return scored.map((s) => s.item);
}

export function computeFacetCounts(items, filters = {}) {
  const { query = "", weather = "all", accord = "all", dnaHouse = "all", brand = "all", gender = "all", lang = "en" } = filters;

  const forAccords = filterAndSortDecants(items, { gender, query, weather, dnaHouse, brand, accord: "all", lang });
  const accords = { all: forAccords.length };
  for (const acc of ["fresh", "sweet", "spicy", "woody", "smoky", "fruity", "floral"]) {
    accords[acc] = forAccords.filter((i) => (i.accords || []).includes(acc)).length;
  }

  const forDna = filterAndSortDecants(items, { gender, query, weather, accord, brand, dnaHouse: "all", lang });
  const dna = { all: forDna.length };
  for (const it of forDna) {
    if (it.disputed) continue;
    const h = extractOriginalHouse(getLocalizedField(it.inspired_by, lang));
    dna[h] = (dna[h] || 0) + 1;
  }

  const forBrands = filterAndSortDecants(items, { gender, query, weather, accord, dnaHouse, brand: "all", lang });
  const brands = {};
  for (const it of forBrands) {
    brands[it.brand] = (brands[it.brand] || 0) + 1;
  }

  return { accords, dna, brands, brandsTotal: forBrands.length };
}

export function computeDecantBag(bag, items) {
  const byId = new Map(items.map((it) => [it.id, it]));
  let totalVials = 0;
  let totalMl = 0;
  let totalEur = 0;
  const lines = [];

  for (const entry of bag) {
    const item = byId.get(entry.id);
    if (!item || !entry.qty || entry.qty <= 0) continue;
    if (entry.variant !== "2ml" && entry.variant !== "5ml") continue;

    const ml = entry.variant === "5ml" ? 5 : 2;
    const unitPrice = item.prices?.[entry.variant] ?? (ml === 5 ? 2 : 1);
    const lineTotal = unitPrice * entry.qty;

    totalVials += entry.qty;
    totalMl += ml * entry.qty;
    totalEur += lineTotal;

    lines.push({
      item,
      variant: entry.variant,
      ml,
      qty: entry.qty,
      unitPrice,
      lineTotal,
    });
  }

  return {
    lines,
    totalVials,
    totalMl,
    totalEur: Math.round(totalEur * 100) / 100,
  };
}

const ORDER_COPY = {
  en: {
    greeting: "Hi, here is my Riga Perfume Club decant order:",
    mlUnit: "ml",
    total: (ml, eur) => `Total: ${ml} ml · ${eur}`,
    deliveryLabel: "Handoff",
    pickup: "Riga pickup",
  },
  lv: {
    greeting: "Sveiki, mans Riga Perfume Club dekantu pasūtījums:",
    mlUnit: "ml",
    total: (ml, eur) => `Kopā: ${ml} ml · ${eur}`,
    deliveryLabel: "Saņemšana",
    pickup: "Tikšanās Rīgā",
  },
  ru: {
    greeting: "Привет, мой заказ отливантов из Riga Perfume Club:",
    mlUnit: "мл",
    total: (ml, eur) => `Итого: ${ml} мл · ${eur}`,
    deliveryLabel: "Получение",
    pickup: "Встреча в Риге",
  },
};

export function buildDecantOrderMessage(bag, items, lang = "en") {
  const copy = ORDER_COPY[lang] || ORDER_COPY.en;
  const summary = computeDecantBag(bag, items);
  if (summary.lines.length === 0) return "";

  const parts = [copy.greeting, ""];
  for (const line of summary.lines) {
    const qtyPart = line.qty > 1 ? ` × ${line.qty}` : "";
    parts.push(
      `• ${formatTitle(line.item)} — ${line.ml} ${copy.mlUnit}${qtyPart} (${formatEuro(line.lineTotal, lang)})`,
    );
  }
  parts.push("");
  parts.push(copy.total(summary.totalMl, formatEuro(summary.totalEur, lang)));
  parts.push(`${copy.deliveryLabel}: ${copy.pickup}`);
  return parts.join("\n").trim();
}
