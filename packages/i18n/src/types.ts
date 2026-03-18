/** Supported locales for player-facing content. */
export const SUPPORTED_LOCALES = ["de", "en", "es", "fr"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

/** A dictionary mapping translation keys to template strings. */
export type TranslationDict = Record<string, string>;

/**
 * A complete set of translations for all supported locales.
 * Each locale maps to a flat key-value dictionary.
 */
export type TranslationSet = Record<Locale, TranslationDict>;
