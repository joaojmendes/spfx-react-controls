// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuOptionsField.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceMenuOptionsField -> SiteMegaMenuOptionsField.
// - Private locale bundle replaced by the global useSiteMegaMenuStrings() hook.
import * as React from 'react';
import { InputField } from '../../InputField';
import { RenderLabel } from '../../RenderLabel';
import { StackV2 } from '../../Stack';
import { TypographyControl } from '../../TypographyControl';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import type { IWorkspaceMenuOptions } from '../models/IWorkspaceMenuOptions';
import type { IWorkspaceMenuOptionsFieldProps } from '../models/IWorkspaceMenuOptionsFieldProps';
import { toNumberOrUndefined } from '../utils/workspaceMenuManagerUtils';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import { WORKSPACE_MENU_FIELD_ICONS } from './workspaceMenuFieldIcons';

export const SiteMegaMenuOptionsField: React.FC<IWorkspaceMenuOptionsFieldProps> = ({ options, onChange }) => {
  const strings = useSiteMegaMenuStrings();
  const { styles } = useWorkspaceMenuStyles();
  const optionsRef = React.useRef(options ?? {});
  optionsRef.current = options ?? {};

  const update = React.useCallback(
    (partial: Partial<IWorkspaceMenuOptions>): void => {
      onChange({ ...optionsRef.current, ...partial });
    },
    [onChange],
  );

  return (
    <StackV2 gap="m" className={styles.propertyPaneCard}>
      <TypographyControl fontWeight="semibold">{strings.WorkspaceMenuBehaviorTitle}</TypographyControl>
      <StackV2 className={styles.propertyPaneGrid}>
        <InputField
          size="small"
          label={<RenderLabel label={strings.WorkspaceMenuPanelWidthLabel} icon={WORKSPACE_MENU_FIELD_ICONS.panel} />}
          type="number"
          value={options?.panelWidth ?? ''}
          onChange={(value) => update({ panelWidth: toNumberOrUndefined(String(value)) })}
        />
        <InputField
          size="small"
          label={<RenderLabel label={strings.WorkspaceMenuMobileBreakpointLabel} icon={WORKSPACE_MENU_FIELD_ICONS.mobile} />}
          type="number"
          value={options?.mobileBreakpoint ?? ''}
          onChange={(value) => update({ mobileBreakpoint: toNumberOrUndefined(String(value)) })}
        />
        <InputField
          size="small"
          label={<RenderLabel label={strings.WorkspaceMenuOverflowLabel} icon={WORKSPACE_MENU_FIELD_ICONS.overflow} />}
          value={options?.overflowMenuLabel ?? ''}
          onChange={(value) => update({ overflowMenuLabel: String(value) })}
        />
        <InputField
          size="small"
          label={<RenderLabel label={strings.WorkspaceMenuMobileLabel} icon={WORKSPACE_MENU_FIELD_ICONS.mobile} />}
          value={options?.mobileMenuLabel ?? ''}
          onChange={(value) => update({ mobileMenuLabel: String(value) })}
        />
        <InputField
          size="small"
          label={<RenderLabel label={strings.WorkspaceMenuCloseMobileLabel} icon={WORKSPACE_MENU_FIELD_ICONS.close} />}
          value={options?.closeMobileMenuLabel ?? ''}
          onChange={(value) => update({ closeMobileMenuLabel: String(value) })}
        />
      </StackV2>
    </StackV2>
  );
};

SiteMegaMenuOptionsField.displayName = 'SiteMegaMenuOptionsField';