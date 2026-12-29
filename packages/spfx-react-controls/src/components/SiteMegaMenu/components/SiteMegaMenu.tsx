// SM4-R standalone SPFx control (approved migration plan §3 contract).
// Mirrors the source application-customizer defaults
// (sharepoint-mega-menu@95de470e
// src/extensions/sharePointMegaMenu/SharePointMegaMenuApplicationCustomizer.tsx):
// every host value is resolved from the prop first, then the ambient
// SPFxControlsProvider, then the same safe defaults the customizer used.
// Without any resolvable SPFx context the control renders an informational
// message instead of loading tenant data.
import * as React from 'react';

import { MessageBar, MessageBarBody } from '@fluentui/react-components';

import { FluentUIProvider } from '../../FluentUIProvider';
// Direct module imports (not the spfx barrel) keep this component's module
// graph free of the ThemeProvider class, which the unit-test harness cannot
// evaluate; behavior is identical.
import { resolveSharePointTheme } from '../../../spfx/resolveSharePointTheme';
import { useSPFxContext } from '../../../spfx/useSPFxContext';
import { useSPFxTheme } from '../../../spfx/useSPFxTheme';
import { resolveDefaultWorkspaceMenuTitle } from '../utils/workspaceMenuBrandResolver';
import { SiteMegaMenuRoot } from './SiteMegaMenuRoot';
import type { ISiteMegaMenuProps } from '../models/ISiteMegaMenuProps';

const GROUP_ID_SEPARATOR_EXPRESSION = /[,;]/;

const normalizeConfigurationEditorsGroupIds = (
  configurationEditorsGroupIds: ISiteMegaMenuProps['configurationEditorsGroupIds'],
): string[] | undefined => {
  if (configurationEditorsGroupIds === undefined) {
    return undefined;
  }

  const values = Array.isArray(configurationEditorsGroupIds)
    ? configurationEditorsGroupIds
    : configurationEditorsGroupIds.split(GROUP_ID_SEPARATOR_EXPRESSION);

  const normalized = Array.from(
    new Set(values.map((value) => value?.trim() ?? '').filter(Boolean)),
  );

  return normalized.length > 0 ? normalized : undefined;
};

export const SiteMegaMenu: React.FC<ISiteMegaMenuProps> = ({
  context: contextProp,
  currentHref,
  title,
  theme: themeProp,
  locale,
  configurationEditorsGroupIds,
}) => {
  // All hooks run unconditionally so the render order stays stable whether
  // or not an SPFx context is available.
  const providerContext = useSPFxContext();
  const providerTheme = useSPFxTheme();

  const context = contextProp ?? providerContext;
  const theme = themeProp ?? providerTheme?.theme ?? resolveSharePointTheme();

  if (!context) {
    return (
      <FluentUIProvider theme={theme} applicationName="Tenant Wide Mega Menu">
        <MessageBar intent="info">
          <MessageBarBody>
            SiteMegaMenu is only available on the spfx-showcase-spa.
          </MessageBarBody>
        </MessageBar>
      </FluentUIProvider>
    );
  }

  return (
    <SiteMegaMenuRoot
      context={context}
      currentHref={currentHref ?? window.location.href}
      title={title ?? resolveDefaultWorkspaceMenuTitle(undefined, context.pageContext.web.title)}
      theme={theme}
      locale={locale}
      configurationEditorsGroupIds={normalizeConfigurationEditorsGroupIds(
        configurationEditorsGroupIds,
      )}
    />
  );
};

SiteMegaMenu.displayName = 'SiteMegaMenu';