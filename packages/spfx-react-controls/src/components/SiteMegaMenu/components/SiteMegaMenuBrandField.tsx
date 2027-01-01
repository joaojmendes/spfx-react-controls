// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuBrandField.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceMenuBrandField -> SiteMegaMenuBrandField.
// - Private locale bundle replaced by the global useSiteMegaMenuStrings() hook.
import * as React from 'react';
import { tokens } from '@fluentui/react-components';
import { InputField } from '../../InputField';
import { RenderLabel } from '../../RenderLabel';
import { StackV2 } from '../../Stack';
import { TypographyControl } from '../../TypographyControl';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import type { IWorkspaceMenuBrandConfig } from '../models/IWorkspaceMenuBrandConfig';
import type { IWorkspaceMenuBrandFieldProps } from '../models/IWorkspaceMenuBrandFieldProps';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import { SiteMegaMenuBrandColorField } from './SiteMegaMenuBrandColorField';
import { SiteMegaMenuBrandMediaField } from './SiteMegaMenuBrandMediaField';
import { WORKSPACE_MENU_FIELD_ICONS } from './workspaceMenuFieldIcons';

export const SiteMegaMenuBrandField: React.FC<IWorkspaceMenuBrandFieldProps> = ({
  brand,
  defaultTitle,
  defaultImageUrl,
  theme,
  spfxContext,
  locale,
  onChange,
}) => {
  const strings = useSiteMegaMenuStrings();
  const { styles } = useWorkspaceMenuStyles();

  const update = React.useCallback(
    (partial: Partial<IWorkspaceMenuBrandConfig>): void => {
      onChange({ ...brand, ...partial });
    },
    [brand, onChange],
  );

  return (
    <StackV2 gap="m" className={styles.propertyPaneCard}>
      <StackV2 gap="xs">
        <TypographyControl fontWeight="semibold">{strings.WorkspaceMenuBrandTitle}</TypographyControl>
        <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
          {strings.WorkspaceMenuBrandDescription}
        </TypographyControl>
      </StackV2>

      <InputField
        size="small"
        label={<RenderLabel label={strings.WorkspaceMenuTitleLabel} icon={WORKSPACE_MENU_FIELD_ICONS.text} />}
        value={brand?.title ?? defaultTitle}
        onChange={(value) => update({ title: String(value) })}
      />

      <SiteMegaMenuBrandColorField
        color={brand?.backgroundColor}
        theme={theme}
        onChange={(backgroundColor) => update({ backgroundColor })}
        onReset={() => update({ backgroundColor: undefined })}
        resetDisabled={!brand?.backgroundColor}
      />

      <SiteMegaMenuBrandMediaField
        brand={brand}
        defaultImageUrl={defaultImageUrl}
        spfxContext={spfxContext}
        locale={locale}
        onChange={onChange}
      />
    </StackV2>
  );
};

SiteMegaMenuBrandField.displayName = 'SiteMegaMenuBrandField';