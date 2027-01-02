// Copy-first port of the source SharePointMegaMenuRoot.tsx
// (sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/SharePointMegaMenuRoot.tsx).
// Adaptations (no semantic change to the menu itself): component renamed
// SharePointMegaMenuRoot -> SiteMegaMenuRoot; `context` typed as
// BaseComponentContext (same as SM2A); the licensing stack (LicenseProvider,
// useWorkspaceMenuLicense, tenantId gating and the `licenseReady`
// performance mark) and the UniversalProvider host wrapper are removed per
// the approved SM1/SM2 host-boundary decision; the nested
// LocalizationProvider is removed because the host already provides library
// localization through SPFxControlsProvider (avoids redundant nested
// providers); the `_layouts/` padding, skeleton loading state, configReady
// performance mark and FluentUIProvider wrapper are preserved.
/* eslint-disable no-void */
import * as React from 'react';

import { FluentUIProvider } from '../../FluentUIProvider';
import { SiteMegaMenuPresentation } from './SiteMegaMenuPresentation';
import { SiteMegaMenuSkeleton } from './SiteMegaMenuSkeleton';
import { useSiteMegaMenuConfigService } from '../hooks/useSiteMegaMenuConfigService';
import {
  markWorkspaceMenuPerformance,
  WORKSPACE_MENU_PERFORMANCE_MARKS,
} from '../utils/workspaceMenuPerformance';
import type { ISiteMegaMenuRootProps } from '../models/ISiteMegaMenuRootProps';

const SITE_MEGA_MENU_APPLICATION_NAME = 'Tenant Wide Mega Menu';

export const SiteMegaMenuRoot: React.FC<ISiteMegaMenuRootProps> = ({
  context,
  currentHref,
  title,
  theme,
  locale,
  configurationEditorsGroupIds,
  scope,
  configurationId,
  showUser,
}) => {
  const {
    config,
    audienceMembership,
    canManageMenu,
    isLoading,
    persistConfig,
  } = useSiteMegaMenuConfigService({
    context,
    configurationEditorsGroupIds,
    scope,
    configurationId,
  });
  const cultureInfo = context.pageContext?.cultureInfo;
  const uiLocale =
    cultureInfo?.currentUICultureName ??
    cultureInfo?.currentCultureName ??
    'en-US';

  const hasCurrentBrowserUrlIsLayouts = document.location.pathname
    .toLowerCase()
    .includes('/_layouts/');

  React.useEffect(() => {
    if (!isLoading)
      markWorkspaceMenuPerformance(WORKSPACE_MENU_PERFORMANCE_MARKS.configReady);
  }, [isLoading]);

  const menuContent = isLoading ? (
    <SiteMegaMenuSkeleton />
  ) : (
    <SiteMegaMenuPresentation
      currentHref={currentHref}
      title={title}
      config={config}
      audienceMembership={audienceMembership}
      canManageMenu={canManageMenu}
      spfxContext={context}
      locale={locale ?? uiLocale}
      theme={theme}
      showUser={showUser}
      onConfigChange={persistConfig}
    />
  );

  return (
    <FluentUIProvider
      theme={theme}
      styles={{
        background: 'transparent',
        paddingTop: hasCurrentBrowserUrlIsLayouts ? 3 : 0,
        paddingLeft: hasCurrentBrowserUrlIsLayouts ? 3 : 0,
        paddingRight: hasCurrentBrowserUrlIsLayouts ? 3 : 0,
      }}
      applicationName={SITE_MEGA_MENU_APPLICATION_NAME}
    >
      {menuContent}
    </FluentUIProvider>
  );
};

SiteMegaMenuRoot.displayName = 'SiteMegaMenuRoot';