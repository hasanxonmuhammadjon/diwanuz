// Shared classification of the corpus: peoples/languages, eras, topics. Safe for client code.

export interface Language {
  code: string;
  /** People, as a browsing label: "Qozoq". */
  name: string;
  native: string;
  branch: "O'g'uz" | "Qarluq" | "Qipchoq" | "Sibir" | "O'g'ur";
  rtl?: boolean;
  /** Script of the texts; Cyrillic and Arabic get an automatic Latin view. */
  script: "latin" | "cyrillic" | "arabic";
}

export const LANGUAGES: Language[] = [
  { code: "uz", name: "O'zbek", native: "O'zbekcha", branch: "Qarluq", script: "latin" },
  { code: "tr", name: "Turk", native: "Türkçe", branch: "O'g'uz", script: "latin" },
  { code: "az", name: "Ozarbayjon", native: "Azərbaycanca", branch: "O'g'uz", script: "latin" },
  { code: "kk", name: "Qozoq", native: "Қазақша", branch: "Qipchoq", script: "cyrillic" },
  { code: "tk", name: "Turkman", native: "Türkmençe", branch: "O'g'uz", script: "latin" },
  { code: "ky", name: "Qirg'iz", native: "Кыргызча", branch: "Qipchoq", script: "cyrillic" },
  { code: "tt", name: "Tatar", native: "Татарча", branch: "Qipchoq", script: "cyrillic" },
  { code: "ug", name: "Uyg'ur", native: "ئۇيغۇرچە", branch: "Qarluq", rtl: true, script: "arabic" },
  { code: "ba", name: "Boshqird", native: "Башҡортса", branch: "Qipchoq", script: "cyrillic" },
  { code: "crh", name: "Qrim-tatar", native: "Qırımtatarca", branch: "Qipchoq", script: "latin" },
  { code: "kaa", name: "Qoraqalpoq", native: "Qaraqalpaqsha", branch: "Qipchoq", script: "latin" },
  { code: "gag", name: "Gagauz", native: "Gagauzça", branch: "O'g'uz", script: "latin" },
  { code: "kum", name: "Qumiq", native: "Къумукъча", branch: "Qipchoq", script: "cyrillic" },
  { code: "krc", name: "Qorachoy-bolqor", native: "Къарачай-малкъар", branch: "Qipchoq", script: "cyrillic" },
  { code: "nog", name: "No'g'ay", native: "Ногайша", branch: "Qipchoq", script: "cyrillic" },
  { code: "sah", name: "Saxa (yoqut)", native: "Саха тыла", branch: "Sibir", script: "cyrillic" },
  { code: "cv", name: "Chuvash", native: "Чӑвашла", branch: "O'g'ur", script: "cyrillic" },
  { code: "tyv", name: "Tuva", native: "Тыва дыл", branch: "Sibir", script: "cyrillic" },
  { code: "alt", name: "Oltoy", native: "Алтай тил", branch: "Sibir", script: "cyrillic" },
  { code: "kjh", name: "Xakas", native: "Хакас тили", branch: "Sibir", script: "cyrillic" },
];

export const getLanguage = (code: string) => LANGUAGES.find((l) => l.code === code);

export interface Era {
  slug: string;
  name: string;
  span: string;
}

export const ERAS: Era[] = [
  { slug: "qadimgi", name: "Qadimgi turkiy davr", span: "XII asrgacha" },
  { slug: "ortaasr", name: "O'rta asrlar", span: "XIII–XIV asrlar" },
  { slug: "mumtoz", name: "Mumtoz davr", span: "XV–XVI asrlar" },
  { slug: "xvii-xviii", name: "XVII–XVIII asrlar", span: "XVII–XVIII asrlar" },
  { slug: "xix", name: "XIX asr", span: "XIX asr" },
  { slug: "uygonish", name: "Milliy uyg'onish", span: "XIX asr oxiri – 1930-yillar" },
  { slug: "xalq", name: "Xalq og'zaki ijodi", span: "Muallifi noma'lum" },
];

export const getEra = (slug: string) => ERAS.find((e) => e.slug === slug);

export interface Topic {
  slug: string;
  name: string;
  /** Mood wording used on the home page grid. */
  mood: string;
}

export const TOPICS: Topic[] = [
  { slug: "ishq", name: "Ishq", mood: "Ishq harorati" },
  { slug: "hijron", name: "Hijron", mood: "Ayriliq damlari" },
  { slug: "gam", name: "G'am", mood: "G'amgin onlar" },
  { slug: "tabiat", name: "Tabiat", mood: "Tabiat go'zalligi" },
  { slug: "hikmat", name: "Hikmat", mood: "Hikmat nuri" },
  { slug: "tasavvuf", name: "Tasavvuf", mood: "Ruh sokinligi" },
  { slug: "vatan", name: "Vatan", mood: "Vatan mehri" },
  { slug: "ozodlik", name: "Ozodlik", mood: "Ozodlik sadosi" },
  { slug: "ijtimoiy", name: "Jamiyat", mood: "Zamon dardi" },
  { slug: "umr", name: "Umr", mood: "Umr o'ylari" },
  { slug: "marsiya", name: "Marsiya", mood: "Yaqinlar xotirasi" },
  { slug: "dostlik", name: "Do'stlik", mood: "Do'stlik qadri" },
  { slug: "hajv", name: "Hajv", mood: "Hajv va kulgi" },
  { slug: "madh", name: "Madh", mood: "Madh va olqish" },
  { slug: "bolalar", name: "Bolalar", mood: "Bolalar uchun" },
];

export const getTopic = (slug: string) => TOPICS.find((t) => t.slug === slug);

export const GENDER_LABEL = { m: "Shoirlar", f: "Shoiralar" } as const;

export interface Country {
  slug: string;
  name: string;
  native: string;
  kind: "davlat" | "hudud";
  /** Literary languages read there, first is the main one. */
  languages: string[];
  /** Interface language offered first to readers from here. */
  ui: string;
}

export const COUNTRIES: Country[] = [
  { slug: "ozbekiston", name: "O'zbekiston", native: "O'zbekiston", kind: "davlat", languages: ["uz", "kaa"], ui: "uz" },
  { slug: "turkiya", name: "Turkiya", native: "Türkiye", kind: "davlat", languages: ["tr"], ui: "tr" },
  { slug: "ozarbayjon", name: "Ozarbayjon", native: "Azərbaycan", kind: "davlat", languages: ["az"], ui: "az" },
  { slug: "qozogiston", name: "Qozog'iston", native: "Қазақстан", kind: "davlat", languages: ["kk"], ui: "kk" },
  { slug: "qirgiziston", name: "Qirg'iziston", native: "Кыргызстан", kind: "davlat", languages: ["ky"], ui: "ky" },
  { slug: "turkmaniston", name: "Turkmaniston", native: "Türkmenistan", kind: "davlat", languages: ["tk"], ui: "tk" },
  { slug: "tatariston", name: "Tatariston", native: "Татарстан", kind: "hudud", languages: ["tt"], ui: "tt" },
  { slug: "boshqirdiston", name: "Boshqirdiston", native: "Башҡортостан", kind: "hudud", languages: ["ba"], ui: "ru" },
  { slug: "qoraqalpogiston", name: "Qoraqalpog'iston", native: "Qaraqalpaqstan", kind: "hudud", languages: ["kaa"], ui: "uz" },
  { slug: "uygur", name: "Uyg'ur diyori", native: "ئۇيغۇر", kind: "hudud", languages: ["ug"], ui: "uz" },
  { slug: "qrim", name: "Qrim", native: "Qırım", kind: "hudud", languages: ["crh"], ui: "tr" },
  { slug: "gagauziya", name: "Gagauziya", native: "Gagauziya", kind: "hudud", languages: ["gag"], ui: "tr" },
  { slug: "chuvashiya", name: "Chuvashiya", native: "Чӑваш Ен", kind: "hudud", languages: ["cv"], ui: "ru" },
  { slug: "saxa", name: "Saxa (Yoqutiston)", native: "Саха Сирэ", kind: "hudud", languages: ["sah"], ui: "ru" },
  { slug: "tuva", name: "Tuva", native: "Тыва", kind: "hudud", languages: ["tyv"], ui: "ru" },
  { slug: "oltoy", name: "Oltoy", native: "Алтай", kind: "hudud", languages: ["alt"], ui: "ru" },
  { slug: "xakasiya", name: "Xakasiya", native: "Хакасия", kind: "hudud", languages: ["kjh"], ui: "ru" },
  { slug: "shimoliy-kavkaz", name: "Shimoliy Kavkaz", native: "Къарачай-Малкъар · Къумукъ · Ногай", kind: "hudud", languages: ["krc", "kum", "nog"], ui: "ru" },
];

export const getCountry = (slug: string) => COUNTRIES.find((c) => c.slug === slug);
