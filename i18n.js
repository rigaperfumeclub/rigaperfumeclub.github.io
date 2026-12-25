function pluralRu(n, one, few, many) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return `${n} ${one}`;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} ${few}`;
  return `${n} ${many}`;
}

function pluralLv(n, one, many) {
  if (n % 10 === 1 && n % 100 !== 11) return `${n} ${one}`;
  return `${n} ${many}`;
}

export const I18N = {
  en: {
    clubName: "Riga Perfume Club",
    navCatalog: "Catalog",
    navBundles: "Bundles",
    navHowTo: "How to order",
    soonTag: "soon",
    pageTitle: "Decant catalog",
    introLine: (minPrice) => `Selling my personal collection · 2 & 5 ml spray decants, from ${minPrice}`,
    howToTitle: "How to order",
    howToSteps: [
      "Pick 2 or 5 ml — scents go straight into your cart. Spray vial with a printed label.",
      "Tap “Copy order & open Telegram” and paste the text into the chat.",
      "I reply the same day to confirm availability and arrange pickup or a parcel locker.",
    ],
    howToDelivery: "Riga pickup: Purvciems or centre (exact spot in chat). Omniva / DPD: from ~€2.50.",
    cartEmptyPopular: "Popular to start with",
    parcelSmallTip: "Delivery starts at ~€2.50 — better value with a few scents together",
    search: "Scent, brand or original",
    filters: "Filters",
    showResults: (n) => `Show ${n} ${n === 1 ? "scent" : "scents"}`,
    clearFilters: "Reset all",
    all: "All",
    weatherLabel: "Weather",
    weatherWarm: "Warm",
    weatherCool: "Cool",
    familyLabel: "Scent family",
    dnaLabel: "Inspired by house",
    brandLabel: "Brand",
    sortLabel: "Sort",
    sortPopular: "Most popular",
    sortRating: "Fragrantica rating",
    sortDna: "By original",
    sortBrand: "By brand A–Z",
    sortNewest: "Newest first",
    sortName: "Name A–Z",
    ratingLabel: "Fragrantica",
    otherNiche: "Other niche & designer",
    originalScents: "Original compositions",
    showing: (n, total) => (n === total ? `${total} scents` : `${n} of ${total}`),
    emptyTitle: "No matching scents",
    emptySub: "Try another original name or reset filters",
    loadErrorTitle: "Could not load catalog",
    loadErrorSub: "Check your connection and try again",
    retry: "Retry",
    ml: (n) => `${n} ml`,
    inspiredPrefix: "Similar to",
    cart: "Cart",
    cartEmpty: "Your cart is empty. Pick 2 ml or 5 ml on any fragrance in the catalog",
    handoff: "Handoff",
    pickup: "Riga pickup",
    parcel: "Omniva / DPD",
    parcelNote: "Delivery is not included — paid separately, from ~€2.50, exact cost confirmed in chat",
    availabilityNote: "Availability confirmed in chat",
    totalLabel: "Total",
    sendTelegram: "Copy order & open Telegram",
    copyOnly: "Copy order text",
    clearList: "Clear",
    clearedUndo: "Cart cleared",
    undo: "Undo",
    copiedBanner: "Order copied. Paste it in Telegram:",
    copyFailedBanner: "Could not copy automatically — copy the text below and open Telegram:",
    openTelegramDirect: "Open Telegram chat",
    copiedToast: "Order copied to clipboard",
    copyFailedToast: "Copy manually from the box",
    linkCopiedToast: "Link copied",
    shareBtn: "Share",
    openInTelegram: "Open post in Telegram",
    pyramidTitle: "Olfactory pyramid",
    noteTop: "Top",
    noteHeart: "Heart",
    noteBase: "Base",
    accordsTitle: "Main accords",
    wearSeasons: "Seasons",
    wearTime: "Time",
    timeDay: "Day",
    timeNight: "Evening",
    timeBoth: "Day & evening",
    seasons: { spring: "Spring", summer: "Summer", autumn: "Autumn", winter: "Winter" },
    vialsCount: (n) => `${n} ${n === 1 ? "item" : "items"}`,
    bundlesTitle: "Bundles",
    bundlesSub: "Curated decant sets — coming soon",
    bundlesEmptyTitle: "Sets are in preparation",
    bundlesEmptyDesc:
      "We are putting together themed discovery sets (for example: winter gourmands, summer freshies, and niche highlights). Until they are live, you can build your own set in the catalog.",
    bundlesCta: "Browse catalog",
    ariaClose: "Close",
    ariaFilters: "Filters",
    ariaCart: "Cart",
    ariaMainNav: "Main navigation",
    ariaLang: "Language",
    ariaDecrease: "Decrease quantity",
    ariaIncrease: "Increase quantity",
    accords: {
      all: "All families",
      fresh: "Fresh & citrus",
      sweet: "Sweet & vanilla",
      spicy: "Warm spicy",
      woody: "Woody & vetiver",
      smoky: "Oud, leather & smoke",
      fruity: "Fruity & tropical",
      floral: "Floral & iris",
    },
  },
  lv: {
    clubName: "Riga Perfume Club",
    navCatalog: "Katalogs",
    navBundles: "Komplekti",
    navHowTo: "Kā pasūtīt",
    soonTag: "drīz",
    pageTitle: "Dekantu katalogs",
    introLine: (minPrice) => `Izpārdodu personīgo kolekciju · 2 un 5 ml dekanti ar izsmidzinātāju, no ${minPrice}`,
    howToTitle: "Kā pasūtīt",
    howToSteps: [
      "Izvēlieties 2 vai 5 ml — aromāti tiks pievienoti grozam. Flakons ar izsmidzinātāju un drukātu nosaukumu.",
      "Nospiediet «Kopēt pasūtījumu un atvērt Telegram» un ielīmējiet tekstu čatā.",
      "Atbildēšu tajā pašā dienā: apstiprināšu pieejamību un vienosimies par tikšanos vai pakomātu.",
    ],
    howToDelivery: "Tikšanās Rīgā: Purvciems vai centrs (precīzu vietu sarunāsim čatā). Omniva / DPD: no ~2,50 €.",
    cartEmptyPopular: "Populārākie sākumam",
    parcelSmallTip: "Piegāde no ~2,50 €, izdevīgāk paņemt vairākus aromātus uzreiz",
    search: "Aromāts, zīmols vai oriģināls",
    filters: "Filtri",
    showResults: (n) => `Parādīt ${pluralLv(n, "aromātu", "aromātus")}`,
    clearFilters: "Notīrīt visu",
    all: "Visi",
    weatherLabel: "Laikapstākļi",
    weatherWarm: "Silts",
    weatherCool: "Vēss",
    familyLabel: "Virziens",
    dnaLabel: "Oriģināla nams",
    brandLabel: "Zīmols",
    sortLabel: "Kārtot",
    sortPopular: "Populārākie",
    sortRating: "Pēc Fragrantica vērtējuma",
    sortDna: "Pēc oriģināla",
    sortBrand: "Pēc zīmola A–Z",
    sortNewest: "Jaunākie",
    sortName: "Nosaukums A–Z",
    ratingLabel: "Fragrantica",
    otherNiche: "Citi nišas un dizaineru",
    originalScents: "Oriģinālas kompozīcijas",
    showing: (n, total) => (n === total ? `${pluralLv(total, "aromāts", "aromāti")}` : `${n} no ${total}`),
    emptyTitle: "Nekas netika atrasts",
    emptySub: "Pamēģini citu oriģinālu vai notīri filtrus",
    loadErrorTitle: "Neizdevās ielādēt katalogu",
    loadErrorSub: "Pārbaudi savienojumu un mēģini vēlreiz",
    retry: "Mēģināt vēlreiz",
    ml: (n) => `${n} ml`,
    inspiredPrefix: "Līdzīgs",
    cart: "Grozs",
    cartEmpty: "Grozs ir tukšs. Izvēlies 2 ml vai 5 ml pie jebkura aromāta katalogā",
    handoff: "Saņemšana",
    pickup: "Tikšanās Rīgā",
    parcel: "Omniva / DPD",
    parcelNote: "Piegāde nav iekļauta summā — apmaksa atsevišķi, no ~2,50 €, precīzu summu apstiprināsim čatā",
    availabilityNote: "Pieejamību apstiprināsim čatā",
    totalLabel: "Kopā",
    sendTelegram: "Kopēt pasūtījumu un atvērt Telegram",
    copyOnly: "Kopēt tekstu",
    clearList: "Notīrīt",
    clearedUndo: "Grozs notīrīts",
    undo: "Atcelt",
    copiedBanner: "Pasūtījums nokopēts. Ielīmē to Telegram čatā:",
    copyFailedBanner: "Automātiski nokopēt neizdevās — nokopē tekstu zemāk un atver Telegram:",
    openTelegramDirect: "Atvērt Telegram čatu",
    copiedToast: "Pasūtījums nokopēts",
    copyFailedToast: "Nokopē tekstu no lauka",
    linkCopiedToast: "Saite nokopēta",
    shareBtn: "Kopīgot",
    openInTelegram: "Atvērt ierakstu Telegram",
    pyramidTitle: "Smaržu piramīda",
    noteTop: "Augšējās",
    noteHeart: "Sirds",
    noteBase: "Bāzes",
    accordsTitle: "Galvenie akordi",
    wearSeasons: "Sezonas",
    wearTime: "Laiks",
    timeDay: "Diena",
    timeNight: "Vakars",
    timeBoth: "Diena un vakars",
    seasons: { spring: "Pavasaris", summer: "Vasara", autumn: "Rudens", winter: "Ziema" },
    vialsCount: (n) => pluralLv(n, "pozīcija", "pozīcijas"),
    bundlesTitle: "Komplekti",
    bundlesSub: "Gatavi dekantu komplekti — drīzumā",
    bundlesEmptyTitle: "Komplekti tiek gatavoti",
    bundlesEmptyDesc:
      "Drīz šeit būs tematiski komplekti iepazīšanai (piemēram, vasaras svaigie, ziemas saldie vai nišas izlases). Pagaidām savu komplektu vari salikt katalogā.",
    bundlesCta: "Atvērt katalogu",
    ariaClose: "Aizvērt",
    ariaFilters: "Filtri",
    ariaCart: "Grozs",
    ariaMainNav: "Galvenā navigācija",
    ariaLang: "Valoda",
    ariaDecrease: "Samazināt daudzumu",
    ariaIncrease: "Palielināt daudzumu",
    accords: {
      all: "Visi virzieni",
      fresh: "Svaigi un citrusaugļi",
      sweet: "Saldi un vaniļa",
      spicy: "Silts un pikants",
      woody: "Koksne un vetivērija",
      smoky: "Ūds, āda un dūmi",
      fruity: "Augļu un tropiski",
      floral: "Ziedu un īriss",
    },
  },
  ru: {
    clubName: "Riga Perfume Club",
    navCatalog: "Каталог",
    navBundles: "Комплекты",
    navHowTo: "Как заказать",
    soonTag: "скоро",
    pageTitle: "Каталог отливантов",
    introLine: (minPrice) => `Распродаю личную коллекцию · отливанты 2 и 5 мл со спреем, от ${minPrice}`,
    howToTitle: "Как заказать",
    howToSteps: [
      "Выберите 2 или 5 мл — ароматы попадут в корзину. Флакон со спреем, подписан напечатанным названием.",
      "Нажмите «Скопировать заказ и открыть Telegram» и вставьте текст в чат.",
      "Отвечу в тот же день: подтвержу наличие и договоримся о встрече или пакомате.",
    ],
    howToDelivery: "Встреча в Риге: Пурвциемс или центр (точное место в чате). Omniva / DPD: от ~2,50 €.",
    cartEmptyPopular: "Популярные для старта",
    parcelSmallTip: "Доставка от ~2,50 €, выгоднее взять несколько ароматов сразу",
    search: "Аромат, бренд или оригинал",
    filters: "Фильтры",
    showResults: (n) => `Показать ${pluralRu(n, "аромат", "аромата", "ароматов")}`,
    clearFilters: "Сбросить всё",
    all: "Все",
    weatherLabel: "Погода",
    weatherWarm: "Тёплая",
    weatherCool: "Прохладная",
    familyLabel: "Направление",
    dnaLabel: "Дом-оригинал",
    brandLabel: "Бренд",
    sortLabel: "Сортировка",
    sortPopular: "Популярные",
    sortRating: "По рейтингу Fragrantica",
    sortDna: "По оригиналу",
    sortBrand: "По бренду A–Z",
    sortNewest: "Сначала новые",
    sortName: "По названию A–Z",
    ratingLabel: "Fragrantica",
    otherNiche: "Другая ниша и люкс",
    originalScents: "Самостоятельные ароматы",
    showing: (n, total) => (n === total ? pluralRu(total, "аромат", "аромата", "ароматов") : `${n} из ${total}`),
    emptyTitle: "Ничего не найдено",
    emptySub: "Попробуйте другое название оригинала или сбросьте фильтры",
    loadErrorTitle: "Не удалось загрузить каталог",
    loadErrorSub: "Проверьте подключение и попробуйте ещё раз",
    retry: "Повторить",
    ml: (n) => `${n} мл`,
    inspiredPrefix: "Похож на",
    cart: "Корзина",
    cartEmpty: "Корзина пуста. Добавьте 2 мл или 5 мл у любого аромата в каталоге",
    handoff: "Получение",
    pickup: "Самовывоз в Риге",
    parcel: "Omniva / DPD",
    parcelNote: "Доставка не входит в сумму — оплачивается отдельно, от ~2,50 €, точную сумму подтвердим в чате",
    availabilityNote: "Наличие подтвердим в чате",
    totalLabel: "Итого",
    sendTelegram: "Скопировать заказ и открыть Telegram",
    copyOnly: "Скопировать текст",
    clearList: "Очистить",
    clearedUndo: "Корзина очищена",
    undo: "Вернуть",
    copiedBanner: "Заказ скопирован. Вставьте его в чат Telegram:",
    copyFailedBanner: "Не удалось скопировать автоматически — скопируйте текст ниже и откройте Telegram:",
    openTelegramDirect: "Открыть чат в Telegram",
    copiedToast: "Заказ скопирован",
    copyFailedToast: "Скопируйте текст из поля ниже",
    linkCopiedToast: "Ссылка скопирована",
    shareBtn: "Поделиться",
    openInTelegram: "Открыть пост в Telegram",
    pyramidTitle: "Пирамида аромата",
    noteTop: "Верхние",
    noteHeart: "Сердце",
    noteBase: "База",
    accordsTitle: "Главные аккорды",
    wearSeasons: "Сезоны",
    wearTime: "Время",
    timeDay: "День",
    timeNight: "Вечер",
    timeBoth: "День и вечер",
    seasons: { spring: "Весна", summer: "Лето", autumn: "Осень", winter: "Зима" },
    vialsCount: (n) => pluralRu(n, "позиция", "позиции", "позиций"),
    bundlesTitle: "Комплекты",
    bundlesSub: "Готовые наборы отливантов — скоро",
    bundlesEmptyTitle: "Комплекты в разработке",
    bundlesEmptyDesc:
      "Скоро здесь появятся готовые наборы для знакомства с разными направлениями (например, летние свежие, зимняя гурманика, хиты нишевых домов). Пока можно собрать свой набор в каталоге.",
    bundlesCta: "Перейти в каталог",
    ariaClose: "Закрыть",
    ariaFilters: "Фильтры",
    ariaCart: "Корзина",
    ariaMainNav: "Основная навигация",
    ariaLang: "Язык",
    ariaDecrease: "Уменьшить количество",
    ariaIncrease: "Увеличить количество",
    accords: {
      all: "Все направления",
      fresh: "Свежие и цитрусы",
      sweet: "Сладкие и ваниль",
      spicy: "Пряные и тёплые",
      woody: "Древесные и ветивер",
      smoky: "Уд, кожа и дым",
      fruity: "Фруктовые и тропики",
      floral: "Цветочные и ирис",
    },
  },
};

export const ACCORD_KEYS = ["all", "fresh", "sweet", "spicy", "woody", "smoky", "fruity", "floral"];

export function detectLang() {
  const params = new URLSearchParams(window.location.search);
  const q = (params.get("lang") || "").toLowerCase();
  if (["en", "lv", "ru"].includes(q)) return q;
  try {
    const saved = localStorage.getItem("rpc_lang_v2");
    if (saved && ["en", "lv", "ru"].includes(saved)) return saved;
  } catch {
    // ignore
  }
  const nav = (navigator.language || "en").toLowerCase();
  if (nav.startsWith("ru")) return "ru";
  if (nav.startsWith("lv")) return "lv";
  return "en";
}

export function saveLang(lang) {
  try {
    localStorage.setItem("rpc_lang_v2", lang);
  } catch {
    // ignore
  }
}

export function loadBag() {
  try {
    const raw = localStorage.getItem("rpc_decant_bag_v2");
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBag(bag) {
  try {
    localStorage.setItem("rpc_decant_bag_v2", JSON.stringify(bag));
  } catch {
    // ignore
  }
}

export function loadDelivery() {
  try {
    const v = localStorage.getItem("rpc_delivery_v2");
    return v === "parcel" ? "parcel" : "pickup";
  } catch {
    return "pickup";
  }
}

export function saveDelivery(val) {
  try {
    localStorage.setItem("rpc_delivery_v2", val === "parcel" ? "parcel" : "pickup");
  } catch {
    // ignore
  }
}

export function esc(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function copyToClipboardSync(text) {
  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.position = "fixed";
    el.style.opacity = "0";
    el.style.left = "-9999px";
    el.style.top = "0";
    document.body.appendChild(el);
    el.focus();
    el.select();
    el.setSelectionRange(0, el.value.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return Boolean(ok);
  } catch {
    return false;
  }
}

export async function copyToClipboard(text) {
  if (copyToClipboardSync(text)) return true;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}
