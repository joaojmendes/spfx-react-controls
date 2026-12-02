import {
  enUS,
  ar, arSA,
  az,
  bg,
  bs,
  ca,
  cs,
  cy,
  da,
  de,
  el,
  es,
  et,
  eu,
  fi,
  fr,
  gl,
  he,
  hi,
  hr,
  hu,
  id,
  it,
  ja,
  kk,
  ko,
  lt,
  lv,
  mk,
  ms,
  nb,
  nl,
  pl,
  pt, ptBR,
  ro,
  ru,
  sk,
  sl,
  sr,
  sv,
  th,
  tr,
  uk,
  vi,
  zhCN,
} from 'date-fns/locale';

import type { Locale } from 'date-fns';

/**
 * Map of locale codes to date-fns Locale objects.
 * Supports both short codes ('en', 'fr') and BCP47 codes ('en-US', 'fr-FR').
 */
const localeMap: Record<string, Locale> = {
  // English
  'en':    enUS,
  'en-US': enUS,
  'en-us': enUS,

  // Arabic
  'ar':    ar,
  'ar-SA': arSA,
  'ar-sa': arSA,

  // Azerbaijani
  'az':    az,
  'az-AZ': az,

  // Bulgarian
  'bg':    bg,
  'bg-BG': bg,

  // Bosnian
  'bs':    bs,
  'bs-BA': bs,

  // Catalan
  'ca':    ca,
  'ca-ES': ca,

  // Czech
  'cs':    cs,
  'cs-CZ': cs,

  // Welsh
  'cy':    cy,

  // Danish
  'da':    da,
  'da-DK': da,

  // German
  'de':    de,
  'de-DE': de,

  // Greek
  'el':    el,
  'el-GR': el,

  // Spanish
  'es':    es,
  'es-ES': es,

  // Estonian
  'et':    et,
  'et-EE': et,

  // Basque
  'eu':    eu,

  // Finnish
  'fi':    fi,
  'fi-FI': fi,

  // French
  'fr':    fr,
  'fr-FR': fr,

  // Galician
  'gl':    gl,

  // Hebrew
  'he':    he,
  'he-IL': he,

  // Hindi
  'hi':    hi,
  'hi-IN': hi,

  // Croatian
  'hr':    hr,
  'hr-HR': hr,

  // Hungarian
  'hu':    hu,
  'hu-HU': hu,

  // Indonesian
  'id':    id,
  'id-ID': id,

  // Italian
  'it':    it,
  'it-IT': it,

  // Japanese
  'ja':    ja,
  'ja-JP': ja,

  // Kazakh
  'kk':    kk,
  'kk-KZ': kk,

  // Korean
  'ko':    ko,
  'ko-KR': ko,

  // Lithuanian
  'lt':    lt,
  'lt-LT': lt,

  // Latvian
  'lv':    lv,
  'lv-LV': lv,

  // Macedonian
  'mk':    mk,
  'mk-MK': mk,

  // Malay
  'ms':    ms,
  'ms-MY': ms,

  // Norwegian Bokmål
  'nb':    nb,
  'nb-NO': nb,

  // Dutch
  'nl':    nl,
  'nl-NL': nl,

  // Polish
  'pl':    pl,
  'pl-PL': pl,

  // Portuguese
  'pt':    pt,
  'pt-PT': pt,
  'pt-BR': ptBR,

  // Romanian
  'ro':    ro,
  'ro-RO': ro,

  // Russian
  'ru':    ru,
  'ru-RU': ru,

  // Slovak
  'sk':    sk,
  'sk-SK': sk,

  // Slovenian
  'sl':    sl,
  'sl-SI': sl,

  // Serbian
  'sr':    sr,
  'sr-RS': sr,

  // Swedish
  'sv':    sv,
  'sv-SE': sv,

  // Thai
  'th':    th,
  'th-TH': th,

  // Turkish
  'tr':    tr,
  'tr-TR': tr,

  // Ukrainian
  'uk':    uk,
  'uk-UA': uk,

  // Vietnamese
  'vi':    vi,
  'vi-VN': vi,

  // Chinese (Simplified)
  'zh':    zhCN,
  'zh-CN': zhCN,
};

/**
 * Resolves a locale string or Locale object to a date-fns Locale.
 *
 * Resolution order:
 * 1. If a date-fns `Locale` object is passed, return it directly.
 * 2. Exact match in the locale map (e.g. 'fr-FR').
 * 3. Language-prefix fallback (e.g. 'fr-CA' → 'fr').
 * 4. Falls back to `enUS`.
 */
export function resolveLocale(locale?: string | Locale): Locale {
  if (!locale) return enUS;

  // Already a Locale object
  if (typeof locale === 'object' && locale !== null) return locale;

  // Exact match
  const exact = localeMap[locale];
  if (exact) return exact;

  // Language-prefix fallback  (e.g. 'fr-CA' → 'fr')
  const prefix = locale.split('-')[0].toLowerCase();
  return localeMap[prefix] ?? enUS;
}
