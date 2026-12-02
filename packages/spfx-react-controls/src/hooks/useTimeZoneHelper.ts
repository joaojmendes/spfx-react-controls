import { useMemo } from 'react';
import { formatDistanceToNow, format, parseISO } from 'date-fns';
import {
  af,
  ar, arDZ, arEG, arMA, arSA, arTN,
  az, be, beTarask, bg, bn, bs,
  ca, cs, cy, da,
  de, deAT, el,
  enAU, enCA, enGB, enIE, enIN, enNZ, enUS, enZA,
  eo, es, et, eu, faIR, fi,
  fr, frCA, frCH, fy, gd, gl, gu,
  he, hi, hr, ht, hu, hy,
  id, is, it, itCH,
  ja, jaHira, ka, kk, km, kn, ko, lb,
  lt, lv, mk, mn, ms, mt,
  nb, nl, nlBE, nn, oc, pl, pt, ptBR,
  ro, ru, se, sk, sl, sq, sr, srLatn, sv,
  ta, te, th, tr, ug, uk, uz, uzCyrl,
  vi, zhCN, zhHK, zhTW,
} from 'date-fns/locale';
import { format as formatTz, toZonedTime, fromZonedTime } from 'date-fns-tz';
import { useLogging } from './useLogging';
import type { IUseTimeZoneHelperReturn } from '../models/IUseTimeZoneHelper';

export type { IUseTimeZoneHelperReturn } from '../models/IUseTimeZoneHelper';

// Minimal Locale type for date-fns locales
type Locale = {
  code: string;
  formatDistance: (...args: any[]) => any;
  formatRelative: (...args: any[]) => any;
  localize: any;
  formatLong: any;
  match: any;
  options?: any;
};

// Map of locale codes to date-fns locales
const localeMap: { [key: string]: Locale } = {
  // Afrikaans
  'af-ZA': af,
  // Arabic variants
  'ar':    ar,
  'ar-DZ': arDZ,
  'ar-EG': arEG,
  'ar-MA': arMA,
  'ar-SA': arSA,
  'ar-TN': arTN,
  // Azerbaijani
  'az-AZ': az,
  // Belarusian
  'be-BY': be,
  'be-BY-tarask': beTarask,
  // Bulgarian
  'bg-BG': bg,
  // Bengali
  'bn-BD': bn,
  // Bosnian
  'bs-BA': bs,
  // Catalan
  'ca-ES': ca,
  // Czech
  'cs-CZ': cs,
  // Welsh
  'cy-GB': cy,
  // Danish
  'da-DK': da,
  // German
  'de-DE': de,
  'de-AT': deAT,
  // Greek
  'el-GR': el,
  // English variants
  'en-AU': enAU,
  'en-CA': enCA,
  'en-GB': enGB,
  'en-IE': enIE,
  'en-IN': enIN,
  'en-NZ': enNZ,
  'en-US': enUS,
  'en-ZA': enZA,
  // Esperanto
  'eo':    eo,
  // Spanish
  'es-ES': es,
  // Estonian
  'et-EE': et,
  // Basque
  'eu-ES': eu,
  // Persian
  'fa-IR': faIR,
  // Finnish
  'fi-FI': fi,
  // French
  'fr-FR': fr,
  'fr-CA': frCA,
  'fr-CH': frCH,
  // Western Frisian
  'fy-NL': fy,
  // Scottish Gaelic
  'gd-GB': gd,
  // Galician
  'gl-ES': gl,
  // Gujarati
  'gu-IN': gu,
  // Hebrew
  'he-IL': he,
  // Hindi
  'hi-IN': hi,
  // Croatian
  'hr-HR': hr,
  // Haitian Creole
  'ht-HT': ht,
  // Hungarian
  'hu-HU': hu,
  // Armenian
  'hy-AM': hy,
  // Indonesian
  'id-ID': id,
  // Icelandic
  'is-IS': is,
  // Italian
  'it-IT': it,
  'it-CH': itCH,
  // Japanese
  'ja-JP': ja,
  'ja-JP-hira': jaHira,
  // Georgian
  'ka-GE': ka,
  // Kazakh
  'kk-KZ': kk,
  // Khmer
  'km-KH': km,
  // Kannada
  'kn-IN': kn,
  // Korean
  'ko-KR': ko,
  // Luxembourgish
  'lb-LU': lb,
  // Lithuanian
  'lt-LT': lt,
  // Latvian
  'lv-LV': lv,
  // Macedonian
  'mk-MK': mk,
  // Mongolian
  'mn-MN': mn,
  // Malay
  'ms-MY': ms,
  // Maltese
  'mt-MT': mt,
  // Norwegian
  'nb-NO': nb,
  'nn-NO': nn,
  // Dutch
  'nl-NL': nl,
  'nl-BE': nlBE,
  // Occitan
  'oc-FR': oc,
  // Polish
  'pl-PL': pl,
  // Portuguese
  'pt-PT': pt,
  'pt-BR': ptBR,
  // Romanian
  'ro-RO': ro,
  // Russian
  'ru-RU': ru,
  // Northern Sami
  'se-NO': se,
  // Slovak
  'sk-SK': sk,
  // Slovenian
  'sl-SI': sl,
  // Albanian
  'sq-AL': sq,
  // Serbian
  'sr-RS': sr,
  'sr-Latn-RS': srLatn,
  // Swedish
  'sv-SE': sv,
  // Tamil
  'ta-IN': ta,
  // Telugu
  'te-IN': te,
  // Thai
  'th-TH': th,
  // Turkish
  'tr-TR': tr,
  // Uyghur
  'ug-CN': ug,
  // Ukrainian
  'uk-UA': uk,
  // Uzbek
  'uz-UZ': uz,
  'uz-Cyrl-UZ': uzCyrl,
  // Vietnamese
  'vi-VN': vi,
  // Chinese
  'zh-CN': zhCN,
  'zh-HK': zhHK,
  'zh-TW': zhTW,
};

/**
 * Unified hook for timezone conversions and locale-aware date/time formatting.
 *
 * Combines DST-safe conversions (date-fns-tz) with locale-aware relative/absolute
 * formatting (date-fns).
 *
 * @param timezone - Optional timezone string (e.g. 'America/New_York').
 *                   Falls back to the browser timezone when omitted.
 * @param locale   - Optional locale code (e.g. 'en-US'). Defaults to 'en-US'.
 */
export const useTimeZoneHelper = (timezone?: string, locale?: string): IUseTimeZoneHelperReturn => {
  const { error: logError } = useLogging();
  const currentLocale = locale ? localeMap[locale] || enUS : enUS;

  /** Resolved timezone: param → context → browser default */
  const timeZone = useMemo(() => {
    return timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  }, [timezone]);

  // ─── DST-safe conversions (date-fns-tz) ───────────────────────────────────

  /** Convert a UTC Date to the user's (or a specific) timezone. */
  const convertToUserTimeZone = (date: Date, targetTimeZone?: string): Date => {
    return toZonedTime(date, targetTimeZone || timeZone);
  };

  /** Convert a local Date back to UTC from the user's (or a specific) timezone. */
  const convertFromUserTimeZone = (date: Date, sourceTimeZone?: string): Date => {
    return fromZonedTime(date, sourceTimeZone || timeZone);
  };

  /** Format a date in a given timezone using a date-fns format string. */
  const formatInTimeZone = (date: Date, formatStr: string, targetTimeZone?: string): string => {
    const tz = targetTimeZone || timeZone;
    return formatTz(toZonedTime(date, tz), formatStr, { timeZone: tz });
  };

  /** Return the resolved timezone. */
  const getUserTimeZone = (): string => {
    return timeZone;
  };

  // ─── Locale-aware formatting (date-fns) ───────────────────────────────────

  /** Get relative time string (e.g. "2 hours ago"). Accepts Date or ISO string. */
  const getFormatRelative = (date: Date | string): string => {
    try {
      const dateObj = typeof date === 'string' ? parseISO(date) : date;
      return formatDistanceToNow(dateObj, { addSuffix: true, locale: currentLocale });
    } catch (error) {
      logError('Error formatting relative time:', error instanceof Error ? error : undefined);
      return '';
    }
  };

  /** Convert a date to a plain UTC Date object. */
  const convertDateToUTC = (date: Date | string): Date => {
    try {
      const dateObj = typeof date === 'string' ? parseISO(date) : date;
      return new Date(dateObj.toUTCString());
    } catch (error) {
      logError('Error converting to UTC:', error instanceof Error ? error : undefined);
      return new Date();
    }
  };

  /** Format a date with a custom format string (locale-aware). */
  const formatDate = (date: Date | string, formatString: string = 'PPpp'): string => {
    try {
      const dateObj = typeof date === 'string' ? parseISO(date) : date;
      return format(dateObj, formatString, { locale: currentLocale });
    } catch (error) {
      logError('Error formatting date:', error instanceof Error ? error : undefined);
      return '';
    }
  };

  /** Return the current timezone offset in minutes. */
  const getTimezoneOffset = (): number => {
    return new Date().getTimezoneOffset();
  };

  /** Convert a date to a specific timezone string via the Intl API. */
  const convertToTimezone = (date: Date | string, tz?: string): string => {
    try {
      const dateObj = typeof date === 'string' ? parseISO(date) : date;
      const targetTz = tz || timeZone;
      return dateObj.toLocaleString(locale || 'en-US', { timeZone: targetTz });
    } catch (error) {
      logError('Error converting timezone:', error instanceof Error ? error : undefined);
      const dateObj = typeof date === 'string' ? new Date(date) : date;
      return dateObj.toString();
    }
  };

  return {
    // resolved timezone string
    timeZone,
    // DST-safe (date-fns-tz)
    convertToUserTimeZone,
    convertFromUserTimeZone,
    formatInTimeZone,
    getUserTimeZone,
    // locale-aware (date-fns)
    getFormatRelative,
    convertDateToUTC,
    formatDate,
    getTimezoneOffset,
    convertToTimezone,
  };
};
