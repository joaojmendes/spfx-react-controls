// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuActionDetail.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceMenuActionDetail -> SiteMegaMenuActionDetail.
// - Private locale bundle replaced by the global useSiteMegaMenuStrings() hook;
//   the source getLocalizedText(key, fallback) lookups now read the additive
//   global keys (English values preserve the exact source fallback literals).
import * as React from 'react';
import { Switch, Textarea } from '@fluentui/react-components';
import { DropdownField } from '../../DropDownField';
import { InputField } from '../../InputField';
import { RenderLabel } from '../../RenderLabel';
import { StackV2 } from '../../Stack';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import type { IWorkspaceMenuActionConfig } from '../models/IWorkspaceMenuActionConfig';
import type { IWorkspaceMenuActionDetailProps } from '../models/IWorkspaceMenuActionDetailProps';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import { validateWorkspaceMenuNavigationTarget } from '../utils/workspaceMenuUrlValidation';
import { SiteMegaMenuAudienceField } from './SiteMegaMenuAudienceField';
import { SiteMegaMenuIconField } from './SiteMegaMenuIconField';
import { SiteMegaMenuNavigationPicker } from './SiteMegaMenuNavigationPicker';
import { WORKSPACE_MENU_FIELD_ICONS } from './workspaceMenuFieldIcons';

export const SiteMegaMenuActionDetail: React.FC<IWorkspaceMenuActionDetailProps> = ({
  action,
  isRequiredAction = false,
  spfxContext,
  locale,
  onChange,
}) => {
  const strings = useSiteMegaMenuStrings();
  const { styles } = useWorkspaceMenuStyles();
  const actionRef = React.useRef(action);
  actionRef.current = action;
  const [description, setDescription] = React.useState(action.description ?? '');
  const committedDescriptionRef = React.useRef(description);
  const navigationTargetIsInvalid = !validateWorkspaceMenuNavigationTarget(action.href).isValid;

  React.useEffect(() => {
    const configuredDescription = action.description ?? '';
    if (configuredDescription === committedDescriptionRef.current) return;

    committedDescriptionRef.current = configuredDescription;
    setDescription(configuredDescription);
  }, [action.description]);

  const update = React.useCallback(
    (partial: Partial<IWorkspaceMenuActionConfig>): void => {
      const updatedAction = { ...actionRef.current, ...partial };
      actionRef.current = updatedAction;
      onChange(updatedAction);
    },
    [onChange],
  );

  const updateDescription = React.useCallback(
    (value: string): void => {
      committedDescriptionRef.current = value;
      setDescription(value);
      update({ description: value });
    },
    [update],
  );

  const isBuiltInAction = isRequiredAction || !!action.actionKey;

  return (
    <StackV2 direction="vertical" gap="l" padding="m"  className={styles.propertyPaneDetailRoot}>
      {!isRequiredAction && (
        <StackV2 direction="vertical" gap="xs">
          <RenderLabel label={strings.WorkspaceMenuActionAvailableLabel} icon={WORKSPACE_MENU_FIELD_ICONS.availability} />
          <Switch
            checked={action.isAvailable !== false}
            label={action.isAvailable !== false ? strings.WorkspaceMenuActionAvailableOnLabel : strings.WorkspaceMenuActionAvailableOffLabel}
            onChange={(_, data) => update({ isAvailable: data.checked })}
          />
        </StackV2>
      )}

      <InputField
        size="small"
        label={<RenderLabel label={strings.WorkspaceMenuTextLabel} icon={WORKSPACE_MENU_FIELD_ICONS.text} isRequired />}
        value={action.text}
        onChange={(value) => update({ text: String(value) })}
      />

      <SiteMegaMenuIconField value={action.icon} onChange={(icon) => update({ icon })} />

      <StackV2 className={styles.propertyPaneGrid}>
        <StackV2 direction="vertical" gap="xs">
          <RenderLabel label={strings.WorkspaceMenuActionAppearanceLabel} icon={WORKSPACE_MENU_FIELD_ICONS.actionAppearance} />
          <DropdownField
            size="small"
            value={action.buttonAppearance ?? ''}
            onChange={(_value) => update({ buttonAppearance: (_value || undefined) as IWorkspaceMenuActionConfig['buttonAppearance'] })} options={[
              {
                text: strings.WorkspaceMenuActionAppearanceDefaultOption,
                value: ''
              },
              {
                text: strings.WorkspaceMenuActionAppearancePrimaryOption,
                value: 'primary'
              },
              {
                text: strings.WorkspaceMenuActionAppearanceSecondaryOption,
                value: 'secondary'
              },
              {
                text: strings.WorkspaceMenuActionAppearanceSubtleOption,
                value: 'subtle'
              },
              {
                text: strings.WorkspaceMenuActionAppearanceTransparentOption,
                value: 'transparent'
              }
            ]}>

          </DropdownField>
        </StackV2>

        <StackV2 direction="vertical" gap="xs">
          <RenderLabel label={strings.WorkspaceMenuActionShapeLabel} icon={WORKSPACE_MENU_FIELD_ICONS.actionShape} />
          <DropdownField
            size="small"

            value={action.shape ?? ''}
            onChange={(value) => update({ shape: (value || undefined) as IWorkspaceMenuActionConfig['shape'] })} options={[
              {
                text: strings.WorkspaceMenuActionShapeDefaultOption,
                value: ''
              },
              {
                text: strings.WorkspaceMenuActionShapeRoundedOption,
                value: 'rounded'
              },
              {
                text: strings.WorkspaceMenuActionShapeCircularOption,
                value: 'circular'
              },
              {
                text: strings.WorkspaceMenuActionShapeSquareOption,
                value: 'square'
              }
            ]}
          >

          </DropdownField>
        </StackV2>
      </StackV2>

      <StackV2 direction="vertical" gap="xs">
        <RenderLabel label={strings.WorkspaceMenuActionShowIconOnlyLabel} icon={WORKSPACE_MENU_FIELD_ICONS.icon} />
        <Switch
          checked={action.showIconOnly === true}
          label={action.showIconOnly === true
            ? strings.WorkspaceMenuActionShowIconOnlyOnLabel
            : strings.WorkspaceMenuActionShowIconOnlyOffLabel}
          onChange={(_, data) => update({ showIconOnly: data.checked })}
        />
      </StackV2>

      <StackV2 direction="vertical" gap="xs">
        <RenderLabel label={strings.WorkspaceMenuDescriptionLabel} icon={WORKSPACE_MENU_FIELD_ICONS.description} />
        <Textarea
          aria-label={strings.WorkspaceMenuDescriptionLabel}
          value={description}
          resize="vertical"
          onChange={(_, data) => updateDescription(data.value)}
        />
      </StackV2>

      {!isRequiredAction && (
        <StackV2 direction="horizontal" gap="s" alignItems="flex-end" className={styles.navigationRow}>
          <InputField
            size="small"
            label={<RenderLabel label={strings.WorkspaceMenuNavigationTargetLabel} icon={WORKSPACE_MENU_FIELD_ICONS.navigation} />}
            message={navigationTargetIsInvalid ? strings.WorkspaceMenuUnsafeNavigationTargetError : undefined}
            messageType={navigationTargetIsInvalid ? 'error' : undefined}
            value={action.href ?? ''}
            onChange={(value) => update({ href: String(value) })}
          />
          <SiteMegaMenuNavigationPicker spfxContext={spfxContext} locale={locale} onPicked={(href) => update({ href })} />
        </StackV2>
      )}

      {!isRequiredAction && (
        <SiteMegaMenuAudienceField
          audience={action.audience}
          spfxContext={spfxContext}
          onChange={(audience) => update({ audience })}
        />
      )}

      <StackV2 className={styles.propertyPaneGrid}>
        <InputField
          size="small"
          disabled={isRequiredAction}
          label={<RenderLabel label={strings.WorkspaceMenuKeyLabel} icon={WORKSPACE_MENU_FIELD_ICONS.key} />}
          value={action.key}
          onChange={(value) => update({ key: String(value) })}
        />
        {isBuiltInAction && (
          <InputField
            size="small"
            disabled
            label={<RenderLabel label={strings.WorkspaceMenuActionCommandLabel} icon={WORKSPACE_MENU_FIELD_ICONS.actionCommand} />}
            value={action.actionKey ?? ''}
          />
        )}
      </StackV2>
    </StackV2>
  );
};

SiteMegaMenuActionDetail.displayName = 'SiteMegaMenuActionDetail';