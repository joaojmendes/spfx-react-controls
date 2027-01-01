// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuItemDetail.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceMenuItemDetail -> SiteMegaMenuItemDetail.
// - Private locale bundle replaced by the global useSiteMegaMenuStrings() hook.
import * as React from 'react';
import { Textarea } from '@fluentui/react-components';
import { InputField } from '../../InputField';
import { RenderLabel } from '../../RenderLabel';
import { StackV2 } from '../../Stack';
import { TypographyControl } from '../../TypographyControl';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import type { IWorkspaceMenuItemConfig } from '../models/IWorkspaceMenuItemConfig';
import type { IWorkspaceMenuItemDetailProps } from '../models/IWorkspaceMenuItemDetailProps';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import { isWorkspaceMenuHomeItem } from '../utils/workspaceMenuBreadcrumb';
import { SiteMegaMenuLinkDetail } from './SiteMegaMenuLinkDetail';
import { SiteMegaMenuLinksField } from './SiteMegaMenuLinksField';
import { SiteMegaMenuSectionsField } from './SiteMegaMenuSectionsField';
import { WORKSPACE_MENU_FIELD_ICONS } from './workspaceMenuFieldIcons';

export const SiteMegaMenuItemDetail: React.FC<IWorkspaceMenuItemDetailProps> = ({
  item,
  spfxContext,
  locale,
  onChange,
}) => {
  const strings = useSiteMegaMenuStrings();
  const { styles } = useWorkspaceMenuStyles();
  const itemRef = React.useRef(item);
  itemRef.current = item;
  const isHome = isWorkspaceMenuHomeItem(item);

  const update = React.useCallback(
    (partial: Partial<IWorkspaceMenuItemConfig>): void => {
      const updated = { ...itemRef.current, ...partial };
      itemRef.current = updated;
      onChange(updated);
    },
    [onChange],
  );

  return (
    <StackV2 direction="vertical" gap="l" padding="m" className={styles.propertyPaneDetailRoot}>
      <StackV2 direction="vertical" gap="xs">
        <TypographyControl fontSize="m" fontWeight="semibold" className={styles.sectionTitle}>
          {strings.WorkspaceMenuItemPropertiesTitle}
        </TypographyControl>
      </StackV2>

      <SiteMegaMenuLinkDetail
        link={item}
        isNavigationTargetReadOnly={isHome}
        showAudienceTargeting={!isHome}
        spfxContext={spfxContext}
        locale={locale}
        onChange={(updatedLink) => {
          const updatedItem: IWorkspaceMenuItemConfig = {
            ...itemRef.current,
            ...updatedLink,
            audience: isHome ? undefined : updatedLink.audience,
          };
          itemRef.current = updatedItem;
          onChange(updatedItem);
        }}
      />

      <StackV2 className={styles.propertyPaneGrid}    >
        <InputField
          size="small"
          label={<RenderLabel label={strings.WorkspaceMenuBadgeLabel} icon={WORKSPACE_MENU_FIELD_ICONS.badge} />}
          value={item.badgeText ?? ''}
          onChange={(value) => update({ badgeText: String(value) })}
        />
        <InputField
          size="small"
          label={<RenderLabel label={strings.WorkspaceMenuFeaturedTitleLabel} icon={WORKSPACE_MENU_FIELD_ICONS.text} />}
          value={item.featuredTitle ?? ''}
          onChange={(value) => update({ featuredTitle: String(value) })}
        />
      </StackV2>

      <StackV2 direction="vertical" gap="xs">
        <RenderLabel label={strings.WorkspaceMenuFeaturedDescriptionLabel} icon={WORKSPACE_MENU_FIELD_ICONS.description} />
        <Textarea value={item.featuredDescription ?? ''} resize="vertical" onChange={(_, data) => update({ featuredDescription: data.value })} />
      </StackV2>

      <InputField
        size="small"
        label={<RenderLabel label={strings.WorkspaceMenuPanelFooterLabel} icon={WORKSPACE_MENU_FIELD_ICONS.panel} />}
        value={item.panelFooterText ?? ''}
        onChange={(value) => update({ panelFooterText: String(value) })}
      />

      <SiteMegaMenuLinksField
        title={strings.WorkspaceMenuPanelFooterButtonsTitle}
        links={item.panelFooterButtons}
        emptyText={strings.WorkspaceMenuNoPanelFooterButtonsText}
        addText={strings.WorkspaceMenuAddPanelFooterButtonLabel}
        spfxContext={spfxContext}
        locale={locale}
        showPriority={false}
        onChange={(panelFooterButtons) => update({ panelFooterButtons })}
      />

      <SiteMegaMenuLinksField
        title={strings.WorkspaceMenuDirectLinksTitle}
        links={item.items}
        emptyText={strings.WorkspaceMenuNoDirectLinksText}
        addText={strings.WorkspaceMenuAddLinkLabel}
        spfxContext={spfxContext}
        locale={locale}
        allowImageMedia
        onChange={(items) => update({ items })}
      />

      <SiteMegaMenuSectionsField
        sections={item.sections}
        spfxContext={spfxContext}
        locale={locale}
        onChange={(sections) => update({ sections })}
      />
    </StackV2>
  );
};

SiteMegaMenuItemDetail.displayName = 'SiteMegaMenuItemDetail';