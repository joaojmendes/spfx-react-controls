// Code snippets are intentionally kept in sync with
// src/showcase/samples/siteMegaMenu/SiteMegaMenuShowcase.tsx.

export const siteMegaMenuBasicCode = `import { useState } from 'react';
import { SiteMegaMenu } from '@spteck/spfx-react-controls';
import type { IWorkspaceMenuConfig } from '@spteck/spfx-react-controls';

const menuConfig: IWorkspaceMenuConfig = {
  brand: { title: 'Contoso Portal', icon: 'fluent:home-24-regular' },
  items: [
    {
      key: 'projects',
      text: 'Projects',
      icon: 'fluent:briefcase-24-regular',
      sections: [
        {
          key: 'active',
          title: 'Active',
          items: [
            { key: 'alpha', text: 'Project Alpha', href: '/sites/projects/alpha' },
          ],
        },
      ],
    },
  ],
};

export const SiteHeaderExample = () => {
  // In a real SPFx host, the config comes from the tenant library file and
  // audienceMembership/canManageMenu come from the resolved user context.
  const [config, setConfig] = useState<IWorkspaceMenuConfig>(menuConfig);

  return (
    <SiteMegaMenu
      currentHref="https://contoso.sharepoint.com/sites/portal/projects"
      title="Projects"
      config={config}
      audienceMembership={{ status: 'not-required', groupIds: [] }}
      canManageMenu={true}
      onConfigChange={setConfig}
    />
  );
};`;

export const siteMegaMenuDefaultsCode = `import { SiteMegaMenu } from '@spteck/spfx-react-controls';

// Without a config the control falls back to the built-in default options
// and actions, showing the empty-state placeholder for editors.
export const EmptyMenuExample = () => (
  <SiteMegaMenu
    currentHref="https://contoso.sharepoint.com/sites/portal"
    title="Home"
    audienceMembership={{ status: 'not-required', groupIds: [] }}
    canManageMenu={false}
  />
);`;

export const siteMegaMenuLocalizedCode = `import { LocalizationProvider, SiteMegaMenu } from '@spteck/spfx-react-controls';

// The control consumes the shared global localization namespace
// (siteMegaMenu + common); 46 locales are supported.
export const LocalizedMenuExample = () => (
  <LocalizationProvider locale="pt">
    <SiteMegaMenu
      currentHref="https://contoso.sharepoint.com/sites/portal"
      title="Início"
      audienceMembership={{ status: 'not-required', groupIds: [] }}
      canManageMenu={false}
    />
  </LocalizationProvider>
);`;