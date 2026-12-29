import type { ReactElement } from 'react';

// SM3 runtime port: extracted from the source
// IWorkspaceMenuVivaDashboardPopoverProps (sharepoint-mega-menu@95de470e
// src/models/IWorkspaceMenuComponentProps.ts), one interface per file per the
// library standard. Migration adaptation: the source `context` and `theme`
// props were declared but never read by the popover body, and the approved
// applicationContext removal leaves no source for `context`, so both were
// dropped without behavior change.
export interface ISiteMegaMenuVivaDashboardPopoverProps {
  trigger: ReactElement;
  tooltipContent: string;
  initiallyOpen?: boolean;
}