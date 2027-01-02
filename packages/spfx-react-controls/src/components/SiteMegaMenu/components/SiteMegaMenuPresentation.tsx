// Copy-first port of the source SharePointMegaMenu.tsx
// (sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/SharePointMegaMenu.tsx).
// Adaptations (no semantic change): component renamed
// SharePointMegaMenu -> SiteMegaMenu; internal component imports retargeted
// to this library's own MegaMenu/Breadcrumb/Stack/FluentUIProvider/
// CustomTooltip/SiteMegaMenu* components; the private resx locale bundle is
// replaced by the global useSiteMegaMenuStrings() hook (the three keys used
// here — WorkspaceMenuBreadcrumbHomeLabel, WorkspaceMenuNavigationLabel and
// WorkspaceMenuBreadcrumbNavigationLabel — already exist in the global
// siteMegaMenu namespace with the exact source English values); the
// performance-mark util is the SM2B port in ../utils.
/* eslint-disable no-void */
import * as React from 'react';

import { mergeClasses, tokens } from '@fluentui/react-components';
import type { Theme } from '@fluentui/react-components';
import { Breadcrumb } from '../../Breadcrumb';
import type { IBreadcrumbItem, IBreadcrumbItemStyles } from '../../Breadcrumb';
import { FluentUIProvider } from '../../FluentUIProvider';
import { MegaMenu } from '../../MegaMenu';
import type { IMegaMenuItem, IMegaMenuProps } from '../../MegaMenu';
import type { IAppItem } from '../../Apps';
import { StackV2 } from '../../Stack';
import {
  useCommonStrings,
  useSiteMegaMenuStrings,
} from '../../../hooks/useLocalizationStrings';
import type { IWorkspaceMenuConfig } from '../models/IWorkspaceMenuConfig';
import type { ISiteMegaMenuPresentationProps } from '../models/ISiteMegaMenuPresentationProps';
import { SiteMegaMenuBrand } from './SiteMegaMenuBrand';
import {
  normalizeWorkspaceMenuConfig,
  toMegaMenuItem,
} from '../workspaceMenuDefaults';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import { SiteMegaMenuActions } from './SiteMegaMenuActions';
import { SiteMegaMenuUserAccount } from './SiteMegaMenuUserAccount';
import {
  normalizeWorkspaceMenuHomeHref,
  resolveWorkspaceMenuBreadcrumb,
  resolveWorkspaceMenuSelectedKey,
  resolveTenantRootUrl,
} from '../utils/workspaceMenuBreadcrumb';
import { useWorkspaceMenuBreadcrumbContext } from '../hooks/useWorkspaceMenuBreadcrumbContext';
import {
  assertWorkspaceMenuConfigUrlsAreSafe,
  resolveSafeWorkspaceMenuNavigationTarget,
} from '../utils/workspaceMenuUrlValidation';
import {
  createWorkspaceMenuTheme,
  resolveWorkspaceMenuColors,
} from '../utils/workspaceMenuColors';
import { filterWorkspaceMenuConfigByAudience } from '../utils/workspaceMenuAudience';
import {
  filterWorkspaceMenuBranchByResourceAccess,
  filterWorkspaceMenuTopLevelByResourceAccess,
} from '../utils/workspaceMenuResourceAccess';
import { useWorkspaceMenuResourceAccess } from '../hooks/useWorkspaceMenuResourceAccess';
import {
  markWorkspaceMenuPerformance,
  measureWorkspaceMenuInteractive,
  WORKSPACE_MENU_PERFORMANCE_MARKS,
} from '../utils/workspaceMenuPerformance';

const SiteMegaMenuSettingsPanel = React.lazy(async () => {
  const module = await import(
    /* webpackChunkName: 'workspace-menu-settings' */
    './SiteMegaMenuSettingsPanel'
  );
  return { default: module.SiteMegaMenuSettingsPanel };
});

const COMPACT_BREADCRUMB_STYLES: React.CSSProperties = {
  width: '100%',
  minHeight: 0,
  boxSizing: 'border-box',
  paddingBlock: tokens.spacingVerticalXXS,
  paddingInline: tokens.spacingHorizontalS,
  color: tokens.colorNeutralForegroundOnBrand,
  backgroundColor: tokens.colorBrandBackgroundSelected,
};

const COMPACT_BREADCRUMB_ITEM_STYLES: IBreadcrumbItemStyles = {
  button: {
    height: 'auto',
    minHeight: tokens.lineHeightBase200,
    paddingBlock: 0,
    paddingInline: tokens.spacingHorizontalXXS,
    color: tokens.colorNeutralForegroundOnBrand,
  },
  text: {
    color: tokens.colorNeutralForegroundOnBrand,
    lineHeight: tokens.lineHeightBase200,
    paddingBlock: 0,
    paddingInline: tokens.spacingHorizontalXXS,
  },
  icon: {
    color: tokens.colorNeutralForegroundOnBrand,
  },
  separator: {
    color: tokens.colorNeutralForegroundOnBrand,
  },
};

const WORKSPACE_MENU_ROOT_ID = 'spteck-workspace-menu';

interface IRenderedMenuButtonProps {
  className?: string;
  onAuxClickCapture?: React.MouseEventHandler<HTMLElement>;
  onClickCapture?: React.MouseEventHandler<HTMLElement>;
  onMouseEnter?: React.MouseEventHandler<HTMLElement>;
  onFocus?: React.FocusEventHandler<HTMLElement>;
}

const isModifiedClick = (event?: React.MouseEvent<HTMLElement>): boolean =>
  !!event &&
  (event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button === 1);

const hasMenuPanel = (item: IMegaMenuItem): boolean =>
  !!item.panel ||
  !!item.featuredContent ||
  !!item.panelFooter ||
  !!item.items?.length ||
  !!item.sections?.length;

const openNavigationTarget = (
  href?: string,
  event?: React.MouseEvent<HTMLElement>,
): void => {
  const target = resolveSafeWorkspaceMenuNavigationTarget(href);
  if (!target) return;

  event?.preventDefault();
  event?.stopPropagation();

  if (isModifiedClick(event)) {
    window.open(target, '_blank', 'noopener,noreferrer');
    return;
  }

  window.location.href = target;
};

export const SiteMegaMenuPresentation: React.FC<ISiteMegaMenuPresentationProps> = ({
  currentHref,
  title,
  config,
  audienceMembership,
  canManageMenu,
  spfxContext,
  locale,
  theme,
  showUser = false,
  onConfigChange,
}) => {
  const strings = useSiteMegaMenuStrings();
  const common = useCommonStrings();
  const { styles } = useWorkspaceMenuStyles();
  // useCommonStrings() returns a fresh merged object identity on every render
  // (useMergedComponentStrings). The merged common strings are stable for a
  // given locale, so keying the memo on the serialized values preserves the
  // source memoization (the source's defaults module used a module-level
  // constant strings bundle). Same pattern as SiteMegaMenuSettingsPanel.
  const commonKey = JSON.stringify(common);
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);
  const [selectedKey, setSelectedKey] = React.useState<string | undefined>();

  React.useEffect(() => {
    markWorkspaceMenuPerformance(WORKSPACE_MENU_PERFORMANCE_MARKS.interactive);
    measureWorkspaceMenuInteractive();
  }, []);

  // Keep an authoritative in-component snapshot for the editor. The save callback
  // persists asynchronously through the root service; the settings drawer must not
  // reopen from an older prop snapshot while that parent update is propagating.
  // SM2B hardening (deviation from source): the prop sync runs during render
  // (React's adjust-state-when-props-change pattern) instead of in an effect,
  // so after an identity transition the FIRST committed render never exposes
  // the previous context's configuration through the navigation, audience
  // filtering or the settings drawer. A locally saved snapshot (source prop
  // unchanged) is still preferred over the lagging parent prop until the
  // parent update arrives.
  const [editorConfig, setEditorConfig] = React.useState<
    IWorkspaceMenuConfig | undefined
  >(config);
  const [editorConfigSource, setEditorConfigSource] = React.useState<
    IWorkspaceMenuConfig | undefined
  >(config);
  if (editorConfigSource !== config) {
    setEditorConfigSource(config);
    setEditorConfig(config);
  }

  const normalizedConfig = React.useMemo(
    () => normalizeWorkspaceMenuConfig(editorConfig, strings, common),
    [commonKey, editorConfig, strings],
  );
  const menuColors = React.useMemo(
    () => resolveWorkspaceMenuColors(theme, normalizedConfig.brand?.backgroundColor),
    [normalizedConfig.brand?.backgroundColor, theme],
  );
  const menuTheme = React.useMemo(
    () => createWorkspaceMenuTheme(theme, menuColors),
    [menuColors, theme],
  );
  const [tools, setTools] = React.useState(normalizedConfig.tools ?? []);
  const toolsRef = React.useRef(tools);
  toolsRef.current = tools;
  const audienceFilteredConfig = React.useMemo(
    () =>
      filterWorkspaceMenuConfigByAudience(normalizedConfig, audienceMembership),
    [audienceMembership, normalizedConfig],
  );
  const {
    topLevelState: resourceTopLevelState,
    branchStates: resourceBranchStates,
    resolveBranch: resolveResourceBranch,
  } = useWorkspaceMenuResourceAccess(spfxContext, audienceFilteredConfig);
  const resourceWebUrl =
    spfxContext?.pageContext.web.absoluteUrl ?? currentHref;
  const resourceFilteredConfig = React.useMemo(() => {
    const topLevelFiltered = filterWorkspaceMenuTopLevelByResourceAccess(
      audienceFilteredConfig,
      resourceTopLevelState,
      resourceWebUrl,
    );

    return {
      ...topLevelFiltered,
      items: topLevelFiltered.items.map((item) => {
        const branchState = resourceBranchStates.get(item.key);
        return branchState
          ? filterWorkspaceMenuBranchByResourceAccess(
              item,
              branchState,
              resourceWebUrl,
            )
          : filterWorkspaceMenuBranchByResourceAccess(
              item,
              {
                status: 'resolving',
                allowedResourceKeys: new Set<string>(),
                deniedResourceKeys: new Set<string>(),
              },
              resourceWebUrl,
            );
      }),
    };
  }, [
    audienceFilteredConfig,
    resourceBranchStates,
    resourceTopLevelState,
    resourceWebUrl,
  ]);
  const tenantRootUrl = React.useMemo(
    () => resolveTenantRootUrl(currentHref) ?? currentHref,
    [currentHref],
  );
  const navigationItems = React.useMemo(
    () =>
      normalizeWorkspaceMenuHomeHref(
        resourceFilteredConfig.items,
        tenantRootUrl,
      ),
    [resourceFilteredConfig.items, tenantRootUrl],
  );
  const editorNavigationItems = React.useMemo(
    () => normalizeWorkspaceMenuHomeHref(normalizedConfig.items, tenantRootUrl),
    [normalizedConfig.items, tenantRootUrl],
  );
  const navigationConfig = React.useMemo<IWorkspaceMenuConfig>(
    () => ({ ...normalizedConfig, items: editorNavigationItems }),
    [editorNavigationItems, normalizedConfig],
  );
  const menuItems = React.useMemo(
    () => navigationItems.map((item) => toMegaMenuItem(item, strings)),
    [navigationItems, strings],
  );
  const breadcrumbContext = useWorkspaceMenuBreadcrumbContext(
    spfxContext,
    currentHref,
    strings.WorkspaceMenuBreadcrumbHomeLabel,
  );
  const urlSelectedKey = React.useMemo(
    () => resolveWorkspaceMenuSelectedKey(navigationItems, currentHref),
    [currentHref, navigationItems],
  );
  const breadcrumbPath = React.useMemo(
    () =>
      resolveWorkspaceMenuBreadcrumb(
        navigationItems,
        selectedKey,
        breadcrumbContext,
      ),
    [breadcrumbContext, navigationItems, selectedKey],
  );
  const breadcrumbItems = React.useMemo<IBreadcrumbItem[]>(
    () =>
      breadcrumbPath.map((entry, index) => ({
        label: entry.label,
        onClick:
          index < breadcrumbPath.length - 1
            ? () =>
                entry.href
                  ? openNavigationTarget(entry.href)
                  : setSelectedKey(entry.key)
            : undefined,
      })),
    [breadcrumbPath],
  );

  React.useEffect(() => {
    setSelectedKey(urlSelectedKey);
  }, [currentHref, urlSelectedKey]);

  React.useEffect(() => {
    const configuredTools = normalizedConfig.tools ?? [];
    toolsRef.current = configuredTools;
    setTools(configuredTools);
  }, [normalizedConfig.tools]);

  React.useEffect(() => {
    if (!canManageMenu && isSettingsOpen) setIsSettingsOpen(false);
  }, [canManageMenu, isSettingsOpen]);

  const handleConfigSave = React.useCallback(
    async (nextConfig: IWorkspaceMenuConfig): Promise<void> => {
      // Apply the exact saved snapshot synchronously before awaiting SharePoint.
      // This guarantees that reopening Settings in the same page session receives
      // the audience data (and every other edited field) that was just saved.
      setEditorConfig(nextConfig);

      try {
        await onConfigChange?.(nextConfig);
      } catch (error) {
        // Restore the last parent-owned snapshot when persistence fails.
        setEditorConfig(config);
        throw error;
      }
    },
    [config, onConfigChange],
  );

  const handleItemSelect = React.useCallback<
    NonNullable<IMegaMenuProps['onItemSelect']>
  >(
    (item, event) => {
      setSelectedKey(item.key);
      const configuredItem = audienceFilteredConfig.items.find(
        ({ key }) => key === item.key,
      );
      if (configuredItem && hasMenuPanel(item)) {
        void resolveResourceBranch(configuredItem);
      }

      if (item.href && !hasMenuPanel(item)) {
        openNavigationTarget(item.href, event as React.MouseEvent<HTMLElement>);
      }
    },
    [audienceFilteredConfig.items, resolveResourceBranch],
  );

  const handleLinkSelect = React.useCallback<
    NonNullable<IMegaMenuProps['onLinkSelect']>
  >((item, _parentItem, event) => {
    setSelectedKey(item.key);
    openNavigationTarget(item.href, event as React.MouseEvent<HTMLElement>);
  }, []);

  const persistTools = React.useCallback(
    (updatedTools: IAppItem[]): void => {
      const updatedConfig: IWorkspaceMenuConfig = {
        ...navigationConfig,
        tools: updatedTools,
      };

      try {
        assertWorkspaceMenuConfigUrlsAreSafe(updatedConfig);
        toolsRef.current = updatedTools;
        setTools(updatedTools);
        Promise.resolve(onConfigChange?.(updatedConfig)).catch(
          (error: unknown) => {
            console.error('SharePointMegaMenu: failed to save tools.', error);
          },
        );
      } catch (error) {
        console.error(
          'SharePointMegaMenu: refused to save an unsafe tool.',
          error,
        );
      }
    },
    [navigationConfig, onConfigChange],
  );

  const handleToolAdd = React.useCallback(
    (item: IAppItem): void => persistTools(toolsRef.current.concat(item)),
    [persistTools],
  );

  const handleToolEdit = React.useCallback(
    (item: IAppItem): void =>
      persistTools(
        toolsRef.current.map((tool) => (tool.id === item.id ? item : tool)),
      ),
    [persistTools],
  );

  const handleToolDelete = React.useCallback(
    (id: string): void =>
      persistTools(toolsRef.current.filter((tool) => tool.id !== id)),
    [persistTools],
  );

  const renderNavigableTrigger = React.useCallback<
    NonNullable<IMegaMenuProps['renderTrigger']>
  >(
    (item, defaultRender, context) => {
      const canNavigate = !!item.href && !hasMenuPanel(item);
      const trigger =
        defaultRender() as React.ReactElement<IRenderedMenuButtonProps>;

      return React.cloneElement(trigger, {
        className: mergeClasses(
          trigger.props.className,
          context.isSelected ? styles.selectedMenuTrigger : styles.menuTrigger,
        ),
        onClickCapture: canNavigate
          ? (event) => openNavigationTarget(item.href, event)
          : undefined,
        onAuxClickCapture: canNavigate
          ? (event) => openNavigationTarget(item.href, event)
          : undefined,
        onMouseEnter: () => {
          const configuredItem = audienceFilteredConfig.items.find(
            ({ key }) => key === item.key,
          );
          if (configuredItem) void resolveResourceBranch(configuredItem);
        },
        onFocus: () => {
          const configuredItem = audienceFilteredConfig.items.find(
            ({ key }) => key === item.key,
          );
          if (configuredItem) void resolveResourceBranch(configuredItem);
        },
      });
    },
    [
      audienceFilteredConfig.items,
      resolveResourceBranch,
      styles.menuTrigger,
      styles.selectedMenuTrigger,
    ],
  );

  const renderNavigableLink = React.useCallback<
    NonNullable<IMegaMenuProps['renderLink']>
  >((item, defaultRender) => {
    if (!item.href) return defaultRender();
    const link =
      defaultRender() as React.ReactElement<IRenderedMenuButtonProps>;

    return React.cloneElement(link, {
      onClickCapture: (event) => openNavigationTarget(item.href, event),
      onAuxClickCapture: (event) => openNavigationTarget(item.href, event),
    });
  }, []);

  const handleAction = React.useCallback((actionKey: string): void => {
    switch (actionKey) {
      case 'settings':
        setIsSettingsOpen(true);
        return;
      default:
        return;
    }
  }, []);

  return (
    <FluentUIProvider theme={menuTheme as Theme} applicationName={'MegaMenu-'} applyStylesToPortals={true}>
      <StackV2 id={WORKSPACE_MENU_ROOT_ID} className={styles.root}>
        <MegaMenu
          className={styles.menuSurface}
          ariaLabel={strings.WorkspaceMenuNavigationLabel}
          brand={
            <SiteMegaMenuBrand
              brand={normalizedConfig.brand}
              defaultTitle={title}
              defaultImageUrl={spfxContext?.pageContext.web.logoUrl}
            />
          }
          items={menuItems}
          actions={
            <>
              <SiteMegaMenuActions
                actions={resourceFilteredConfig.actions}
                canManageMenu={canManageMenu}
                tools={tools}
                onOpen={(toolKey) => handleAction(toolKey)}
                onToolAdd={handleToolAdd}
                onToolEdit={handleToolEdit}
                onToolDelete={handleToolDelete}
                onToolsReorder={persistTools}
                onNavigate={openNavigationTarget}
                theme={menuTheme as Theme}
              />
              {showUser && spfxContext && (
                <SiteMegaMenuUserAccount context={spfxContext} />
              )}
            </>
          }
          selectedKey={selectedKey}
          onItemSelect={handleItemSelect}
          onLinkSelect={handleLinkSelect}
          renderTrigger={renderNavigableTrigger}
          renderLink={renderNavigableLink}
          panelWidth={normalizedConfig.options?.panelWidth}
          mobileBreakpoint={normalizedConfig.options?.mobileBreakpoint}
          overflowMenuLabel={normalizedConfig.options?.overflowMenuLabel}
          mobileMenuLabel={normalizedConfig.options?.mobileMenuLabel}
          closeMobileMenuLabel={normalizedConfig.options?.closeMobileMenuLabel}
        />
        {breadcrumbItems.length > 0 && (
          <StackV2
            className={styles.breadcrumbBar}
            role="navigation"
            aria-label={strings.WorkspaceMenuBreadcrumbNavigationLabel}
            paddingTop={tokens.spacingVerticalXS}
            paddingBottom={tokens.spacingVerticalXS}
          >
            <Breadcrumb
              items={breadcrumbItems}
              currentIndex={breadcrumbItems.length - 1}
              maxWidth="100%"
              size="small"
              styles={COMPACT_BREADCRUMB_STYLES}
              itemStyles={COMPACT_BREADCRUMB_ITEM_STYLES}
              theme={menuTheme}
            />
          </StackV2>
        )}
      </StackV2>
      {canManageMenu && isSettingsOpen && (
        <React.Suspense fallback={null}>
          <SiteMegaMenuSettingsPanel
            isOpen
            config={navigationConfig}
            audienceMembership={audienceMembership}
            defaultBrandTitle={title}
            spfxContext={spfxContext}
            locale={locale}
            theme={theme}
            onDismiss={() => setIsSettingsOpen(false)}
            onSave={handleConfigSave}
          />
        </React.Suspense>
      )}
    </FluentUIProvider>
  );
};

SiteMegaMenuPresentation.displayName = 'SiteMegaMenuPresentation';