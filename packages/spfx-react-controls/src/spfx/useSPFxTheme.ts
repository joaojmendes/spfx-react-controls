import { useContext } from 'react';
import { SPFxThemeContext, type ISPFxThemeContextValue } from './SPFxThemeContext';

export function useSPFxTheme(): ISPFxThemeContextValue | undefined {
  return useContext(SPFxThemeContext);
}
