import en from "@/locales/en.json";
import sv from "@/locales/sv.json";

/** @type {Record<string, typeof en>} */
const catalogs = { en, sv };

export const DEFAULT_LOCALE = "en";

/** Cookie used for auth-page copy before a session exists. */
export const AUTH_PREFERRED_LOCALE_COOKIE = "preferred_locale";

/** @param {unknown} value */
export function normalizeLocale(value) {
  const s = typeof value === "string" ? value.toLowerCase() : "";
  if (s === "sv" || s === "en") return s;
  return DEFAULT_LOCALE;
}

/** @param {string} locale */
export function getCatalog(locale) {
  return catalogs[normalizeLocale(locale)] ?? catalogs.en;
}

/**
 * @param {string} locale
 * @returns {(key: string) => string}
 */
export function getTranslator(locale) {
  const catalog = getCatalog(locale);
  return (key) => {
    const v = getByPath(catalog, key);
    return typeof v === "string" ? v : key;
  };
}

/**
 * @param {(key: string) => string} t
 */
export function getLanguageFormLabels(t) {
  return {
    languageSection: t("settings.languageSection"),
    languageDescription: t("settings.languageDescription"),
    languageLabel: t("settings.languageLabel"),
    languageEnglish: t("settings.languageEnglish"),
    languageSwedish: t("settings.languageSwedish"),
    save: t("settings.save"),
    saving: t("settings.saving"),
    saved: t("settings.saved"),
    error: t("settings.error"),
  };
}

/**
 * @param {unknown} obj
 * @param {string} path dot-separated
 */
function getByPath(obj, path) {
  const parts = path.split(".");
  let cur = obj;
  for (const p of parts) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = /** @type {Record<string, unknown>} */ (cur)[p];
  }
  return cur;
}
