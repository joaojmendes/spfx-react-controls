import { ILocalizationProvider } from './ILocalizationProvider';
import { ILibraryStrings } from './ILibraryStrings';
import { en } from './defaults/en';
import { deepMerge } from './utils';
import { completeComponentStrings } from './completeComponentStrings';

/**
 * Map of available locale loaders
 * English is always available synchronously; other locales use dynamic import()
 */
type LocaleLoader = () => Promise<ILibraryStrings>;

const localeLoaders: Record<string, LocaleLoader> = {
  ar: () => import('./defaults/ar').then((m) => m.ar),
  az: () => import('./defaults/az').then((m) => m.az),
  bg: () => import('./defaults/bg').then((m) => m.bg),
  bs: () => import('./defaults/bs').then((m) => m.bs),
  ca: () => import('./defaults/ca').then((m) => m.ca),
  cs: () => import('./defaults/cs').then((m) => m.cs),
  cy: () => import('./defaults/cy').then((m) => m.cy),
  da: () => import('./defaults/da').then((m) => m.da),
  de: () => import('./defaults/de').then((m) => m.de),
  el: () => import('./defaults/el').then((m) => m.el),
  es: () => import('./defaults/es').then((m) => m.es),
  et: () => import('./defaults/et').then((m) => m.et),
  eu: () => import('./defaults/eu').then((m) => m.eu),
  fi: () => import('./defaults/fi').then((m) => m.fi),
  fr: () => import('./defaults/fr').then((m) => m.fr),
  ga: () => import('./defaults/ga').then((m) => m.ga),
  gl: () => import('./defaults/gl').then((m) => m.gl),
  he: () => import('./defaults/he').then((m) => m.he),
  hi: () => import('./defaults/hi').then((m) => m.hi),
  hr: () => import('./defaults/hr').then((m) => m.hr),
  hu: () => import('./defaults/hu').then((m) => m.hu),
  id: () => import('./defaults/id').then((m) => m.id),
  it: () => import('./defaults/it').then((m) => m.it),
  ja: () => import('./defaults/ja').then((m) => m.ja),
  kk: () => import('./defaults/kk').then((m) => m.kk),
  ko: () => import('./defaults/ko').then((m) => m.ko),
  lt: () => import('./defaults/lt').then((m) => m.lt),
  lv: () => import('./defaults/lv').then((m) => m.lv),
  mk: () => import('./defaults/mk').then((m) => m.mk),
  ms: () => import('./defaults/ms').then((m) => m.ms),
  nb: () => import('./defaults/nb').then((m) => m.nb),
  nl: () => import('./defaults/nl').then((m) => m.nl),
  pl: () => import('./defaults/pl').then((m) => m.pl),
  pt: () => import('./defaults/pt').then((m) => m.pt),
  ro: () => import('./defaults/ro').then((m) => m.ro),
  ru: () => import('./defaults/ru').then((m) => m.ru),
  sk: () => import('./defaults/sk').then((m) => m.sk),
  sl: () => import('./defaults/sl').then((m) => m.sl),
  sr: () => import('./defaults/sr').then((m) => m.sr),
  sv: () => import('./defaults/sv').then((m) => m.sv),
  th: () => import('./defaults/th').then((m) => m.th),
  tr: () => import('./defaults/tr').then((m) => m.tr),
  uk: () => import('./defaults/uk').then((m) => m.uk),
  vi: () => import('./defaults/vi').then((m) => m.vi),
  zh: () => import('./defaults/zh').then((m) => m.zh),
};

/**
 * RTL locale prefixes
 */
const RTL_LOCALES = new Set(['ar', 'he', 'fa', 'ur']);

/**
 * Default localization provider
 * Follows the same pattern as ConsoleLoggingProvider, LocalStorageProvider
 *
 * Merge chain: English defaults ← language bundle ← explicit overrides
 *
 * @example
 * ```ts
 * const provider = new DefaultLocalizationProvider('pt');
 * await provider.loadBundle('pt');
 * const strings = provider.getStrings();
 * ```
 */
export class DefaultLocalizationProvider implements ILocalizationProvider {
  private _locale: string;
  private _isRtl: boolean;
  private _loadedBundles: Map<string, ILibraryStrings>;
  private _overrides: Partial<ILibraryStrings>;

  constructor(locale?: string) {
    this._locale = locale || DefaultLocalizationProvider.detectLocale();
    this._isRtl = DefaultLocalizationProvider.isRtlLocale(this._locale);
    this._loadedBundles = new Map();
    this._loadedBundles.set('en', en);
    this._overrides = {};
  }

  // ─── ILocalizationProvider implementation ─────────────────────

  get locale(): string {
    return this._locale;
  }

  get isRtl(): boolean {
    return this._isRtl;
  }

  getStrings(): ILibraryStrings {
    const langKey = this.getLanguageKey(this._locale);
    const bundle = this._loadedBundles.get(langKey) || en;

    // 3-level merge: en defaults ← language bundle ← overrides
    if (langKey === 'en' && Object.keys(this._overrides).length === 0) {
      return en;
    }

    let result: ILibraryStrings = en;
    if (langKey !== 'en') {
      result = deepMerge(en, bundle);
    }
    if (Object.keys(this._overrides).length > 0) {
      result = deepMerge(result, this._overrides as ILibraryStrings);
    }

    const explicitStrings = deepMerge(bundle, this._overrides as ILibraryStrings);
    return completeComponentStrings(result, explicitStrings, langKey);
  }

  getComponentStrings<K extends keyof ILibraryStrings>(namespace: K): ILibraryStrings[K] {
    return this.getStrings()[namespace];
  }

  async loadBundle(locale: string): Promise<void> {
    const langKey = this.getLanguageKey(locale);

    // English is always available
    if (langKey === 'en') return;

    // Already loaded
    if (this._loadedBundles.has(langKey)) return;

    // Check if we have a loader for this locale
    const loader = localeLoaders[langKey];
    if (loader) {
      try {
        const bundle = await loader();
        this._loadedBundles.set(langKey, bundle);
      } catch (error) {
        console.warn(
          `[DefaultLocalizationProvider] Failed to load bundle for locale "${langKey}". Falling back to English.`,
          error,
        );
      }
    } else {
      console.warn(
        `[DefaultLocalizationProvider] No bundle available for locale "${langKey}". Using English.`,
      );
    }
  }

  setOverrides(overrides: Partial<ILibraryStrings>): void {
    this._overrides = overrides;
  }

  async setLocale(locale: string): Promise<void> {
    this._locale = locale;
    this._isRtl = DefaultLocalizationProvider.isRtlLocale(locale);
    await this.loadBundle(locale);
  }

  // ─── Static helpers ───────────────────────────────────────────

  /**
   * Auto-detect locale from the browser environment
   * Priority: navigator.language → 'en'
   */
  static detectLocale(): string {
    if (typeof navigator !== 'undefined' && navigator.language) {
      return navigator.language;
    }
    return 'en';
  }

  /**
   * Detect locale from SPFx ICultureInfo
   * Priority: cultureInfo.currentUICultureName → cultureInfo.currentCultureName → detectLocale()
   */
  static detectLocaleFromCulture(cultureInfo?: {
    currentCultureName?: string;
    currentUICultureName?: string;
  }): string {
    if (cultureInfo?.currentUICultureName) return cultureInfo.currentUICultureName;
    if (cultureInfo?.currentCultureName) return cultureInfo.currentCultureName;
    return DefaultLocalizationProvider.detectLocale();
  }

  /**
   * Check if a locale is RTL
   */
  static isRtlLocale(locale: string): boolean {
    const langKey = locale.split('-')[0].toLowerCase();
    return RTL_LOCALES.has(langKey);
  }

  // ─── Private helpers ──────────────────────────────────────────

  /**
   * Extract the base language key from a locale string (e.g., 'pt-BR' → 'pt')
   */
  private getLanguageKey(locale: string): string {
    return locale.split('-')[0].toLowerCase();
  }
}
