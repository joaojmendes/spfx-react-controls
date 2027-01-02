import * as React from 'react';
import { FluentUIProvider } from '../components/FluentUIProvider/FluentUIProvider';
import type { ISPFxThemeScopeProps } from './ISPFxThemeScopeProps';
import { SPFxThemeContext, type ISPFxThemeContextValue } from './SPFxThemeContext';

const useApplicationName = (): string => `theme-scope-${React.useId().replace(/:/g, '')}-`;

/**
 * Gives part of an application its own theme. Use it inside `SPFxControlsProvider`,
 * which still supplies the SPFx context, the culture and the strings.
 */
export const SPFxThemeScope: React.FC<ISPFxThemeScopeProps> = ({ theme, isDarkTheme, children }) => {
  const applicationName = useApplicationName();
  const isTeamsContext = React.useContext(SPFxThemeContext)?.isTeamsContext ?? false;
  const value = React.useMemo<ISPFxThemeContextValue>(
    () => ({ theme, isDarkTheme, isTeamsContext }),
    [theme, isDarkTheme, isTeamsContext],
  );

  return (
    <SPFxThemeContext.Provider value={value}>
      <FluentUIProvider theme={theme} applicationName={applicationName}>
        {children}
      </FluentUIProvider>
    </SPFxThemeContext.Provider>
  );
};

SPFxThemeScope.displayName = 'SPFxThemeScope';
