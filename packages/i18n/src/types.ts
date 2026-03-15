/** Supported locales for player-facing content. */
export type Locale = "de" | "en" | "es" | "fr";

/** A dictionary mapping translation keys to template strings. */
export type TranslationDict = Record<string, string>;

/**
 * A complete set of translations for all supported locales.
 * Each locale maps to a flat key-value dictionary.
 */
export type TranslationSet = Record<Locale, TranslationDict>;
