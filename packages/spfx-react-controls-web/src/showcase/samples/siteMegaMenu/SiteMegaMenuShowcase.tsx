import React from 'react';
import { tokens } from '@fluentui/react-components';
import {
  LocalizationProvider,
  SiteMegaMenu,
  Stack,
  TypographyControl,
} from '@spteck/spfx-react-controls';
import type {
  IWorkspaceMenuConfig,
} from '@spteck/spfx-react-controls';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { siteMegaMenuProps } from '../../data/componentProps';
import {
  siteMegaMenuBasicCode,
  siteMegaMenuDefaultsCode,
  siteMegaMenuLocalizedCode,
} from '../../data/siteMegaMenuShowcaseCodeSamples';

// Representative mock of the tenant "SharePoint Mega Menu" library file
// (IWorkspaceMenuConfig). In a real SPFx host, SiteMegaMenuRoot loads this
// configuration, resolves audience membership, and checks management rights.
const menuConfig: IWorkspaceMenuConfig = {
  brand: {
    title: 'Contoso Portal',
    icon: 'fluent:home-24-regular',
  },
  options: {
    panelWidth: 820,
  },
  tools: [
    {
      id: 'tool-tasks',
      title: 'Tasks',
      description: 'Track assigned work and deadlines.',
      linkUrl: '/sites/portal/tasks',
      iconifyIcon: 'fluent:rectangles-stack-24-regular',
    },
    {
      id: 'tool-calendar',
      title: 'Calendar',
      description: 'Team calendar and events.',
      linkUrl: '/sites/portal/calendar',
      iconifyIcon: 'fluent:calendar-ltr-24-regular',
    },
    {
      id: 'tool-docs',
      title: 'Documents',
      description: 'Shared document library.',
      linkUrl: '/sites/portal/documents',
      iconifyIcon: 'fluent:document-text-ltr-24-regular',
    },
  ],
  items: [
    {
      key: 'projects',
      text: 'Projects',
      icon: 'fluent:briefcase-24-regular',
      badgeText: '4',
      sections: [
        {
          key: 'active',
          title: 'Active projects',
          description: 'Currently running initiatives.',
          items: [
            {
              key: 'alpha',
              text: 'Project Alpha',
              description: 'Website redesign delivery.',
              href: '/sites/projects/alpha',
              icon: 'fluent:rocket-24-regular',
            },
            {
              key: 'beta',
              text: 'Project Beta',
              description: 'Data platform migration.',
              href: '/sites/projects/beta',
              icon: 'fluent:data-usage-24-regular',
            },
          ],
        },
        {
          key: 'planned',
          title: 'Planned',
          items: [
            {
              key: 'gamma',
              text: 'Project Gamma',
              description: 'Internal tooling consolidation.',
              href: '/sites/projects/gamma',
              icon: 'fluent:hammer-24-regular',
            },
          ],
        },
      ],
      panelFooterText: 'Use the Projects site for the full backlog.',
      panelFooterButtons: [
        {
          key: 'projects-home',
          text: 'Open Projects',
          href: '/sites/projects',
        },
      ],
    },
    {
      key: 'reports',
      text: 'Reports',
      icon: 'fluent:chart-24-regular',
      featuredTitle: 'Weekly insights',
      featuredDescription: 'Operational dashboards refreshed every Monday.',
      items: [
        {
          key: 'kpi',
          text: 'KPI Dashboard',
          description: 'Scorecards and trends.',
          href: '/sites/portal/reports/kpi',
          icon: 'fluent:pie-single-24-regular',
        },
        {
          key: 'health',
          text: 'Service Health',
          description: 'Platform health overview.',
          href: '/sites/portal/reports/health',
          icon: 'fluent:heart-pulse-check-24-regular',
        },
      ],
    },
    {
      key: 'documents',
      text: 'Documents',
      href: '/sites/portal/documents',
      icon: 'fluent:document-text-ltr-24-regular',
      overflowPriority: 3,
    },
  ],
};

const MOCK_CURRENT_HREF = 'https://contoso.sharepoint.com/sites/portal/projects';

export const SiteMegaMenuShowcase: React.FC = () => {
  const [config, setConfig] = React.useState<IWorkspaceMenuConfig>(menuConfig);
  const [savedConfigCount, setSavedConfigCount] = React.useState(0);

  const handleConfigChange = React.useCallback((nextConfig: IWorkspaceMenuConfig) => {
    setConfig(nextConfig);
    setSavedConfigCount((count) => count + 1);
  }, []);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="SiteMegaMenu"
        description="Site header navigation migrated from the SharePoint Mega Menu application customizer: tenant-driven configuration, audience filtering, permission-aware links, tools popover, Viva Dashboard, and M365 Service Health actions."
      />

      <ShowcaseSection
        title="Configured Site Menu"
        description="The real control with a representative mock configuration. With canManageMenu enabled and onConfigChange wired, the settings action opens the built-in editor and every save flows through the onConfigChange callback (counted below). Audience membership is mocked as not-required; resource permission probes require a live SPFx context."
        properties={siteMegaMenuProps}
        code={siteMegaMenuBasicCode}
      >
        <Stack gap="s">
          <SiteMegaMenu
            currentHref={MOCK_CURRENT_HREF}
            title="Projects"
            config={config}
            audienceMembership={{ status: 'not-required', groupIds: [] }}
            canManageMenu={true}
            onConfigChange={handleConfigChange}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Config saves received: {savedConfigCount}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Default Configuration"
        description="Without a config the control falls back to the built-in default options and actions, showing the empty-state placeholder. With canManageMenu disabled, no management actions are offered."
        code={siteMegaMenuDefaultsCode}
      >
        <SiteMegaMenu
          currentHref="https://contoso.sharepoint.com/sites/portal"
          title="Home"
          audienceMembership={{ status: 'not-required', groupIds: [] }}
          canManageMenu={false}
        />
      </ShowcaseSection>

      <ShowcaseSection
        title="Localized Labels"
        description="The control consumes the shared global localization namespace (siteMegaMenu + common). All 46 supported locales are available through the LocalizationProvider."
        code={siteMegaMenuLocalizedCode}
      >
        <LocalizationProvider locale="pt">
          <SiteMegaMenu
            currentHref="https://contoso.sharepoint.com/sites/portal"
            title="Início"
            audienceMembership={{ status: 'not-required', groupIds: [] }}
            canManageMenu={false}
          />
        </LocalizationProvider>
      </ShowcaseSection>
    </Stack>
  );
};