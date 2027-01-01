// SM2B runtime port: extracted from the source ISharePointMegaMenuActionsProps
// (sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuComponentProps.ts),
// split into one interface per file per the library standard. The full tools
// plumbing is preserved for API parity; the Tools/Viva/Service Health popovers
// that consume it land in SM3.
import type { MouseEvent } from 'react';
import type { IAppItem } from '../../Apps';
import type { Theme } from '@fluentui/react-components';
import type { IWorkspaceMenuActionConfig } from './IWorkspaceMenuActionConfig';
import type { IWorkspaceMenuToolConfig } from './IWorkspaceMenuToolConfig';

export interface ISiteMegaMenuActionsProps {
  actions?: IWorkspaceMenuActionConfig[];
  canManageMenu: boolean;
  tools?: IWorkspaceMenuToolConfig[];
  onOpen: (toolKey: string) => void;
  onToolAdd: (item: IAppItem) => void;
  onToolEdit: (item: IAppItem) => void;
  onToolDelete: (id: string) => void;
  onToolsReorder: (items: IAppItem[]) => void;
  onNavigate: (href?: string, event?: MouseEvent<HTMLElement>) => void;
  theme?: Theme;
}