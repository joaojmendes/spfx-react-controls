import React from 'react';
import { Badge, Button, tokens } from '@fluentui/react-components';
import {
  AppGeneric24Regular,
  CalendarLtr24Regular,
  Cloud24Regular,
  Code24Regular,
  DataTrending24Regular,
  Gauge24Regular,
  News24Regular,
  People24Regular,
  Search24Regular,
  Share24Regular,
  ShieldCheckmark24Regular,
  Sparkle24Regular,
  TaskListAdd24Regular,
  WindowApps24Regular,
} from '@fluentui/react-icons';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { megaMenuProps } from '../../data/componentProps';
import {
  megaMenuBasicCode,
  megaMenuLocalizedCode,
  megaMenuMobileCode,
  megaMenuOverflowCode,
  megaMenuRenderHooksCode,
  megaMenuRichPanelCode,
} from '../../data/megaMenuShowcaseCodeSamples';
import {
  LocalizationProvider,
  MegaMenu,
  Stack,
  TypographyControl,
} from '@spteck/spfx-react-controls';
import type {
  IMegaMenuItem,
  IMegaMenuProps,
} from '@spteck/spfx-react-controls';

const buttonLabel = (label: string): React.ReactElement => (
  <TypographyControl fontSize="xs" fontWeight="semibold">
    {label}
  </TypographyControl>
);

const portalBrand = (
  <Stack direction="horizontal" alignItems="center" gap="s">
    <WindowApps24Regular style={{ color: tokens.colorBrandForeground1 }} />
    <TypographyControl fontWeight="semibold">SPTeck Portal</TypographyControl>
  </Stack>
);

const primaryActions = (
  <Stack direction="horizontal" alignItems="center" gap="s">
    <Button appearance="subtle" size="small">
      {buttonLabel('Docs')}
    </Button>
    <Button appearance="primary" size="small">
      {buttonLabel('Request demo')}
    </Button>
  </Stack>
);

const metricBlock = (
  label: string,
  value: string,
  color: string = tokens.colorBrandForeground1,
): React.ReactElement => (
  <Stack
    gap="xs"
    style={{
      minWidth: 120,
      border: `1px solid ${tokens.colorNeutralStroke2}`,
      borderRadius: tokens.borderRadiusMedium,
      padding: tokens.spacingHorizontalM,
      background: tokens.colorNeutralBackground1,
    }}
  >
    <TypographyControl fontSize="xl" fontWeight="bold" color={color}>
      {value}
    </TypographyControl>
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
      {label}
    </TypographyControl>
  </Stack>
);

const panelCallout = (
  title: string,
  description: string,
  badge: React.ReactNode,
): React.ReactElement => (
  <Stack
    gap="s"
    style={{
      border: `1px solid ${tokens.colorNeutralStroke2}`,
      borderRadius: tokens.borderRadiusMedium,
      padding: tokens.spacingHorizontalM,
      background: tokens.colorNeutralBackground2,
    }}
  >
    <Stack direction="horizontal" alignItems="center" gap="s" wrap>
      {badge}
      <TypographyControl fontWeight="semibold">{title}</TypographyControl>
    </Stack>
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
      {description}
    </TypographyControl>
  </Stack>
);

const basicItems: IMegaMenuItem[] = [
  {
    key: 'platform',
    text: 'Platform',
    icon: <AppGeneric24Regular />,
    badge: (
      <Badge appearance="filled" color="brand" size="small">
        New
      </Badge>
    ),
    featuredContent: panelCallout(
      'Composable control surface',
      'Use sections, featured content, footers, actions, and nested link rows in the same menu.',
      <Badge color="success" appearance="filled">Ready</Badge>,
    ),
    sections: [
      {
        key: 'build',
        title: 'Build',
        description: 'Create app shells and productivity surfaces.',
        items: [
          {
            key: 'apps',
            text: 'Apps',
            description: 'Tile and list launchers with settings.',
            href: '/apps',
            icon: <AppGeneric24Regular />,
          },
          {
            key: 'hero',
            text: 'Hero',
            description: 'Immersive feature headers and media layouts.',
            href: '/hero',
            icon: <Sparkle24Regular />,
          },
          {
            key: 'cloud',
            text: 'CloudDrive',
            description: 'Drive usage, provider state, and storage metadata.',
            href: '/clouddrive',
            icon: <Cloud24Regular />,
          },
        ],
      },
      {
        key: 'work',
        title: 'Work',
        description: 'Operational experiences for daily tasks.',
        items: [
          {
            key: 'tasks',
            text: 'Tasks',
            description: 'Task cards, checklists, and attachments.',
            href: '/task',
            icon: <TaskListAdd24Regular />,
          },
          {
            key: 'calendar',
            text: 'Events',
            description: 'Event cards, feeds, agendas, and compact lists.',
            href: '/eventfeed',
            icon: <CalendarLtr24Regular />,
          },
          {
            key: 'people',
            text: 'People',
            description: 'Team, profile, and membership surfaces.',
            href: '/my-team',
            icon: <People24Regular />,
          },
        ],
      },
      {
        key: 'measure',
        title: 'Measure',
        description: 'KPI, analytics, and insight controls.',
        items: [
          {
            key: 'kpi',
            text: 'KPI Dashboard',
            description: 'Scorecards and compact performance cards.',
            href: '/kpi',
            icon: <Gauge24Regular />,
          },
          {
            key: 'insights',
            text: 'Trending insights',
            description: 'Recent, shared, and trending work signals.',
            href: '/trendinginsights',
            icon: <DataTrending24Regular />,
          },
        ],
      },
    ],
    panelFooter: (
      <Stack direction="horizontal" alignItems="center" justifyContent="space-between" gap="m" wrap>
        <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
          Panels can mix React Controls, Fluent controls, and fully custom slots.
        </TypographyControl>
        <Button appearance="primary" size="small">
          {buttonLabel('Explore platform')}
        </Button>
      </Stack>
    ),
  },
  {
    key: 'resources',
    text: 'Resources',
    icon: <News24Regular />,
    sections: [
      {
        key: 'learn',
        title: 'Learn',
        items: [
          {
            key: 'installation',
            text: 'Installation',
            description: 'Package setup and provider guidance.',
            href: '/installation',
            icon: <Code24Regular />,
          },
          {
            key: 'typography',
            text: 'Typography',
            description: 'Text, markdown, labels, and content renderers.',
            href: '/typography',
            icon: <News24Regular />,
          },
        ],
      },
      {
        key: 'discover',
        title: 'Discover',
        items: [
          {
            key: 'search',
            text: 'Search',
            description: 'SearchControl and Spotlight examples.',
            href: '/spotlight',
            icon: <Search24Regular />,
          },
          {
            key: 'share',
            text: 'Sharing',
            description: 'Recently shared files and collaboration views.',
            href: '/recentlysharedinsights',
            icon: <Share24Regular />,
          },
        ],
      },
    ],
  },
  {
    key: 'security',
    text: 'Security',
    icon: <ShieldCheckmark24Regular />,
    items: [
      {
        key: 'licenses',
        text: 'Licenses',
        description: 'Microsoft 365 license status and details.',
        href: '/mylicenses',
        icon: <ShieldCheckmark24Regular />,
      },
      {
        key: 'providers',
        text: 'Providers',
        description: 'Theme and localization provider examples.',
        href: '/providers',
        icon: <Code24Regular />,
      },
    ],
  },
  {
    key: 'support',
    text: 'Support',
    href: '/feedback',
    icon: <People24Regular />,
    overflowPriority: 3,
  },
];

const richPanelItems: IMegaMenuItem[] = [
  {
    key: 'services',
    text: 'Services',
    icon: <People24Regular />,
    panel: (
      <Stack gap="l">
        {panelCallout(
          'Implementation studio',
          'Replace the generated panel completely when an item needs a bespoke composition.',
          <Badge appearance="filled" color="informative">Custom</Badge>,
        )}
        <Stack direction="horizontal" gap="m" wrap>
          {metricBlock('delivery patterns', '18')}
          {metricBlock('supported locales', '46', tokens.colorPaletteGreenForeground1)}
          {metricBlock('control slots', '12', tokens.colorPaletteDarkOrangeForeground1)}
        </Stack>
        <Stack direction="horizontal" gap="s" wrap>
          <Button appearance="primary" size="small">
            {buttonLabel('Book workshop')}
          </Button>
          <Button appearance="secondary" size="small">
            {buttonLabel('View roadmap')}
          </Button>
        </Stack>
      </Stack>
    ),
    panelFooter: (
      <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
        Custom panel content still uses the same popover, drawer, overflow, and close behavior.
      </TypographyControl>
    ),
  },
  {
    key: 'governance',
    text: 'Governance',
    icon: <ShieldCheckmark24Regular />,
    sections: [
      {
        key: 'standards',
        title: 'Standards',
        items: [
          {
            key: 'accessibility',
            text: 'Accessibility',
            description: 'Keyboard, aria labels, focus, and overflow patterns.',
            icon: <ShieldCheckmark24Regular />,
          },
          {
            key: 'localization',
            text: 'Localization',
            description: 'Shared provider labels for menu, overflow, and drawer actions.',
            icon: <News24Regular />,
          },
        ],
      },
    ],
  },
];

const renderHookItems: IMegaMenuItem[] = [
  {
    key: 'automation',
    text: 'Automation',
    icon: <Sparkle24Regular />,
    items: [
      {
        key: 'sla',
        text: 'SLA monitor',
        description: 'Custom link shell with priority treatment.',
        icon: <Gauge24Regular />,
      },
      {
        key: 'routing',
        text: 'Smart routing',
        description: 'Nested action with the default link renderer.',
        icon: <DataTrending24Regular />,
      },
    ],
  },
  {
    key: 'developer',
    text: 'Developer',
    icon: <Code24Regular />,
    items: [
      {
        key: 'api',
        text: 'API reference',
        description: 'Callbacks, render props, and slot styles.',
        icon: <Code24Regular />,
      },
    ],
  },
];

const overflowItems: IMegaMenuItem[] = [
  { key: 'home', text: 'Home', href: '/' },
  { key: 'apps-overflow', text: 'Apps', href: '/apps', overflowPriority: 5 },
  { key: 'news-overflow', text: 'News', href: '/newsfeed' },
  { key: 'tasks-overflow', text: 'Tasks', href: '/task' },
  { key: 'people-overflow', text: 'People', href: '/my-team' },
  { key: 'reports-overflow', text: 'Reports', href: '/trendinginsights' },
  { key: 'calendar-overflow', text: 'Calendar', href: '/eventfeed' },
  { key: 'settings-overflow', text: 'Settings', href: '/providers' },
  { key: 'help-overflow', text: 'Help', href: '/feedback' },
];

const localizedItems: IMegaMenuItem[] = [
  {
    key: 'inicio',
    text: 'Início',
    href: '/',
    icon: <AppGeneric24Regular />,
  },
  {
    key: 'trabalho',
    text: 'Trabalho',
    icon: <TaskListAdd24Regular />,
    sections: [
      {
        key: 'produtividade',
        title: 'Produtividade',
        items: [
          {
            key: 'tarefas',
            text: 'Tarefas',
            description: 'Cartões e listas de tarefas.',
            href: '/task',
            icon: <TaskListAdd24Regular />,
          },
          {
            key: 'equipa',
            text: 'Equipa',
            description: 'Pessoas, grupos e membros.',
            href: '/my-team',
            icon: <People24Regular />,
          },
        ],
      },
    ],
  },
  {
    key: 'noticias',
    text: 'Notícias',
    href: '/newsfeed',
    icon: <News24Regular />,
  },
];

export const MegaMenuShowcase: React.FC = () => {
  const [selectedKey, setSelectedKey] = React.useState('apps');
  const [lastSelection, setLastSelection] = React.useState('apps');

  const handleItemSelect = React.useCallback<NonNullable<IMegaMenuProps['onItemSelect']>>(
    (item, event) => {
      event.preventDefault();
      setSelectedKey(item.key);
      setLastSelection(item.key);
    },
    [],
  );

  const handleLinkSelect = React.useCallback<NonNullable<IMegaMenuProps['onLinkSelect']>>(
    (item, _parentItem, event) => {
      event.preventDefault();
      setSelectedKey(item.key);
      setLastSelection(item.key);
    },
    [],
  );

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="MegaMenu"
        description="Responsive, composable mega menu with Fluent Overflow, mobile drawer behavior, localized control labels, and render hooks for fully custom items."
      />

      <ShowcaseSection
        title="Sectioned Menu"
        description="Top-level triggers can open rich panels with featured content, sections, nested links, badges, icons, and actions."
        properties={megaMenuProps}
        code={megaMenuBasicCode}
      >
        <Stack gap="s">
          <MegaMenu
            brand={portalBrand}
            actions={primaryActions}
            items={basicItems}
            selectedKey={selectedKey}
            onItemSelect={handleItemSelect}
            onLinkSelect={handleLinkSelect}
            panelWidth={820}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Last selection: {lastSelection}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Custom Panel"
        description="Use panel, featuredContent, panelFooter, and regular React composition when a menu surface needs to be more than link columns."
        code={megaMenuRichPanelCode}
      >
        <MegaMenu
          brand={<TypographyControl fontWeight="semibold">Services hub</TypographyControl>}
          items={richPanelItems}
          selectedKey={selectedKey}
          onItemSelect={handleItemSelect}
          onLinkSelect={handleLinkSelect}
          panelWidth={760}
        />
      </ShowcaseSection>

      <ShowcaseSection
        title="Render Hooks"
        description="renderTrigger and renderLink let one item break out into a custom Fluent or React Controls composition while the rest stays data-driven."
        code={megaMenuRenderHooksCode}
      >
        <MegaMenu
          brand={<TypographyControl fontWeight="semibold">Automation</TypographyControl>}
          items={renderHookItems}
          selectedKey={selectedKey}
          onItemSelect={handleItemSelect}
          onLinkSelect={handleLinkSelect}
          panelWidth={520}
          renderTrigger={(item, defaultRender, context) =>
            item.key === 'automation' ? (
              <Button
                appearance={context.isSelected ? 'primary' : 'outline'}
                icon={item.icon}
                size="medium"
              >
                <Stack direction="horizontal" alignItems="center" gap="xs">
                  <TypographyControl fontSize="s" fontWeight="semibold">
                    {item.text}
                  </TypographyControl>
                  <Badge color="warning" size="small">
                    Lab
                  </Badge>
                </Stack>
              </Button>
            ) : (
              defaultRender()
            )
          }
          renderLink={(item, defaultRender, context) =>
            item.key === 'sla' ? (
              <Stack
                gap="s"
                style={{
                  border: `1px solid ${
                    context.isSelected
                      ? tokens.colorBrandStroke1
                      : tokens.colorNeutralStroke2
                  }`,
                  borderRadius: tokens.borderRadiusMedium,
                  padding: tokens.spacingHorizontalS,
                  background: context.isSelected
                    ? tokens.colorBrandBackground2
                    : tokens.colorNeutralBackground1,
                }}
              >
                {defaultRender()}
                <Stack direction="horizontal" justifyContent="flex-end">
                  <Badge color="warning" size="small">
                    Priority
                  </Badge>
                </Stack>
              </Stack>
            ) : (
              defaultRender()
            )
          }
        />
      </ShowcaseSection>

      <ShowcaseSection
        title="Overflow"
        description="Desktop navigation uses Fluent Overflow, so low-priority items move into an overflow menu when the container gets narrow."
        code={megaMenuOverflowCode}
      >
        <Stack width={560} style={{ maxWidth: '100%' }}>
          <MegaMenu
            brand={<TypographyControl fontWeight="semibold">Narrow portal</TypographyControl>}
            items={overflowItems}
            selectedKey={selectedKey}
            onItemSelect={handleItemSelect}
            onLinkSelect={handleLinkSelect}
            overflowMenuLabel="More sections"
            styles={{
              root: {
                border: `1px solid ${tokens.colorNeutralStroke2}`,
                borderRadius: tokens.borderRadiusMedium,
                overflow: 'hidden',
              },
            }}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Mobile Drawer"
        description="Set mobileBreakpoint to switch from desktop triggers to the drawer-first mobile layout. This sample forces the mobile mode for easy testing."
        code={megaMenuMobileCode}
      >
        <MegaMenu
          brand={<TypographyControl fontWeight="semibold">Mobile portal</TypographyControl>}
          items={basicItems}
          actions={
            <Button appearance="primary" size="small">
              {buttonLabel('Create')}
            </Button>
          }
          selectedKey={selectedKey}
          onItemSelect={handleItemSelect}
          onLinkSelect={handleLinkSelect}
          mobileBreakpoint={2400}
          mobileMenuLabel="Open portal menu"
          closeMobileMenuLabel="Close portal menu"
        />
      </ShowcaseSection>

      <ShowcaseSection
        title="Localized Labels"
        description="The shared LocalizationProvider supplies the control-owned labels for the navigation region, overflow menu, and mobile drawer."
        code={megaMenuLocalizedCode}
      >
        <LocalizationProvider locale="pt">
          <MegaMenu
            brand={<TypographyControl fontWeight="semibold">Portal</TypographyControl>}
            items={localizedItems}
            selectedKey={selectedKey}
            onItemSelect={handleItemSelect}
            onLinkSelect={handleLinkSelect}
          />
        </LocalizationProvider>
      </ShowcaseSection>
    </Stack>
  );
};
