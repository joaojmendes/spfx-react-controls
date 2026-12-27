// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuIconField.tsx.
// Adaptations (imports only, behavior preserved):
// - `import * as strings from 'SharePointMegaMenuApplicationCustomizerStrings'`
//   replaced by the global useSiteMegaMenuStrings() hook (falls back to the
//   English defaults when no LocalizationProvider is mounted).
// - IconPicker / getIconLabel / RenderLabel / StackV2 / TypographyControl
//   resolved from sibling components in this library (props verified against
//   IIconPickerProps, IRenderLabelProps and ITypographyControlProps).
import * as React from 'react';
import { Button, tokens } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { IconPicker, getIconLabel } from '../../IconPicker';
import { RenderLabel } from '../../RenderLabel';
import { StackV2 } from '../../Stack';
import { TypographyControl } from '../../TypographyControl';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import { WORKSPACE_MENU_FIELD_ICONS } from './workspaceMenuFieldIcons';
import type { IWorkspaceMenuIconFieldProps } from '../models/IWorkspaceMenuIconFieldProps';

export const SiteMegaMenuIconField: React.FC<IWorkspaceMenuIconFieldProps> = ({ value, onChange }) => {
  const { styles } = useWorkspaceMenuStyles();
  const strings = useSiteMegaMenuStrings();
  const selectedIcon = value || 'fluent:apps-20-regular';

  return (
    <StackV2 direction="vertical" gap="xs">
      <RenderLabel label={strings.WorkspaceMenuIconLabel} icon={WORKSPACE_MENU_FIELD_ICONS.icon} />
      <IconPicker
        trigger={
          <Button appearance="outline" size="small" className={styles.iconPickerTrigger} icon={<Icon icon={selectedIcon} width={18} height={18} />}>
            {value ? getIconLabel(value) : strings.WorkspaceMenuSelectIconLabel}
          </Button>
        }
        defaultCollection="fluent"
        positioning="below-start"
        popoverWidth={380}
        maxGridHeight={320}
        onIconSelect={onChange}
      />
      {value && (
        <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3} truncate>
          {value}
        </TypographyControl>
      )}
    </StackV2>
  );
};

SiteMegaMenuIconField.displayName = 'SiteMegaMenuIconField';