import { useContext } from 'react';
import { SPFxCultureContext, type ISPFxCultureContextValue } from './SPFxCultureContext';

/**
 * Returns the SharePoint culture resolved by `SPFxControlsProvider`.
 *
 * `LocalizationProvider` uses this automatically when no explicit `locale`
 * prop is supplied, so controls follow the SharePoint UI language the same way
 * first-party web parts do.
 *
 * @returns The resolved culture, or `undefined` when rendered outside of a
 * `SPFxControlsProvider`.
 *
 * @example
 * ```tsx
 * const culture = useSPFxCulture();
 * const isRtl = culture?.isRtl ?? false;
 * ```
 */
export function useSPFxCulture(): ISPFxCultureContextValue | undefined {
  return useContext(SPFxCultureContext);
}
