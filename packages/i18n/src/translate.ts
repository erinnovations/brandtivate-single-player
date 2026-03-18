import { platformTranslations } from "./translations";
import { type Locale, SUPPORTED_LOCALES, type TranslationDict } from "./types";

const PARAM_PATTERN = /\{(\w+)\}/g;

/**
 * Create a translate function for a given locale,
 * optionally merging game-specific and project-level
 * override translations.
 *
 * Resolution order: projectOverrides > gameTranslations > platform
 */
export function createTranslator(
  locale: Locale,
  gameTranslations?: Record<string, TranslationDict>,
  projectOverrides?: TranslationDict
) {
  const platform = platformTranslations[locale] ?? platformTranslations.en;
  const game = gameTranslations?.[locale] ?? gameTranslations?.en ?? {};

  return function t(
    key: string,
    params?: Record<string, string | number>
  ): string {
    const template =
      projectOverrides?.[key] ?? game[key] ?? platform[key] ?? key;

    if (!params) {
      return template;
    }

    return template.replace(PARAM_PATTERN, (_, k: string) =>
      String(params[k] ?? `{${k}}`)
    );
  };
}

/**
 * Check if a string is a valid supported locale.
 */
export function isValidLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}
