import { createContext, useContext } from 'react';
import { webLightTheme, type Theme } from '@fluentui/react-components';

export type ThemeMode = 'light' | 'dark';

export interface IWebThemeContextValue {
  theme: Theme;
  isDarkTheme: boolean;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  canToggleTheme: boolean;
  themeSource: 'web' | 'sharepoint';
}

export const WebThemeContext = createContext<IWebThemeContextValue>({
  theme: webLightTheme,
  isDarkTheme: false,
  themeMode: 'light',
  setThemeMode: () => undefined,
  toggleTheme: () => undefined,
  canToggleTheme: true,
  themeSource: 'web',
});

export const useWebTheme = (): IWebThemeContextValue => useContext(WebThemeContext);
