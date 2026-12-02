import type { ILibraryStrings } from '../localization/ILibraryStrings';

export interface ILocalizationContext {
  /** The active localization provider instance. */
  provider: unknown;
  /** Resolved localisation strings for the current locale. */
  strings: ILibraryStrings;
  /** Active locale code (e.g. `'en-US'`, `'pt-PT'`). */
  locale: string;
  /** Whether the active locale uses right-to-left text direction. */
  isRtl: boolean;
  /**
   * Switch the active locale at runtime.
   * @param locale - Target locale code.
   */
  setLocale: (locale: string) => Promise<void>;
}
