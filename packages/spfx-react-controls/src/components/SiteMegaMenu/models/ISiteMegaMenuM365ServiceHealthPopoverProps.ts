import type { ReactElement } from 'react';
import type { Theme } from '@fluentui/react-components';

// SM3 runtime port: extracted from the source
// IWorkspaceMenuM365ServiceHealthPopoverProps (sharepoint-mega-menu@95de470e
// src/models/IWorkspaceMenuComponentProps.ts), one interface per file per the
// library standard. Migration adaptation: the source `context` prop
// (IApplicationContext) was removed together with the Application Customizer
// applicationContext; the private Service Health widget now resolves its
// locale from navigator.language and receives the theme directly.
export interface ISiteMegaMenuM365ServiceHealthPopoverProps {
  trigger: ReactElement;
  tooltipContent: string;
  theme: Theme;
  initiallyOpen?: boolean;
}