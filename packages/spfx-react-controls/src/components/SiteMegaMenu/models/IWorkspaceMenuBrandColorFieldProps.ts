// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuFieldModels.ts
// (IWorkspaceMenuBrandColorFieldProps only).
import type { Theme } from '@fluentui/react-components';

export interface IWorkspaceMenuBrandColorFieldProps {
  color?: string;
  theme?: Theme;
  onChange: (color: string) => void;
  onReset: () => void;
  resetDisabled?: boolean;
}