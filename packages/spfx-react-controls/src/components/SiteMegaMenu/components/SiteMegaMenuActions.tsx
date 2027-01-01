// Copy-first port of the source SharePointMegaMenuActions.tsx
// (sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/SharePointMegaMenuActions.tsx).
// Adaptations: component renamed SharePointMegaMenuActions ->
// SiteMegaMenuActions; imports retargeted to this library's own
// CustomTooltip/StackV2/FluentUIProvider components.
// SM3: the source lazily rendered the Tools / M365 Service Health / Viva
// Dashboard popovers behind the 'tools', 'm365ServiceHealth' and
// 'vivaDashboard' action keys with first-click activation and Suspense;
// that behavior is restored here. The source's useApplicationContext was
// removed together with the Application Customizer applicationContext: the
// Service Health popover receives the theme directly and the Viva popover
// never read the context, so no behavior changes beyond the approved
// applicationContext removal.
import * as React from 'react';
import { Button, webLightTheme } from '@fluentui/react-components';
import type { Theme } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { CustomTooltip } from '../../CustomTooltip';
import { FluentUIProvider } from '../../FluentUIProvider';
import { StackV2 } from '../../Stack';
import { SPFxThemeContext } from '../../../spfx/SPFxThemeContext';
import type { ISPFxThemeContextValue } from '../../../spfx/SPFxThemeContext';
import type { IWorkspaceMenuActionConfig } from '../models/IWorkspaceMenuActionConfig';
import type { ISiteMegaMenuActionsProps } from '../models/ISiteMegaMenuActionsProps';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';

const SiteMegaMenuToolsPopover = React.lazy(async () => {
  const module = await import(
    /* webpackChunkName: 'site-mega-menu-tools' */
    './SiteMegaMenuToolsPopover'
  );
  return { default: module.SiteMegaMenuToolsPopover };
});

const SiteMegaMenuM365ServiceHealthPopover = React.lazy(async () => {
  const module = await import(
    /* webpackChunkName: 'site-mega-menu-service-health' */
    './SiteMegaMenuM365ServiceHealthPopover'
  );
  return { default: module.SiteMegaMenuM365ServiceHealthPopover };
});

const SiteMegaMenuVivaDashboardPopover = React.lazy(async () => {
  const module = await import(
    /* webpackChunkName: 'site-mega-menu-viva-dashboard' */
    './SiteMegaMenuVivaDashboardPopover'
  );
  return { default: module.SiteMegaMenuVivaDashboardPopover };
});

const isActionVisible = (
  action: IWorkspaceMenuActionConfig,
  canManageMenu: boolean,
): boolean => {
  const actionKey = action.actionKey || action.key;

  if (actionKey === 'settings') return canManageMenu;
  if (actionKey === 'tools') return true;
  return action.isAvailable !== false;
};

const getActionAppearance = (action: IWorkspaceMenuActionConfig): 'primary' | 'secondary' | 'subtle' | 'transparent' =>
  action.buttonAppearance ?? ((action.actionKey || action.key) === 'settings' ? 'secondary' : 'subtle');

const getActionShape = (action: IWorkspaceMenuActionConfig): 'rounded' | 'circular' | 'square' =>
  action.shape ?? 'rounded';

export const SiteMegaMenuActions: React.FC<ISiteMegaMenuActionsProps> = ({
  actions = [],
  canManageMenu,
  tools = [],
  onOpen,
  onToolAdd,
  onToolEdit,
  onToolDelete,
  onToolsReorder,
  onNavigate,
  theme,
}) => {
  const { styles } = useWorkspaceMenuStyles();
  const [activatedActionKeys, setActivatedActionKeys] = React.useState<ReadonlySet<string>>(
    () => new Set<string>(),
  );

  const visibleActions = React.useMemo(
    () => actions.filter((action) => isActionVisible(action, canManageMenu)),
    [actions, canManageMenu],
  );

  const handleClick = React.useCallback(
    (action: IWorkspaceMenuActionConfig, event: React.MouseEvent<HTMLButtonElement>): void => {
      const actionKey = action.actionKey || action.key;
      if (actionKey === 'settings') {
        onOpen(actionKey);
        return;
      }
      onNavigate(action.href, event);
    },
    [onNavigate, onOpen],
  );

  const activateDeferredAction = React.useCallback((actionKey: string): void => {
    setActivatedActionKeys((current) => {
      if (current.has(actionKey)) return current;
      const next = new Set(current);
      next.add(actionKey);
      return next;
    });
  }, []);

  // SM2B hardening (React hook-order rule): every hook must execute
  // unconditionally. The zero-visible-actions early return used to sit
  // above the tooltipThemeContext hook below, so an instance that
  // transitioned between "no visible actions" and "visible actions" (for
  // example when canManageMenu flips) called a different hook count on
  // consecutive renders and React could not reconcile the component. The
  // early return now happens after all hooks; rendering still produces
  // nothing when there are no visible actions.
  // The source passed the theme directly to CustomTooltip via a `theme` prop.
  // The library CustomTooltip resolves the theme from SPFxThemeContext instead
  // (and throws outside a provider), so the smallest faithful adaptation is a
  // minimal theme-context provider here — no new visual behavior. The fallback
  // matches FluentUIProvider's own webLightTheme default; CustomTooltip only
  // reads the theme from this context.
  const tooltipThemeContext = React.useMemo<ISPFxThemeContextValue>(
    () => ({
      theme: theme ?? webLightTheme,
      isDarkTheme: false,
      isTeamsContext: false,
    }),
    [theme],
  );

  if (visibleActions.length === 0) return null;

  const renderActionButton = (
    action: IWorkspaceMenuActionConfig,
    onClick?: React.MouseEventHandler<HTMLButtonElement>,
  ): React.ReactElement => (
    <Button
      key={action.key}
      appearance={getActionAppearance(action)}
      className={styles.menuActionButton}
      shape={getActionShape(action)}
      icon={action.icon ? <Icon icon={action.icon} width={20} height={20} /> : undefined}
      aria-label={action.text}
      onClick={onClick}
    >
      {action.showIconOnly ? null : action.text}
    </Button>
  );

  return (
    <SPFxThemeContext.Provider value={tooltipThemeContext}>
      <FluentUIProvider theme={theme as Theme} applicationName={'Menu-actions-'} styles={{ background: 'transparent', padding: 0 }}>
        <StackV2 direction="horizontal" alignItems="center" gap="s" wrap className={styles.actionBar}>
          {visibleActions.map((action) => {
            const actionKey = action.actionKey || action.key;
            if (actionKey === 'tools') {
              if (!activatedActionKeys.has(action.key)) {
                return renderActionButton(action, () => activateDeferredAction(action.key));
              }

              return (
                <React.Suspense key={action.key} fallback={renderActionButton(action)}>
                  <SiteMegaMenuToolsPopover
                    trigger={renderActionButton(action)}
                    tooltipContent={action.description || action.text}
                    tools={tools}
                    canManageTools={canManageMenu}
                    onItemAdd={onToolAdd}
                    onItemEdit={onToolEdit}
                    onItemDelete={onToolDelete}
                    onItemsReorder={onToolsReorder}
                    initiallyOpen
                  />
                </React.Suspense>
              );
            }

            if (actionKey === 'm365ServiceHealth') {
              if (!activatedActionKeys.has(action.key)) {
                return renderActionButton(action, () => activateDeferredAction(action.key));
              }

              return (
                <React.Suspense key={action.key} fallback={renderActionButton(action)}>
                  <SiteMegaMenuM365ServiceHealthPopover
                    trigger={renderActionButton(action)}
                    tooltipContent={action.description || action.text}
                    theme={theme as Theme}
                    initiallyOpen
                  />
                </React.Suspense>
              );
            }
            if (actionKey === 'vivaDashboard') {
              if (!activatedActionKeys.has(action.key)) {
                return renderActionButton(action, () => activateDeferredAction(action.key));
              }

              return (
                <React.Suspense key={action.key} fallback={renderActionButton(action)}>
                  <SiteMegaMenuVivaDashboardPopover
                    trigger={renderActionButton(action)}
                    tooltipContent={action.description || action.text}
                    initiallyOpen
                  />
                </React.Suspense>
              );
            }

            return (
              <CustomTooltip key={action.key} content={action.description || action.text} relationship="label">
                {renderActionButton(action, (event) => handleClick(action, event))}
              </CustomTooltip>
            );
          })}
        </StackV2>
      </FluentUIProvider>
    </SPFxThemeContext.Provider>
  );
};

SiteMegaMenuActions.displayName = 'SiteMegaMenuActions';