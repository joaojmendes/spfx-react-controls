import type * as React from 'react';
import type { Theme } from '@fluentui/react-components';

export interface ISPFxThemeScopeProps {
  /** Fluent UI 9 theme of everything inside the scope, including its portals. */
  theme: Theme;
  /** Whether the content is light text on a dark or colored background. */
  isDarkTheme: boolean;
  children?: React.ReactNode;
}
