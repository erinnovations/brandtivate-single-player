import type { TranslationDict } from "@brandtivate/i18n/types";

/**
 * Prize Wheel game-specific translations.
 * These are merged with platform translations at runtime.
 */
export const prizeWheelTranslations: Record<string, TranslationDict> = {
  de: {
    "wheel.spin": "DREHEN!",
    "wheel.spinning": "Dreht sich...",
  },
  en: {
    "wheel.spin": "SPIN!",
    "wheel.spinning": "Spinning...",
  },
  es: {
    "wheel.spin": "¡GIRAR!",
    "wheel.spinning": "Girando...",
  },
  fr: {
    "wheel.spin": "TOURNER !",
    "wheel.spinning": "En cours...",
  },
};
