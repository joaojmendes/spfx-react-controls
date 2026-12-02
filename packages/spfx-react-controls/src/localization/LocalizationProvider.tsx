import React, { useState, useEffect, useCallback, useMemo, useRef, ReactNode } from 'react';
import { ILocalizationProvider } from './ILocalizationProvider';
import { DefaultLocalizationProvider } from './DefaultLocalizationProvider';
import { ILibraryStrings } from './ILibraryStrings';
import { LocalizationContext } from '../hooks/useLocalizationStrings';

// ─── Provider Props ─────────────────────────────────────────────

export interface ILocalizationProviderProps {
  /**
   * Optional custom localization provider
   * If not supplied, a DefaultLocalizationProvider is created automatically
   */
  provider?: ILocalizationProvider;

  /**
   * Initial locale code (e.g., 'en', 'pt', 'pt-BR')
   * If not supplied, auto-detects from:
   *   1. The host-supplied SPFx culture
   *   2. navigator.language
   *   3. 'en' fallback
   */
  locale?: string;

  /**
   * String overrides — highest priority in the merge chain
   * Useful for per-page or per-component string customizations
   */
  overrides?: Partial<ILibraryStrings>;

  /**
   * Child components
   */
  children: ReactNode;
}

// ─── Provider Component ─────────────────────────────────────────

/**
 * LocalizationProvider component
 * Wraps your application (or a subtree) to provide localized strings to all controls
 *
 * @example
 * ```tsx
 * import { LocalizationProvider } from '@spteck/spfx-react-controls';
 *
 * function App() {
 *   return (
 *     <LocalizationProvider locale="pt">
 *       <YourComponents />
 *     </LocalizationProvider>
 *   );
 * }
 * ```
 */
export const LocalizationProvider: React.FC<ILocalizationProviderProps> = ({
  provider: externalProvider,
  locale: initialLocale,
  overrides,
  children,
}) => {
  // Create or use existing provider
  const [provider] = useState<ILocalizationProvider>(
    () => externalProvider || new DefaultLocalizationProvider(initialLocale),
  );

  const [strings, setStrings] = useState<ILibraryStrings>(() => {
    provider.setOverrides(overrides ?? {});
    return provider.getStrings();
  });

  const [locale, setLocaleState] = useState<string>(provider.locale);
  const [isRtl, setIsRtl] = useState<boolean>(provider.isRtl);

  // `overrides` is frequently passed as an inline object literal, which would
  // produce a new reference on every render and re-trigger the sync effect
  // below forever. Key the effect on the serialized value instead, and read
  // the live value from a ref so the effect body always sees the latest one.
  const overridesRef = useRef<Partial<ILibraryStrings> | undefined>(overrides);
  overridesRef.current = overrides;
  const overridesKey = useMemo<string>(() => {
    try {
      return JSON.stringify(overrides ?? null);
    } catch {
      return String(overrides);
    }
  }, [overrides]);

  // Keep the internal provider synchronized with prop-driven host culture changes.
  useEffect(() => {
    let cancelled = false;

    const syncProvider = async (): Promise<void> => {
      const nextLocale = initialLocale ?? provider.locale;

      if (provider.locale !== nextLocale) {
        await provider.setLocale(nextLocale);
      } else {
        await provider.loadBundle(provider.locale);
      }

      provider.setOverrides(overridesRef.current ?? {});

      if (!cancelled) {
        setLocaleState(provider.locale);
        setIsRtl(provider.isRtl);
        setStrings(provider.getStrings());
      }
    };

    syncProvider().catch((error) => {
      if (!cancelled) {
        console.warn(
          '[LocalizationProvider] Failed to synchronize localization state.',
          error,
        );
      }
    });

    return () => {
      cancelled = true;
    };
  }, [initialLocale, overridesKey, provider]);

  // Change locale handler
  const setLocale = useCallback(
    async (newLocale: string) => {
      await provider.setLocale(newLocale);
      provider.setOverrides(overrides ?? {});
      setLocaleState(provider.locale);
      setIsRtl(provider.isRtl);
      setStrings(provider.getStrings());
    },
    [overrides, provider],
  );

  const contextValue = {
    provider,
    strings,
    locale,
    isRtl,
    setLocale,
  };

  return (
    <LocalizationContext.Provider value={contextValue}>
      {children}
    </LocalizationContext.Provider>
  );
};
