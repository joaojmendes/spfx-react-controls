import React, { useRef, useState } from 'react';
import { Button, tokens } from '@fluentui/react-components';
import {
  Globe24Regular,
  AppFolder24Regular,
  CalendarLtr24Regular,
  People24Regular,
  Briefcase24Regular,
  BookOpen24Regular,
  Video24Regular,
  ChartMultiple24Regular,
  ShieldCheckmark24Regular,
} from '@fluentui/react-icons';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import {
  Stack,
  Apps,
  AppsLayout,
} from '@spteck/spfx-react-controls';
import type { IAppItem, IAppsHandle } from '@spteck/spfx-react-controls';
import { appsProps } from '../../data/componentProps';

// ---------------------------------------------------------------------------
// Sample data
// ---------------------------------------------------------------------------

const SYSTEM_APPS: IAppItem[] = [
  {
    id: 'sys-outlook',
    title: 'Outlook',
    description: 'Email and calendar',
    linkUrl: 'https://outlook.office.com',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/outlook_48x1.png',
  },
  {
    id: 'sys-teams',
    title: 'Teams',
    description: 'Chat and meetings',
    linkUrl: 'https://teams.microsoft.com',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/teams_48x1.png',
  },
];

const INITIAL_USER_APPS: IAppItem[] = [
  {
    id: 'app-sharepoint',
    title: 'SharePoint',
    description: 'Intranet & document management',
    linkUrl: 'https://sharepoint.com',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/sharepoint_48x1.png',
  },
  {
    id: 'app-copilot',
    title: 'Microsoft Copilot',
    description: 'AI-powered productivity assistant',
    linkUrl: 'https://copilot.microsoft.com',
    imageUrl: 'https://copilot.microsoft.com/favicon.ico',
  },
  {
    id: 'app-claude-code',
    title: 'Claude Code',
    description: 'AI coding assistant',
    linkUrl: 'https://claude.ai',
    imageUrl: 'https://www.anthropic.com/favicon.ico',
  },
  {
    id: 'app-azure',
    title: 'Azure',
    description: 'Cloud services portal',
    linkUrl: 'https://portal.azure.com',
    icon: <Globe24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteRoyalBlueBorderActive,
  },
  {
    id: 'app-entra-id',
    title: 'Entra ID',
    description: 'Identity and access management',
    linkUrl: 'https://entra.microsoft.com',
    icon: <ShieldCheckmark24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPalettePurpleBorderActive,
  },
  {
    id: 'app-onedrive',
    title: 'OneDrive',
    description: 'Cloud file storage',
    linkUrl: 'https://onedrive.live.com',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/onedrive_48x1.png',
  },
  {
    id: 'app-docs',
    title: 'Word',
    description: 'Create & edit documents',
    linkUrl: 'https://office.com',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/word_48x1.png',
  },
  {
    id: 'app-excel',
    title: 'Excel',
    description: 'Spreadsheets & data',
    linkUrl: 'https://office.com/excel',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/excel_48x1.png',
  },
  {
    id: 'app-powerpoint',
    title: 'PowerPoint',
    description: 'Presentations',
    linkUrl: 'https://office.com/powerpoint',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/powerpoint_48x1.png',
  },
  {
    id: 'app-calendar',
    title: 'Calendar',
    description: 'Schedule & events',
    linkUrl: 'https://outlook.office.com/calendar',
    icon: <CalendarLtr24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteRoyalBlueBorderActive,
  },
  {
    id: 'app-people',
    title: 'People',
    description: 'Company directory',
    linkUrl: 'https://example.com/people',
    icon: <People24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPalettePurpleBorderActive,
  },
  {
    id: 'app-site',
    title: 'Company Site',
    description: 'Corporate intranet homepage',
    linkUrl: 'https://example.com',
    icon: <Globe24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteTealBorderActive,
  },
  {
    id: 'app-portal',
    title: 'HR Portal',
    description: 'Employee self-service',
    linkUrl: 'https://example.com/hr',
    icon: <AppFolder24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteCranberryBorderActive,
  },
  {
    id: 'app-learning',
    title: 'Learning',
    description: 'Courses & certifications',
    linkUrl: 'https://example.com/learning',
    icon: <BookOpen24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteForestBorderActive,
  },
  {
    id: 'app-video',
    title: 'Stream',
    description: 'Corporate video library',
    linkUrl: 'https://stream.microsoft.com',
    icon: <Video24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteDarkOrangeBorderActive,
  },
  {
    id: 'app-analytics',
    title: 'Analytics',
    description: 'Power BI reports',
    linkUrl: 'https://app.powerbi.com',
    icon: <ChartMultiple24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteGoldBorderActive,
  },
  {
    id: 'app-security',
    title: 'Security',
    description: 'Compliance & policies',
    linkUrl: 'https://example.com/security',
    icon: <ShieldCheckmark24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteNavyBorderActive,
  },
  {
    id: 'app-projects',
    title: 'Projects',
    description: 'Tasks & project tracking',
    linkUrl: 'https://example.com/projects',
    icon: <Briefcase24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteBerryBorderActive,
  },
];

// ---------------------------------------------------------------------------
// Code samples
// ---------------------------------------------------------------------------

const tilesCode = `import React, { useState } from 'react';
import { tokens } from '@fluentui/react-components';
import {
  CalendarLtr24Regular,
  People24Regular,
  Globe24Regular,
  AppFolder24Regular,
  BookOpen24Regular,
  Video24Regular,
  ChartMultiple24Regular,
  ShieldCheckmark24Regular,
  Briefcase24Regular,
} from '@fluentui/react-icons';
import { Apps, AppsLayout } from '@spteck/spfx-react-controls';
import type { IAppItem } from '@spteck/spfx-react-controls';

const SYSTEM_APPS: IAppItem[] = [
  {
    id: 'sys-outlook',
    title: 'Outlook',
    description: 'Email and calendar',
    linkUrl: 'https://outlook.office.com',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/outlook_48x1.png',
  },
  {
    id: 'sys-teams',
    title: 'Teams',
    description: 'Chat and meetings',
    linkUrl: 'https://teams.microsoft.com',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/teams_48x1.png',
  },
];

const INITIAL_USER_APPS: IAppItem[] = [
  {
    id: 'app-sharepoint',
    title: 'SharePoint',
    description: 'Intranet & document management',
    linkUrl: 'https://sharepoint.com',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/sharepoint_48x1.png',
  },
  {
    id: 'app-copilot',
    title: 'Microsoft Copilot',
    description: 'AI-powered productivity assistant',
    linkUrl: 'https://copilot.microsoft.com',
    imageUrl: 'https://copilot.microsoft.com/favicon.ico',
  },
  {
    id: 'app-claude-code',
    title: 'Claude Code',
    description: 'AI coding assistant',
    linkUrl: 'https://claude.ai',
    imageUrl: 'https://www.anthropic.com/favicon.ico',
  },
  {
    id: 'app-azure',
    title: 'Azure',
    description: 'Cloud services portal',
    linkUrl: 'https://portal.azure.com',
    icon: <Globe24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteRoyalBlueBorderActive,
  },
  {
    id: 'app-entra-id',
    title: 'Entra ID',
    description: 'Identity and access management',
    linkUrl: 'https://entra.microsoft.com',
    icon: <ShieldCheckmark24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPalettePurpleBorderActive,
  },
  {
    id: 'app-onedrive',
    title: 'OneDrive',
    description: 'Cloud file storage',
    linkUrl: 'https://onedrive.live.com',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/onedrive_48x1.png',
  },
  {
    id: 'app-docs',
    title: 'Word',
    description: 'Create & edit documents',
    linkUrl: 'https://office.com',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/word_48x1.png',
  },
  {
    id: 'app-excel',
    title: 'Excel',
    description: 'Spreadsheets & data',
    linkUrl: 'https://office.com/excel',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/excel_48x1.png',
  },
  {
    id: 'app-powerpoint',
    title: 'PowerPoint',
    description: 'Presentations',
    linkUrl: 'https://office.com/powerpoint',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/powerpoint_48x1.png',
  },
  {
    id: 'app-calendar',
    title: 'Calendar',
    description: 'Schedule & events',
    linkUrl: 'https://outlook.office.com/calendar',
    icon: <CalendarLtr24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteRoyalBlueBorderActive,
  },
  {
    id: 'app-people',
    title: 'People',
    description: 'Company directory',
    linkUrl: 'https://example.com/people',
    icon: <People24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPalettePurpleBorderActive,
  },
  {
    id: 'app-site',
    title: 'Company Site',
    description: 'Corporate intranet homepage',
    linkUrl: 'https://example.com',
    icon: <Globe24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteTealBorderActive,
  },
  {
    id: 'app-portal',
    title: 'HR Portal',
    description: 'Employee self-service',
    linkUrl: 'https://example.com/hr',
    icon: <AppFolder24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteCranberryBorderActive,
  },
  {
    id: 'app-learning',
    title: 'Learning',
    description: 'Courses & certifications',
    linkUrl: 'https://example.com/learning',
    icon: <BookOpen24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteForestBorderActive,
  },
  {
    id: 'app-video',
    title: 'Stream',
    description: 'Corporate video library',
    linkUrl: 'https://stream.microsoft.com',
    icon: <Video24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteDarkOrangeBorderActive,
  },
  {
    id: 'app-analytics',
    title: 'Analytics',
    description: 'Power BI reports',
    linkUrl: 'https://app.powerbi.com',
    icon: <ChartMultiple24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteGoldBorderActive,
  },
  {
    id: 'app-security',
    title: 'Security',
    description: 'Compliance & policies',
    linkUrl: 'https://example.com/security',
    icon: <ShieldCheckmark24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteNavyBorderActive,
  },
  {
    id: 'app-projects',
    title: 'Projects',
    description: 'Tasks & project tracking',
    linkUrl: 'https://example.com/projects',
    icon: <Briefcase24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteBerryBorderActive,
  },
];

export const MyApps: React.FC = () => {
  const [apps, setApps] = useState<IAppItem[]>(INITIAL_USER_APPS);

  return (
    <Apps
      layout={AppsLayout.Tiles}
      items={apps}
      fixedItems={SYSTEM_APPS}
      onItemAdd={(item) => setApps((prev) => [...prev, item])}
      onItemEdit={(item) => setApps((prev) => prev.map((a) => a.id === item.id ? item : a))}
      onItemDelete={(id) => setApps((prev) => prev.filter((a) => a.id !== id))}
      onItemsReorder={setApps}
    />
  );
};`;

const listCode = `import React, { useState } from 'react';
import { tokens } from '@fluentui/react-components';
import {
  CalendarLtr24Regular,
  People24Regular,
  Globe24Regular,
  AppFolder24Regular,
  BookOpen24Regular,
  Video24Regular,
  ChartMultiple24Regular,
  ShieldCheckmark24Regular,
  Briefcase24Regular,
} from '@fluentui/react-icons';
import { Apps, AppsLayout } from '@spteck/spfx-react-controls';
import type { IAppItem } from '@spteck/spfx-react-controls';

const SYSTEM_APPS: IAppItem[] = [
  {
    id: 'sys-outlook',
    title: 'Outlook',
    description: 'Email and calendar',
    linkUrl: 'https://outlook.office.com',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/outlook_48x1.png',
  },
  {
    id: 'sys-teams',
    title: 'Teams',
    description: 'Chat and meetings',
    linkUrl: 'https://teams.microsoft.com',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/teams_48x1.png',
  },
];

const INITIAL_USER_APPS: IAppItem[] = [
  {
    id: 'app-sharepoint',
    title: 'SharePoint',
    description: 'Intranet & document management',
    linkUrl: 'https://sharepoint.com',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/sharepoint_48x1.png',
  },
  {
    id: 'app-copilot',
    title: 'Microsoft Copilot',
    description: 'AI-powered productivity assistant',
    linkUrl: 'https://copilot.microsoft.com',
    imageUrl: 'https://copilot.microsoft.com/favicon.ico',
  },
  {
    id: 'app-claude-code',
    title: 'Claude Code',
    description: 'AI coding assistant',
    linkUrl: 'https://claude.ai',
    imageUrl: 'https://www.anthropic.com/favicon.ico',
  },
  {
    id: 'app-azure',
    title: 'Azure',
    description: 'Cloud services portal',
    linkUrl: 'https://portal.azure.com',
    icon: <Globe24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteRoyalBlueBorderActive,
  },
  {
    id: 'app-entra-id',
    title: 'Entra ID',
    description: 'Identity and access management',
    linkUrl: 'https://entra.microsoft.com',
    icon: <ShieldCheckmark24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPalettePurpleBorderActive,
  },
  {
    id: 'app-onedrive',
    title: 'OneDrive',
    description: 'Cloud file storage',
    linkUrl: 'https://onedrive.live.com',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/onedrive_48x1.png',
  },
  {
    id: 'app-docs',
    title: 'Word',
    description: 'Create & edit documents',
    linkUrl: 'https://office.com',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/word_48x1.png',
  },
  {
    id: 'app-excel',
    title: 'Excel',
    description: 'Spreadsheets & data',
    linkUrl: 'https://office.com/excel',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/excel_48x1.png',
  },
  {
    id: 'app-powerpoint',
    title: 'PowerPoint',
    description: 'Presentations',
    linkUrl: 'https://office.com/powerpoint',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/powerpoint_48x1.png',
  },
  {
    id: 'app-calendar',
    title: 'Calendar',
    description: 'Schedule & events',
    linkUrl: 'https://outlook.office.com/calendar',
    icon: <CalendarLtr24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteRoyalBlueBorderActive,
  },
  {
    id: 'app-people',
    title: 'People',
    description: 'Company directory',
    linkUrl: 'https://example.com/people',
    icon: <People24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPalettePurpleBorderActive,
  },
  {
    id: 'app-site',
    title: 'Company Site',
    description: 'Corporate intranet homepage',
    linkUrl: 'https://example.com',
    icon: <Globe24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteTealBorderActive,
  },
  {
    id: 'app-portal',
    title: 'HR Portal',
    description: 'Employee self-service',
    linkUrl: 'https://example.com/hr',
    icon: <AppFolder24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteCranberryBorderActive,
  },
  {
    id: 'app-learning',
    title: 'Learning',
    description: 'Courses & certifications',
    linkUrl: 'https://example.com/learning',
    icon: <BookOpen24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteForestBorderActive,
  },
  {
    id: 'app-video',
    title: 'Stream',
    description: 'Corporate video library',
    linkUrl: 'https://stream.microsoft.com',
    icon: <Video24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteDarkOrangeBorderActive,
  },
  {
    id: 'app-analytics',
    title: 'Analytics',
    description: 'Power BI reports',
    linkUrl: 'https://app.powerbi.com',
    icon: <ChartMultiple24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteGoldBorderActive,
  },
  {
    id: 'app-security',
    title: 'Security',
    description: 'Compliance & policies',
    linkUrl: 'https://example.com/security',
    icon: <ShieldCheckmark24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteNavyBorderActive,
  },
  {
    id: 'app-projects',
    title: 'Projects',
    description: 'Tasks & project tracking',
    linkUrl: 'https://example.com/projects',
    icon: <Briefcase24Regular style={{ fontSize: 32, color: '#fff' }} />,
    color: tokens.colorPaletteBerryBorderActive,
  },
];

export const MyApps: React.FC = () => {
  const [apps, setApps] = useState<IAppItem[]>(INITIAL_USER_APPS);

  return (
    <Apps
      layout={AppsLayout.List}
      items={apps}
      fixedItems={SYSTEM_APPS}
      onItemAdd={(item) => setApps((prev) => [...prev, item])}
      onItemEdit={(item) => setApps((prev) => prev.map((a) => a.id === item.id ? item : a))}
      onItemDelete={(id) => setApps((prev) => prev.filter((a) => a.id !== id))}
      onItemsReorder={setApps}
    />
  );
};`;

const noSettingsCode = `import React from 'react';
import { Apps, AppsLayout } from '@spteck/spfx-react-controls';
import type { IAppItem } from '@spteck/spfx-react-controls';

const apps: IAppItem[] = [
  {
    id: 'app-sharepoint',
    title: 'SharePoint',
    description: 'Intranet & document management',
    linkUrl: 'https://sharepoint.com',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/sharepoint_48x1.png',
  },
  {
    id: 'app-docs',
    title: 'Word',
    description: 'Create & edit documents',
    linkUrl: 'https://office.com',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/word_48x1.png',
  },
  {
    id: 'app-excel',
    title: 'Excel',
    description: 'Spreadsheets & data',
    linkUrl: 'https://office.com/excel',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/excel_48x1.png',
  },
];

export const MyApps: React.FC = () => (
  <Apps
    layout={AppsLayout.Tiles}
    items={apps}
    showSettings={false}
  />
);`;

const toolbarRefCode = `import React, { useRef, useState } from 'react';
import { Button } from '@fluentui/react-components';
import { Apps, AppsLayout } from '@spteck/spfx-react-controls';
import type { IAppItem, IAppsHandle } from '@spteck/spfx-react-controls';

export const EmbeddedApps: React.FC = () => {
  const [apps, setApps] = useState<IAppItem[]>(INITIAL_USER_APPS.slice(0, 4));
  const appsRef = useRef<IAppsHandle>(null);

  return (
    <>
      <Button onClick={() => appsRef.current?.openSettings()}>
        Open settings dialog
      </Button>
      <Button onClick={() => appsRef.current?.activateViewSelector()}>
        Reveal view selector
      </Button>

      <Apps
        ref={appsRef}
        layout={AppsLayout.Tiles}
        items={apps}
        fixedItems={SYSTEM_APPS}
        showSettings={false}
        showViewSelector={false}
        onItemAdd={(item) => setApps((prev) => [...prev, item])}
        onItemEdit={(item) => setApps((prev) => prev.map((app) => app.id === item.id ? item : app))}
        onItemDelete={(id) => setApps((prev) => prev.filter((app) => app.id !== id))}
        onItemsReorder={setApps}
      />
    </>
  );
};`;

// ---------------------------------------------------------------------------
// Showcase component
// ---------------------------------------------------------------------------

export const AppsShowcase: React.FC = () => {
  const [tileItems, setTileItems] = useState<IAppItem[]>(INITIAL_USER_APPS);
  const [listItems, setListItems] = useState<IAppItem[]>(INITIAL_USER_APPS);
  const [embeddedItems, setEmbeddedItems] = useState<IAppItem[]>(
    INITIAL_USER_APPS.slice(0, 4),
  );
  const embeddedAppsRef = useRef<IAppsHandle>(null);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Apps"
        description="A configurable app launcher with tile and list layouts, pinned system apps, an optional view selector, and a settings dialog for managing personal shortcuts."
      />

      {/* ── Tile layout ───────────────────────────────────────────────── */}
      <ShowcaseSection
        title="Tile layout (default)"
        description="Displays apps as tiles in a responsive launcher. Fixed apps stay pinned at the top, and personal apps can be managed from the built-in settings dialog."
        code={tilesCode}
        properties={appsProps}
      >
        <Apps
          layout={AppsLayout.Tiles}
          items={tileItems}
          fixedItems={SYSTEM_APPS}
          onItemAdd={(item) => setTileItems((prev) => [...prev, item])}
          onItemEdit={(item) =>
            setTileItems((prev) =>
              prev.map((app) => (app.id === item.id ? item : app)),
            )
          }
          onItemDelete={(id) =>
            setTileItems((prev) => prev.filter((app) => app.id !== id))
          }
          onItemsReorder={setTileItems}
        />
      </ShowcaseSection>

      {/* ── List layout ───────────────────────────────────────────────── */}
      <ShowcaseSection
        title="List layout"
        description="Uses the same data model in a denser list presentation. This variant works well in side panels and embedded dashboards."
        code={listCode}
      >
        <Apps
          layout={AppsLayout.List}
          items={listItems}
          fixedItems={SYSTEM_APPS}
          onItemAdd={(item) => setListItems((prev) => [...prev, item])}
          onItemEdit={(item) =>
            setListItems((prev) =>
              prev.map((app) => (app.id === item.id ? item : app)),
            )
          }
          onItemDelete={(id) =>
            setListItems((prev) => prev.filter((app) => app.id !== id))
          }
          onItemsReorder={setListItems}
        />
      </ShowcaseSection>

      {/* ── No settings ───────────────────────────────────────────────── */}
      <ShowcaseSection
        title="Settings button hidden"
        description="Hide the gear button when the launcher should be read-only or embedded inside a tighter layout."
        code={noSettingsCode}
      >
        <Apps
          layout={AppsLayout.Tiles}
          items={INITIAL_USER_APPS.slice(0, 3)}
          showSettings={false}
        />
      </ShowcaseSection>

      <ShowcaseSection
        title="Programmatic Toolbar Controls"
        description="When you hide the built-in toolbar, the forwarded ref still lets you open the settings dialog or reveal the view selector from outside the control."
        code={toolbarRefCode}
      >
        <Stack direction="vertical" gap="m">
          <Stack direction="horizontal" gap="s">
            <Button onClick={() => embeddedAppsRef.current?.openSettings()}>
              Open settings dialog
            </Button>
            <Button
              appearance="secondary"
              onClick={() => embeddedAppsRef.current?.activateViewSelector()}
            >
              Reveal view selector
            </Button>
          </Stack>

          <Apps
            ref={embeddedAppsRef}
            layout={AppsLayout.Tiles}
            items={embeddedItems}
            fixedItems={SYSTEM_APPS}
            showSettings={false}
            showViewSelector={false}
            onItemAdd={(item) => setEmbeddedItems((prev) => [...prev, item])}
            onItemEdit={(item) =>
              setEmbeddedItems((prev) =>
                prev.map((app) => (app.id === item.id ? item : app)),
              )
            }
            onItemDelete={(id) =>
              setEmbeddedItems((prev) => prev.filter((app) => app.id !== id))
            }
            onItemsReorder={setEmbeddedItems}
          />
        </Stack>
      </ShowcaseSection>

    </Stack>
  );
};
