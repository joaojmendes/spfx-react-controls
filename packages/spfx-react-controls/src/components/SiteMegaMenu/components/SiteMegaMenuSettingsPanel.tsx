// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/WorkspaceMenuSettingsPanel.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceMenuSettingsPanel -> SiteMegaMenuSettingsPanel.
// - Private locale bundle replaced by the global useSiteMegaMenuStrings() hook
//   (plus the shared common bundle for the normalize factory).
// - normalizeWorkspaceMenuConfig receives the strings/common bundles as
//   parameters (global localization architecture).
import * as React from 'react';
import {
  Button,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  tokens,
  type Theme,
} from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { css } from '@emotion/css';
import { FluentUIProvider } from '../../FluentUIProvider';
import { RenderDrawer } from '../../RenderDrawer';
import { RenderHeader } from '../../RenderHeader';
import { StackV2 } from '../../Stack';
import { useCommonStrings, useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import type { IWorkspaceMenuConfig } from '../models/IWorkspaceMenuConfig';
import type { IWorkspaceMenuSettingsPanelProps } from '../models/IWorkspaceMenuSettingsPanelProps';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import { normalizeWorkspaceMenuConfig } from '../workspaceMenuDefaults';
import { createPersistedWorkspaceMenuBrand } from '../utils/workspaceMenuBrandResolver';
import {
  normalizeWorkspaceMenuHomeHref,
  resolveTenantRootUrl,
} from '../utils/workspaceMenuBreadcrumb';
import {
  assertWorkspaceMenuConfigUrlsAreSafe,
  validateWorkspaceMenuConfigUrls,
} from '../utils/workspaceMenuUrlValidation';
import { SiteMegaMenuManager } from './SiteMegaMenuManager';

const PANE_WIDTH = '620px';

const cloneConfig = (value: IWorkspaceMenuConfig): IWorkspaceMenuConfig =>
  JSON.parse(JSON.stringify(value)) as IWorkspaceMenuConfig;

export const SiteMegaMenuSettingsPanel: React.FC<IWorkspaceMenuSettingsPanelProps> = ({
  isOpen,
  config,
  audienceMembership,
  defaultBrandTitle,
  spfxContext,
  locale,
  theme,
  onDismiss,
  onSave,
}) => {
  const strings = useSiteMegaMenuStrings();
  const common = useCommonStrings();
  const { styles } = useWorkspaceMenuStyles();
  // useCommonStrings() returns a fresh merged object identity on every render
  // (useMergedComponentStrings), which would invalidate this memo — and the
  // clone-on-open effect below — on every render. The merged common strings are
  // stable for a given locale, so keying on the serialized values keeps the
  // memoization equivalent without changing any behavior.
  const commonKey = JSON.stringify(common);
  const normalizedConfig = React.useMemo(
    () => normalizeWorkspaceMenuConfig(config, strings, common),
    [config, strings, commonKey],
  );
  // The clone-on-open effect below must re-clone only when the editor opens
  // or when the authoritative configuration prop is refreshed. The localized
  // defaults inside normalizedConfig also change on locale switches and
  // localization overrides, but those must NOT discard unsaved draft edits:
  // the source keyed the effect on the config-driven memo, and the strings
  // bundle was a module-level constant there. Track the latest normalized
  // value in a ref so a genuine config refresh still clones fresh defaults.
  const normalizedConfigRef = React.useRef(normalizedConfig);
  normalizedConfigRef.current = normalizedConfig;
  const [draftConfig, setDraftConfig] = React.useState<IWorkspaceMenuConfig>(() => cloneConfig(normalizedConfig));
  const draftConfigRef = React.useRef<IWorkspaceMenuConfig>(draftConfig);
  draftConfigRef.current = draftConfig;
  const [isSaving, setIsSaving] = React.useState(false);
  const urlValidationIssues = React.useMemo(
    () => validateWorkspaceMenuConfigUrls(draftConfig),
    [draftConfig],
  );

  React.useEffect(() => {
    if (isOpen) {
      const nextDraft = cloneConfig(normalizedConfigRef.current);
      draftConfigRef.current = nextDraft;
      setDraftConfig(nextDraft);
    }
  }, [isOpen, config]);

  const saveConfig = React.useCallback(async (): Promise<void> => {
    if (urlValidationIssues.length > 0) return;

    setIsSaving(true);
    try {
      const tenantRootUrl = resolveTenantRootUrl(spfxContext?.pageContext.web.absoluteUrl);
      const latestDraft = draftConfigRef.current;
      const configToSave = cloneConfig({
        ...latestDraft,
        items: tenantRootUrl
          ? normalizeWorkspaceMenuHomeHref(latestDraft.items, tenantRootUrl)
          : latestDraft.items,
        brand: createPersistedWorkspaceMenuBrand(
          latestDraft.brand,
          defaultBrandTitle,
          spfxContext?.pageContext.web.logoUrl,
        ),
      });
      assertWorkspaceMenuConfigUrlsAreSafe(configToSave);
      await onSave(configToSave);
      onDismiss();
    } catch (error) {
      console.error('SharePointMegaMenu: the settings pane remains open because saving failed.', error);
    } finally {
      setIsSaving(false);
    }
  }, [defaultBrandTitle, onDismiss, onSave, spfxContext, urlValidationIssues.length]);

  const footerActions = (
    <StackV2 direction="horizontal" gap={tokens.spacingHorizontalS}>
      <Button appearance="primary" disabled={isSaving || urlValidationIssues.length > 0} onClick={saveConfig}>{strings.WorkspaceMenuSaveLabel}</Button>
      <Button appearance="secondary" disabled={isSaving} onClick={onDismiss}>{strings.WorkspaceMenuCancelLabel}</Button>
    </StackV2>
  );

  return (
    <FluentUIProvider theme={theme as Theme} applyStylesToPortals applicationName="workspace-menu-properties-pane">
      <RenderDrawer
        isOpen={isOpen}
        onOpenChange={(open: boolean) => !open && !isSaving && onDismiss()}
        style={{ width: PANE_WIDTH }}
        position="end"
        footerActions={footerActions}
        classNameHeader={css({ padding: 0 })}
      >
        <RenderHeader
          icon={<Icon icon="fluent:navigation-24-regular" width={92} height={92} color={tokens.colorBrandBackground} />}
          title={strings.WorkspaceMenuPropertiesTitle}
          description={strings.WorkspaceMenuPropertiesDescription}
          onDismiss={() => !isSaving && onDismiss()}
          showCloseButton={!isSaving}
        />
        <StackV2 direction="vertical" gap={tokens.spacingVerticalL} marginTop="l" className={styles.settingsContent}>
          {urlValidationIssues.length > 0 && (
            <MessageBar intent="error">
              <MessageBarBody>
                <MessageBarTitle>{strings.WorkspaceMenuUnsafeConfigurationTitle}</MessageBarTitle>
                {strings.WorkspaceMenuUnsafeConfigurationMessage}
              </MessageBarBody>
            </MessageBar>
          )}
          {audienceMembership.status === 'failed' && (
            <MessageBar intent="warning">
              <MessageBarBody>
                <MessageBarTitle>{strings.WorkspaceMenuAudienceResolutionErrorTitle}</MessageBarTitle>
                {strings.WorkspaceMenuAudienceResolutionErrorMessage}
              </MessageBarBody>
            </MessageBar>
          )}
          <SiteMegaMenuManager
            config={draftConfig}
            defaultBrandTitle={defaultBrandTitle}
            spfxContext={spfxContext}
            locale={locale}
            theme={theme}
            onChange={(nextConfig) => {
              draftConfigRef.current = nextConfig;
              setDraftConfig(nextConfig);
            }}
          />
        </StackV2>
      </RenderDrawer>
    </FluentUIProvider>
  );
};