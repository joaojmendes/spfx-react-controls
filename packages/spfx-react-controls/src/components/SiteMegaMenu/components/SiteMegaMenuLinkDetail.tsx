// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuLinkDetail.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceMenuLinkDetail -> SiteMegaMenuLinkDetail.
// - Private locale bundle replaced by the global useSiteMegaMenuStrings() hook.
import * as React from 'react';
import { Textarea } from '@fluentui/react-components';
import { InputField } from '../../InputField';
import { RenderLabel } from '../../RenderLabel';
import { StackV2 } from '../../Stack';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import type { IWorkspaceMenuLinkConfig } from '../models/IWorkspaceMenuLinkConfig';
import type { IWorkspaceMenuLinkDetailProps } from '../models/IWorkspaceMenuLinkDetailProps';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import { toNumberOrUndefined } from '../utils/workspaceMenuManagerUtils';
import { validateWorkspaceMenuNavigationTarget } from '../utils/workspaceMenuUrlValidation';
import { SiteMegaMenuAudienceField } from './SiteMegaMenuAudienceField';
import { SiteMegaMenuIconField } from './SiteMegaMenuIconField';
import { SiteMegaMenuNavigationPicker } from './SiteMegaMenuNavigationPicker';
import { SiteMegaMenuSectionMediaField } from './SiteMegaMenuSectionMediaField';
import { WORKSPACE_MENU_FIELD_ICONS } from './workspaceMenuFieldIcons';

export const SiteMegaMenuLinkDetail: React.FC<IWorkspaceMenuLinkDetailProps> = ({
  link,
  spfxContext,
  locale,
  isNavigationTargetReadOnly = false,
  showAudienceTargeting = true,
  showPriority = true,
  allowImageMedia = false,
  onChange,
}) => {
  const strings = useSiteMegaMenuStrings();
  const { styles } = useWorkspaceMenuStyles();
  const linkRef = React.useRef(link);
  linkRef.current = link;
  const navigationTargetIsInvalid = !validateWorkspaceMenuNavigationTarget(link.href).isValid;

  const update = React.useCallback(
    (partial: Partial<IWorkspaceMenuLinkConfig>): void => {
      const updated = { ...linkRef.current, ...partial };
      linkRef.current = updated;
      onChange(updated);
    },
    [onChange],
  );

  return (
    <StackV2 direction="vertical" gap="l"   className={styles.propertyPaneDetailRoot}>
      <InputField
        size="small"
        label={<RenderLabel label={strings.WorkspaceMenuTextLabel} icon={WORKSPACE_MENU_FIELD_ICONS.text} isRequired />}
        value={link.text}
        onChange={(value) => update({ text: String(value) })}
      />

      {allowImageMedia ? (
        <SiteMegaMenuSectionMediaField
          icon={link.icon}
          image={link.image}
          spfxContext={spfxContext}
          locale={locale}
          onChange={update}
        />
      ) : (
        <SiteMegaMenuIconField value={link.icon} onChange={(icon) => update({ icon })} />
      )}

      <StackV2 direction="vertical" gap="xs">
        <RenderLabel label={strings.WorkspaceMenuDescriptionLabel} icon={WORKSPACE_MENU_FIELD_ICONS.description} />
        <Textarea value={link.description ?? ''} resize="vertical" onChange={(_, data) => update({ description: data.value })} />
      </StackV2>

      <StackV2 direction="horizontal" gap="s" alignItems="flex-end" className={styles.navigationRow}>
        <InputField
          size="small"
          label={<RenderLabel label={strings.WorkspaceMenuNavigationTargetLabel} icon={WORKSPACE_MENU_FIELD_ICONS.navigation} />}
          message={navigationTargetIsInvalid ? strings.WorkspaceMenuUnsafeNavigationTargetError : undefined}
          messageType={navigationTargetIsInvalid ? 'error' : undefined}
          readOnly={isNavigationTargetReadOnly}
          value={link.href ?? ''}
          onChange={(value) => update({ href: String(value) })}
        />
        {!isNavigationTargetReadOnly && (
          <SiteMegaMenuNavigationPicker
            spfxContext={spfxContext}
            locale={locale}
            onPicked={(href) => update({ href })}
          />
        )}
      </StackV2>

      {showAudienceTargeting && (
        <SiteMegaMenuAudienceField
          audience={link.audience}
          spfxContext={spfxContext}
          onChange={(audience) => update({ audience })}
        />
      )}

      <StackV2 className={styles.propertyPaneGrid}>
        <InputField
          size="small"
          label={<RenderLabel label={strings.WorkspaceMenuKeyLabel} icon={WORKSPACE_MENU_FIELD_ICONS.key} />}
          value={link.key}
          onChange={(value) => update({ key: String(value) })}
        />
        {showPriority && (
          <InputField
            size="small"
            label={<RenderLabel label={strings.WorkspaceMenuOverflowPriorityLabel} icon={WORKSPACE_MENU_FIELD_ICONS.priority} />}
            type="number"
            value={link.overflowPriority ?? ''}
            onChange={(value) => update({ overflowPriority: toNumberOrUndefined(String(value)) })}
          />
        )}
      </StackV2>
    </StackV2>
  );
};

SiteMegaMenuLinkDetail.displayName = 'SiteMegaMenuLinkDetail';