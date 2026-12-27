// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuSectionDetail.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceMenuSectionDetail -> SiteMegaMenuSectionDetail.
// - Private locale bundle replaced by the global useSiteMegaMenuStrings() hook.
import * as React from 'react';
import { Textarea } from '@fluentui/react-components';
import { InputField } from '../../InputField';
import { RenderLabel } from '../../RenderLabel';
import { StackV2 } from '../../Stack';
import { TypographyControl } from '../../TypographyControl';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import type { IWorkspaceMenuSectionConfig } from '../models/IWorkspaceMenuSectionConfig';
import type { IWorkspaceMenuSectionDetailProps } from '../models/IWorkspaceMenuSectionDetailProps';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import { SiteMegaMenuAudienceField } from './SiteMegaMenuAudienceField';
import { SiteMegaMenuLinksField } from './SiteMegaMenuLinksField';
import { WORKSPACE_MENU_FIELD_ICONS } from './workspaceMenuFieldIcons';

export const SiteMegaMenuSectionDetail: React.FC<IWorkspaceMenuSectionDetailProps> = ({ section, spfxContext, locale, onChange }) => {
  const strings = useSiteMegaMenuStrings();
  const { styles } = useWorkspaceMenuStyles();
  const sectionRef = React.useRef(section);
  sectionRef.current = section;

  const update = React.useCallback(
    (partial: Partial<IWorkspaceMenuSectionConfig>): void => {
      const updated = { ...sectionRef.current, ...partial };
      sectionRef.current = updated;
      onChange(updated);
    },
    [onChange],
  );

  return (
    <StackV2 direction="vertical" gap="l" padding="m" className={styles.propertyPaneDetailRoot}>
      <StackV2 direction="vertical" gap="xs">
        <TypographyControl fontSize="m" fontWeight="semibold" className={styles.sectionTitle}>
          {strings.WorkspaceMenuSectionPropertiesTitle}
        </TypographyControl>
      </StackV2>

      <StackV2 className={styles.propertyPaneGrid}>
        <InputField
          size="small"
          label={<RenderLabel label={strings.WorkspaceMenuTitleLabel} icon={WORKSPACE_MENU_FIELD_ICONS.text} isRequired />}
          value={section.title}
          onChange={(value) => update({ title: String(value) })}
        />
        <InputField
          size="small"
          label={<RenderLabel label={strings.WorkspaceMenuKeyLabel} icon={WORKSPACE_MENU_FIELD_ICONS.key} />}
          value={section.key}
          onChange={(value) => update({ key: String(value) })}
        />
      </StackV2>

      <StackV2 direction="vertical" gap="xs">
        <RenderLabel label={strings.WorkspaceMenuDescriptionLabel} icon={WORKSPACE_MENU_FIELD_ICONS.description} />
        <Textarea value={section.description ?? ''} resize="vertical" onChange={(_, data) => update({ description: data.value })} />
      </StackV2>

      <SiteMegaMenuAudienceField
        audience={section.audience}
        spfxContext={spfxContext}
        onChange={(audience) => update({ audience })}
      />

      <SiteMegaMenuLinksField
        title={strings.WorkspaceMenuSectionLinksTitle}
        links={section.items}
        emptyText={strings.WorkspaceMenuNoSectionLinksText}
        addText={strings.WorkspaceMenuAddSectionLinkLabel}
        spfxContext={spfxContext}
        locale={locale}
        allowImageMedia
        onChange={(items) => update({ items })}
      />
    </StackV2>
  );
};

SiteMegaMenuSectionDetail.displayName = 'SiteMegaMenuSectionDetail';