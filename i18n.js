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
    navHowTo: "How to order",
    contact: "Contact",
    pageTitle: "Decant catalog",
    howToTitle: "How to order",
    howToSteps: [
      "Add whatever you'd like to try to the cart, 2 or 5 ml each.",
      "In the cart, tap “Order on Telegram” or “Order on WhatsApp”. In WhatsApp your list is already typed; in Telegram, paste it into the chat.",
      "I'll reply the same day, and we'll agree on where you can pick it up.",
    ],
    howToDelivery: "We meet in Riga: Purvciems or the centre, exact spot agreed in chat.",
    cartEmptyPopular: "Popular to start with",
    cartMorePopular: "More popular scents",
    search: "Scent or brand",
    filters: "Filters",
    showResults: (n) => `Show ${n} ${n === 1 ? "scent" : "scents"}`,
    clearFilters: "Reset all",
    all: "All",
    genderLabel: "For",
    genderMen: "Men",
    genderWomen: "Women",
    genderOf: { men: "for men", women: "for women", unisex: "unisex" },
    weatherLabel: "Weather",
    weatherAll: "Any weather",
    weatherWarm: "Warm",
    weatherCool: "Cool",
    familyLabel: "Scent family",
    dnaLabel: "Inspired by house",
    dnaAll: "Inspired by any house",
    brandAll: "All brands",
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
    showing: (n, total) => (n === total ? `${total} scents` : `${n} of ${total}`),
    emptyTitle: "No matching scents",
    emptySub: "Try another original name or reset filters",
    loadErrorTitle: "Could not load catalog",
    loadErrorSub: "Check your connection and try again",
    retry: "Retry",
    ml: (n) => `${n} ml`,
    inspiredDisclaimer: "It is a different scent, not a copy. You can start with 2 ml.",
    mainNotesTitle: "Main notes",
    cart: "Cart",
    cartEmpty: "Your cart is empty. Pick 2 ml or 5 ml on any fragrance in the catalog",
    pickup: "Pickup in Riga: Purvciems or centre",
    availabilityNote: "Availability confirmed in chat",
    totalLabel: "Total",
    sendTelegram: "Order on Telegram",
    sendWhatsApp: "Order on WhatsApp",
    clearList: "Clear",
    clearedUndo: "Cart cleared",
    undo: "Undo",
    copiedBanner: "Order copied. Paste it in Telegram:",
    copyFailedBanner: "Could not copy automatically — copy the text below and open Telegram:",
    openTelegramDirect: "Open Telegram chat",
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
    ariaClose: "Close",
    ariaFilters: "Filters",
    ariaCart: "Cart",
    ariaMainNav: "Main navigation",
    ariaLang: "Language",
    ariaDecrease: "Decrease quantity",
    ariaIncrease: "Increase quantity",
    ariaOrderText: "Order text",
    accords: {
      all: "All families",
      fresh: "Fresh & citrus",
      sweet: "Sweet & vanilla",
      spicy: "Warm spicy",
      woody: "Woody & vetiver",
      smoky: "Oud, leather & smoke",
      fruity: "Fruity & tropical",
      floral: "Floral & powdery",
    },
  },
  lv: {
    clubName: "Riga Perfume Club",
    navHowTo: "Kā pasūtīt",
    contact: "Saziņa",
    pageTitle: "Dekantu katalogs",
    howToTitle: "Kā pasūtīt",
    howToSteps: [
      "Ielieciet grozā visu, ko gribas pamēģināt: pa 2 vai 5 ml.",
      "Grozā nospiediet «Pasūtīt Telegram» vai «Pasūtīt WhatsApp». WhatsApp saraksts jau būs ierakstīts, Telegram tas jāielīmē čatā.",
      "Atbildēšu tajā pašā dienā, un vienosimies, kur jums ērti saņemt pasūtījumu.",
    ],
    howToDelivery: "Tiekamies Rīgā: Purvciemā vai centrā, precīzu vietu sarunāsim čatā.",
    cartEmptyPopular: "Populārākie sākumam",
    cartMorePopular: "Vēl populāri aromāti",
    search: "Aromāts vai zīmols",
    filters: "Filtri",
    showResults: (n) => `Parādīt ${pluralLv(n, "aromātu", "aromātus")}`,
    clearFilters: "Notīrīt visu",
    all: "Visi",
    genderLabel: "Kam",
    genderMen: "Vīriešiem",
    genderWomen: "Sievietēm",
    genderOf: { men: "vīriešiem", women: "sievietēm", unisex: "unisekss" },
    weatherLabel: "Laikapstākļi",
    weatherAll: "Jebkurš laiks",
    weatherWarm: "Silts",
    weatherCool: "Vēss",
    familyLabel: "Virziens",
    dnaLabel: "Oriģināla nams",
    dnaAll: "Līdzīgi jebkuram zīmolam",
    brandAll: "Visi zīmoli",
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
    showing: (n, total) => (n === total ? `${pluralLv(total, "aromāts", "aromāti")}` : `${n} no ${total}`),
    emptyTitle: "Nekas netika atrasts",
    emptySub: "Pamēģini citu oriģinālu vai notīri filtrus",
    loadErrorTitle: "Neizdevās ielādēt katalogu",
    loadErrorSub: "Pārbaudi savienojumu un mēģini vēlreiz",
    retry: "Mēģināt vēlreiz",
    ml: (n) => `${n} ml`,
    inspiredDisclaimer: "Tas ir cits aromāts, nevis kopija. Var sākt ar 2 ml.",
    mainNotesTitle: "Galvenās notis",
    cart: "Grozs",
    cartEmpty: "Grozs ir tukšs. Izvēlies 2 ml vai 5 ml pie jebkura aromāta katalogā",
    pickup: "Tikšanās Rīgā: Purvciems vai centrs",
    availabilityNote: "Pieejamību apstiprināsim čatā",
    totalLabel: "Kopā",
    sendTelegram: "Pasūtīt Telegram",
    sendWhatsApp: "Pasūtīt WhatsApp",
    clearList: "Notīrīt",
    clearedUndo: "Grozs notīrīts",
    undo: "Atcelt",
    copiedBanner: "Pasūtījums nokopēts. Ielīmē to Telegram čatā:",
    copyFailedBanner: "Automātiski nokopēt neizdevās — nokopē tekstu zemāk un atver Telegram:",
    openTelegramDirect: "Atvērt Telegram čatu",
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
    ariaClose: "Aizvērt",
    ariaFilters: "Filtri",
    ariaCart: "Grozs",
    ariaMainNav: "Galvenā navigācija",
    ariaLang: "Valoda",
    ariaDecrease: "Samazināt daudzumu",
    ariaIncrease: "Palielināt daudzumu",
    ariaOrderText: "Pasūtījuma teksts",
    accords: {
      all: "Visi virzieni",
      fresh: "Svaigi, citrusu",
      sweet: "Saldi, vaniļas",
      spicy: "Silti, pikanti",
      woody: "Koksnes, vetivērijas",
      smoky: "Ūds, āda, dūmi",
      fruity: "Augļu, tropiski",
      floral: "Ziedu, pūdera",
    },
  },
  ru: {
    clubName: "Riga Perfume Club",
    navHowTo: "Как заказать",
    contact: "Связь",
    pageTitle: "Каталог отливантов",
    howToTitle: "Как заказать",
    howToSteps: [
      "Добавьте в корзину всё, что хочется попробовать: по 2 или 5 мл.",
      "Нажмите в корзине «Заказать в Telegram» или «Заказать в WhatsApp». В WhatsApp список уже будет в сообщении, в Telegram его нужно вставить в чат.",
      "Отвечу в тот же день, и договоримся, где вам удобно забрать заказ.",
    ],
    howToDelivery: "Встречаемся в Риге: Пурвциемс или центр, точное место выберем в чате.",
    cartEmptyPopular: "Популярные для старта",
    cartMorePopular: "Ещё популярные",
    search: "Аромат или бренд",
    filters: "Фильтры",
    showResults: (n) => `Показать ${pluralRu(n, "аромат", "аромата", "ароматов")}`,
    clearFilters: "Сбросить всё",
    all: "Все",
    genderLabel: "Кому",
    genderMen: "Мужчинам",
    genderWomen: "Женщинам",
    genderOf: { men: "мужской", women: "женский", unisex: "унисекс" },
    weatherLabel: "Погода",
    weatherAll: "Любая погода",
    weatherWarm: "Тёплая",
    weatherCool: "Прохладная",
    familyLabel: "Направление",
    dnaLabel: "Дом-оригинал",
    dnaAll: "Похожи на любой бренд",
    brandAll: "Все бренды",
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
    showing: (n, total) => (n === total ? pluralRu(total, "аромат", "аромата", "ароматов") : `${n} из ${total}`),
    emptyTitle: "Ничего не найдено",
    emptySub: "Попробуйте другое название оригинала или сбросьте фильтры",
    loadErrorTitle: "Не удалось загрузить каталог",
    loadErrorSub: "Проверьте подключение и попробуйте ещё раз",
    retry: "Повторить",
    ml: (n) => `${n} мл`,
    inspiredDisclaimer: "Это другой аромат, не копия. Можно начать с 2 мл.",
    mainNotesTitle: "Основные ноты",
    cart: "Корзина",
    cartEmpty: "Корзина пуста. Добавьте 2 мл или 5 мл у любого аромата в каталоге",
    pickup: "Встреча в Риге: Пурвциемс или центр",
    availabilityNote: "Наличие подтвердим в чате",
    totalLabel: "Итого",
    sendTelegram: "Заказать в Telegram",
    sendWhatsApp: "Заказать в WhatsApp",
    clearList: "Очистить",
    clearedUndo: "Корзина очищена",
    undo: "Вернуть",
    copiedBanner: "Заказ скопирован. Вставьте его в чат Telegram:",
    copyFailedBanner: "Не удалось скопировать автоматически — скопируйте текст ниже и откройте Telegram:",
    openTelegramDirect: "Открыть чат в Telegram",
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
    ariaClose: "Закрыть",
    ariaFilters: "Фильтры",
    ariaCart: "Корзина",
    ariaMainNav: "Основная навигация",
    ariaLang: "Язык",
    ariaDecrease: "Уменьшить количество",
    ariaIncrease: "Увеличить количество",
    ariaOrderText: "Текст заказа",
    accords: {
      all: "Все направления",
      fresh: "Свежие, цитрусовые",
      sweet: "Сладкие, ванильные",
      spicy: "Пряные, тёплые",
      woody: "Древесные, ветивер",
      smoky: "Уд, кожа, дым",
      fruity: "Фруктовые, тропические",
      floral: "Цветочные, пудровые",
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
  // The owner sells in Riga: a new visitor always starts in Latvian
  return "lv";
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
