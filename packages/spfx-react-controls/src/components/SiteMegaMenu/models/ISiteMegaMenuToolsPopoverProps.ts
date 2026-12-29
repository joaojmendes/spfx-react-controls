import type { ReactElement } from 'react';
import type { IAppItem } from '../../Apps';
import type { IWorkspaceMenuToolConfig } from './IWorkspaceMenuToolConfig';

// SM3 runtime port: extracted from the source IWorkspaceMenuToolsPopoverProps
// (sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuComponentProps.ts),
// one interface per file per the library standard.
export interface ISiteMegaMenuToolsPopoverProps {
  trigger: ReactElement;
  tooltipContent: string;
  tools: IWorkspaceMenuToolConfig[];
  canManageTools: boolean;
  onItemAdd: (item: IAppItem) => void;
  onItemEdit: (item: IAppItem) => void;
  onItemDelete: (id: string) => void;
  onItemsReorder: (items: IAppItem[]) => void;
  initiallyOpen?: boolean;
}