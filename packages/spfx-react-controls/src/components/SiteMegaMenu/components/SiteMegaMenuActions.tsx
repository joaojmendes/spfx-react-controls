// Copy-first port of the source SharePointMegaMenuActions.tsx
// (sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/SharePointMegaMenuActions.tsx).
// Adaptations: component renamed SharePointMegaMenuActions ->
// SiteMegaMenuActions; imports retargeted to this library's own
// CustomTooltip/StackV2/FluentUIProvider components.
// DEFERRED TO SM3 (approved scope split): the source lazily rendered
// WorkspaceMenuToolsPopover / WorkspaceMenuM365ServiceHealthPopover /
// WorkspaceMenuVivaDashboardPopover behind the 'tools', 'm365ServiceHealth'
// and 'vivaDashboard' action keys (with first-click activation and the
// useApplicationContext provider). Those popovers, their lazy imports and the
// activation state are not part of this port; the actions render uniformly
// until SM3 wires the popovers. The props contract keeps the full tools
// plumbing for parity, and the root already persists tools through the
// configuration service.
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
  onOpen,
  onNavigate,
  theme,
}) => {
  const { styles } = useWorkspaceMenuStyles();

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
        <StackV2 direction="horizontal" alignItems="center" gap="s" className={styles.actionBar}>
          {visibleActions.map((action) => (
            <CustomTooltip key={action.key} content={action.description || action.text} relationship="label">
              {renderActionButton(action, (event) => handleClick(action, event))}
            </CustomTooltip>
          ))}
        </StackV2>
      </FluentUIProvider>
    </SPFxThemeContext.Provider>
  );
};

SiteMegaMenuActions.displayName = 'SiteMegaMenuActions';