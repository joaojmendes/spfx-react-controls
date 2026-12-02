import type { ISPFxCultureContextValue } from './SPFxCultureContext';
import { DefaultLocalizationProvider } from '../localization/DefaultLocalizationProvider';

/**
 * Minimal shape of the SPFx `CultureInfo` object the resolver needs.
 * Matches `context.pageContext.cultureInfo` from `@microsoft/sp-page-context`.
 */
export interface ISPFxCultureInfoLike {
  readonly currentCultureName?: string;
  readonly currentUICultureName?: string;
  readonly isRightToLeft?: boolean;
}

/**
 * Resolves the culture the library should use, following SharePoint semantics.
 *
 * Priority:
 *   1. Explicit `locale` override passed to `SPFxControlsProvider`
 *   2. `cultureInfo.currentUICultureName` (the SharePoint UI language)
 *   3. `cultureInfo.currentCultureName` (the SharePoint formatting culture)
 *   4. `navigator.language`
 *   5. `'en'`
 *
 * @param cultureInfo - The SPFx page context culture info, when available.
 * @param localeOverride - Explicit locale supplied by the host.
 */
export function resolveSPFxCulture(
  cultureInfo?: ISPFxCultureInfoLike,
  localeOverride?: string,
): ISPFxCultureContextValue {
  const locale =
    localeOverride ?? DefaultLocalizationProvider.detectLocaleFromCulture(cultureInfo);

  return {
    locale,
    culture: cultureInfo?.currentCultureName || locale,
    isRtl:
      cultureInfo?.isRightToLeft ??
      DefaultLocalizationProvider.isRtlLocale(locale),
  };
}
