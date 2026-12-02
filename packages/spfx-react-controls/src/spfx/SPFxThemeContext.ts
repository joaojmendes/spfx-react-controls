import * as React from 'react';
import type { Theme } from '@fluentui/react-components';

export interface ISPFxThemeContextValue {
  theme: Theme;
  isDarkTheme: boolean;
  isTeamsContext: boolean;
}

export const SPFxThemeContext = React.createContext<ISPFxThemeContextValue | undefined>(
  undefined,
);
SPFxThemeContext.displayName = 'SPFxThemeContext';
