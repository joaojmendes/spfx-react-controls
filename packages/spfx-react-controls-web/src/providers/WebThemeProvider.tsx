import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { webDarkTheme, webLightTheme } from '@fluentui/react-components';
import { FluentUIProvider } from '@spteck/spfx-react-controls';
import { useSPFxTheme } from '@spteck/spfx-react-controls/spfx';
import {
  WebThemeContext,
  type IWebThemeContextValue,
  type ThemeMode,
} from './WebThemeContext';

const DARK_THEME_QUERY = '(prefers-color-scheme: dark)';
const THEME_STORAGE_KEY = 'spfx-react-controls-web:theme-mode';

const readStoredThemeMode = (): ThemeMode | undefined => {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : undefined;
  } catch {
    return undefined;
  }
};

const getSystemThemeMode = (): ThemeMode =>
  window.matchMedia(DARK_THEME_QUERY).matches ? 'dark' : 'light';

export type IWebThemeProviderProps = React.PropsWithChildren<{
  applicationName?: string;
  minHeight?: React.CSSProperties['minHeight'];
  themeSource?: 'web' | 'sharepoint';
}>;

export const WebThemeProvider: React.FC<IWebThemeProviderProps> = ({
  applicationName = 'spfx-react-controls-web',
  children,
  minHeight = '100dvh',
  themeSource = 'web',
}) => {
  const sharePointTheme = useSPFxTheme();
  const usesSharePointTheme = themeSource === 'sharepoint' && Boolean(sharePointTheme);
  const [themeMode, setThemeModeState] = useState<ThemeMode>(
    () => readStoredThemeMode() ?? getSystemThemeMode(),
  );

  const setThemeMode = useCallback((mode: ThemeMode): void => {
    if (themeSource === 'sharepoint') return;
    setThemeModeState(mode);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // Storage can be unavailable (private mode, quota); in-memory state still applies.
    }
  }, [themeSource]);

  const toggleTheme = useCallback((): void => {
    if (themeSource === 'sharepoint') return;
    setThemeMode(themeMode === 'dark' ? 'light' : 'dark');
  }, [setThemeMode, themeMode, themeSource]);

  useEffect(() => {
    if (themeSource === 'sharepoint') return;
    const mediaQuery = window.matchMedia(DARK_THEME_QUERY);
    const handleChange = (event: MediaQueryListEvent): void => {
      // Only follow the OS when the user has not made an explicit choice.
      if (readStoredThemeMode() === undefined) {
        setThemeModeState(event.matches ? 'dark' : 'light');
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [themeSource]);

  const isDarkTheme = usesSharePointTheme
    ? Boolean(sharePointTheme?.isDarkTheme)
    : themeMode === 'dark';
  const theme = usesSharePointTheme
    ? sharePointTheme?.theme ?? webLightTheme
    : isDarkTheme
      ? webDarkTheme
      : webLightTheme;
  const resolvedThemeMode: ThemeMode = isDarkTheme ? 'dark' : 'light';

  const value = useMemo<IWebThemeContextValue>(
    () => ({
      theme,
      isDarkTheme,
      themeMode: resolvedThemeMode,
      setThemeMode,
      toggleTheme,
      canToggleTheme: !usesSharePointTheme,
      themeSource: usesSharePointTheme ? 'sharepoint' : 'web',
    }),
    [
      isDarkTheme,
      resolvedThemeMode,
      setThemeMode,
      theme,
      toggleTheme,
      usesSharePointTheme,
    ],
  );

  const content = <WebThemeContext.Provider value={value}>{children}</WebThemeContext.Provider>;

  if (usesSharePointTheme) {
    return content;
  }

  return (
    <>
      <FluentUIProvider
        applicationName={applicationName}
        theme={theme}
        styles={{ minHeight }}
      >
        {content}
      </FluentUIProvider>
    </>
  );
};
