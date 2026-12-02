import { ILibraryStrings } from './ILibraryStrings';

/**
 * Supported locale codes
 * Can be extended with additional locales
 */
export type SupportedLocale = 'en' | 'pt' | 'es' | 'fr' | 'de' | string;

/**
 * Interface for the localization provider abstraction
 * Follows the same pattern as ILoggingProvider, IStorageProvider, etc.
 */
export interface ILocalizationProvider {
  /**
   * The current locale code (e.g., 'en', 'pt', 'es')
   */
  readonly locale: string;

  /**
   * Whether the current locale is right-to-left
   */
  readonly isRtl: boolean;

  /**
   * Get all strings for the current locale
   * Returns a merged result: defaults ← language bundle ← overrides
   */
  getStrings(): ILibraryStrings;

  /**
   * Get strings for a specific component namespace
   * @param namespace - The component namespace (e.g., 'kpi', 'calendar')
   */
  getComponentStrings<K extends keyof ILibraryStrings>(namespace: K): ILibraryStrings[K];

  /**
   * Load a language bundle for the specified locale
   * English is always available synchronously; other locales are loaded via dynamic import
   * @param locale - The locale code to load
   * @returns A promise that resolves when the bundle is loaded
   */
  loadBundle(locale: string): Promise<void>;

  /**
   * Register custom string overrides
   * These take the highest priority in the merge chain
   * @param overrides - Partial string overrides for any component
   */
  setOverrides(overrides: Partial<ILibraryStrings>): void;

  /**
   * Change the active locale
   * Triggers bundle loading if the locale hasn't been loaded yet
   * @param locale - The new locale code
   * @returns A promise that resolves when the locale is active
   */
  setLocale(locale: string): Promise<void>;
}
