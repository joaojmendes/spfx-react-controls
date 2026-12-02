/*     Layout Showcase — Code Samples     */

export const layoutHolyGrailCode = `import { Layout, LayoutItem, Stack } from '@spteck/spfx-react-controls';
import { Card, CardHeader, Body1, Body1Strong, Caption1, Caption1Strong, Subtitle2, tokens } from '@fluentui/react-components';
import type { ILayoutConfig } from '@spteck/spfx-react-controls';

const holyGrail: ILayoutConfig = {
  areas: [
    '"header  header  header"',
    '"sidebar content content"',
    '"footer  footer  footer"',
  ],
  columns: '200px 1fr 1fr',
  rows: 'auto 1fr auto',
};

<Layout layoutConfig={holyGrail}>
  <LayoutItem area="header">
    <Card style={{ borderRadius: 0, background: tokens.colorBrandBackground }}>
      <CardHeader
        header={<Body1Strong style={{ color: tokens.colorNeutralForegroundOnBrand }}>Header</Body1Strong>}
        description={<Caption1 style={{ color: tokens.colorNeutralForegroundOnBrand }}>Navigation bar area</Caption1>}
      />
    </Card>
  </LayoutItem>
  <LayoutItem area="sidebar">
    <div style={{ background: tokens.colorNeutralBackground3, padding: 16, minHeight: 200,
      borderRight: \\\`1px solid \\\${tokens.colorNeutralStroke2}\\\` }}>
      <Stack direction="vertical" gap="s">
        <Body1Strong>Sidebar</Body1Strong>
        <Caption1>Dashboard</Caption1>
        <Caption1>Reports</Caption1>
        <Caption1>Settings</Caption1>
      </Stack>
    </div>
  </LayoutItem>
  <LayoutItem area="content">
    <div style={{ padding: 16, minHeight: 200 }}>
      <Stack direction="vertical" gap="s">
        <Subtitle2>Main Content</Subtitle2>
        <Body1>
          This area uses CSS Grid named areas to define the layout
          structure. Each LayoutItem maps to a grid area.
        </Body1>
      </Stack>
    </div>
  </LayoutItem>
  <LayoutItem area="footer">
    <Card style={{ borderRadius: 0, background: tokens.colorNeutralBackground3 }}>
      <CardHeader
        header={<Caption1Strong>Footer</Caption1Strong>}
        description={<Caption1>© 2026 Contoso Ltd.</Caption1>}
      />
    </Card>
  </LayoutItem>
</Layout>`;

export const layoutDashboardGridCode = `import { Layout, LayoutItem, Stack } from '@spteck/spfx-react-controls';
import { Card, CardHeader, Avatar, Body1Strong, Caption1, tokens } from '@fluentui/react-components';
import { PersonRegular, MailRegular, CalendarRegular } from '@fluentui/react-icons';
import type { ILayoutConfig } from '@spteck/spfx-react-controls';

const dashboardLayout: ILayoutConfig = {
  areas: ['"kpi1 kpi2 kpi3"', '"chart chart table"'],
  columns: '1fr 1fr 1fr',
  rows: 'auto 1fr',
};

<Layout layoutConfig={dashboardLayout}>
  <LayoutItem area="kpi1">
    <Card style={{ minWidth: 140 }}>
      <CardHeader
        image={<Avatar icon={<PersonRegular />} color="brand" shape="square" size={36}
          style={{ backgroundColor: tokens.colorPaletteBlueBorderActive }} aria-hidden="true" />}
        header={<Body1Strong>1,248</Body1Strong>}
        description={<Caption1>Users</Caption1>}
      />
    </Card>
  </LayoutItem>
  <LayoutItem area="kpi2">
    <Card style={{ minWidth: 140 }}>
      <CardHeader
        image={<Avatar icon={<MailRegular />} color="brand" shape="square" size={36}
          style={{ backgroundColor: tokens.colorPalettePurpleBorderActive }} aria-hidden="true" />}
        header={<Body1Strong>3,421</Body1Strong>}
        description={<Caption1>Messages</Caption1>}
      />
    </Card>
  </LayoutItem>
  <LayoutItem area="kpi3">
    <Card style={{ minWidth: 140 }}>
      <CardHeader
        image={<Avatar icon={<CalendarRegular />} color="brand" shape="square" size={36}
          style={{ backgroundColor: tokens.colorPaletteGreenBorderActive }} aria-hidden="true" />}
        header={<Body1Strong>87</Body1Strong>}
        description={<Caption1>Events</Caption1>}
      />
    </Card>
  </LayoutItem>
  <LayoutItem area="chart">
    <Card style={{ minHeight: 160 }}>
      <CardHeader header={<Body1Strong>Chart Area</Body1Strong>}
        description={<Caption1>Spans two columns</Caption1>} />
      <div style={{ padding: 16, display: 'flex', alignItems: 'flex-end', gap: 8, height: 100 }}>
        {[60, 85, 45, 70, 90, 55, 75, 80, 65, 95].map((h, i) => (
          <div key={i} style={{ flex: 1, height: \`\${h}%\`, backgroundColor: tokens.colorBrandBackground,
            borderRadius: 4, minWidth: 12 }} />
        ))}
      </div>
    </Card>
  </LayoutItem>
  <LayoutItem area="table">
    <Card style={{ minHeight: 160 }}>
      <CardHeader header={<Body1Strong>Table Area</Body1Strong>}
        description={<Caption1>Single column</Caption1>} />
      <Stack direction="vertical" gap="xs" padding="s">
        {['Alice', 'Bob', 'Charlie', 'Diana'].map((name) => (
          <Stack key={name} direction="horizontal" gap="s" alignItems="center"
            style={{ padding: '4px 0', borderBottom: \`1px solid \${tokens.colorNeutralStroke3}\` }}>
            <Avatar name={name} size={24} />
            <Caption1>{name}</Caption1>
          </Stack>
        ))}
      </Stack>
    </Card>
  </LayoutItem>
</Layout>`;

export const stackV2HorizontalCode = `import { Stack } from '@spteck/spfx-react-controls';
import { Card, CardHeader, Avatar, Subtitle2, Caption1, tokens } from '@fluentui/react-components';

<Stack direction="horizontal" gap="m" alignItems="center"
  background={tokens.colorNeutralBackground3} padding="m">
  <Card style={{ minWidth: 200 }}>
    <CardHeader
      image={<Avatar name="Adele Vance" image={{ src: '...' }}
        badge={{ status: 'available' }} size={40} />}
      header={<Subtitle2>Adele Vance</Subtitle2>}
      description={<Caption1>Product Manager</Caption1>}
    />
  </Card>
  <Card style={{ minWidth: 200 }}>
    <CardHeader
      image={<Avatar name="Alex Wilber" image={{ src: '...' }}
        badge={{ status: 'busy' }} size={40} />}
      header={<Subtitle2>Alex Wilber</Subtitle2>}
      description={<Caption1>UX Designer</Caption1>}
    />
  </Card>
  <Card style={{ minWidth: 200 }}>
    <CardHeader
      image={<Avatar name="Allan Deyoung" image={{ src: '...' }}
        badge={{ status: 'away' }} size={40} />}
      header={<Subtitle2>Allan Deyoung</Subtitle2>}
      description={<Caption1>Engineer</Caption1>}
    />
  </Card>
</Stack>`;

export const stackV2VerticalCode = `import { Stack } from '@spteck/spfx-react-controls';
import { Card, CardHeader, Avatar, Body1Strong, Caption1,
  PresenceBadge, tokens } from '@fluentui/react-components';

const people = [
  { name: 'Adele Vance', role: 'Product Manager', status: 'available', img: 'https://i.pravatar.cc/150?u=adele' },
  { name: 'Alex Wilber', role: 'UX Designer', status: 'busy', img: 'https://i.pravatar.cc/150?u=alex' },
  { name: 'Allan Deyoung', role: 'Engineer', status: 'away', img: 'https://i.pravatar.cc/150?u=allan' },
];

<Stack direction="vertical" gap="s"
  background={tokens.colorNeutralBackground3} padding="m">
  {people.map((p) => (
    <Card key={p.name} style={{ maxWidth: 360 }}>
      <CardHeader
        image={<Avatar name={p.name} image={{ src: p.img }}
          badge={{ status: p.status }} />}
        header={<Body1Strong>{p.name}</Body1Strong>}
        description={
          <Stack direction="horizontal" gap="xs" alignItems="center">
            <PresenceBadge status={p.status} size="tiny" />
            <Caption1>{p.role}</Caption1>
          </Stack>
        }
      />
    </Card>
  ))}
</Stack>`;

export const stackV2JustifyCode = `import { Stack } from '@spteck/spfx-react-controls';
import { Card, CardHeader, Avatar, Body1Strong, Caption1, tokens } from '@fluentui/react-components';
import { PersonRegular, MailRegular, CalendarRegular, BriefcaseRegular } from '@fluentui/react-icons';

<Stack direction="horizontal" gap="l" justifyContent="space-between"
  alignItems="stretch" background={tokens.colorNeutralBackground3} padding="m">
  <Card style={{ minWidth: 140 }}>
    <CardHeader
      image={<Avatar icon={<PersonRegular />} color="brand" shape="square" size={36}
        style={{ backgroundColor: tokens.colorPaletteBlueBorderActive }} aria-hidden="true" />}
      header={<Body1Strong>128</Body1Strong>}
      description={<Caption1>Team Members</Caption1>}
    />
  </Card>
  <Card style={{ minWidth: 140 }}>
    <CardHeader
      image={<Avatar icon={<MailRegular />} color="brand" shape="square" size={36}
        style={{ backgroundColor: tokens.colorPalettePurpleBorderActive }} aria-hidden="true" />}
      header={<Body1Strong>1,024</Body1Strong>}
      description={<Caption1>Messages</Caption1>}
    />
  </Card>
  <Card style={{ minWidth: 140 }}>
    <CardHeader
      image={<Avatar icon={<CalendarRegular />} color="brand" shape="square" size={36}
        style={{ backgroundColor: tokens.colorPaletteGreenBorderActive }} aria-hidden="true" />}
      header={<Body1Strong>42</Body1Strong>}
      description={<Caption1>Events</Caption1>}
    />
  </Card>
  <Card style={{ minWidth: 140 }}>
    <CardHeader
      image={<Avatar icon={<BriefcaseRegular />} color="brand" shape="square" size={36}
        style={{ backgroundColor: tokens.colorPaletteMarigoldBorderActive }} aria-hidden="true" />}
      header={<Body1Strong>16</Body1Strong>}
      description={<Caption1>Projects</Caption1>}
    />
  </Card>
</Stack>`;

export const gridCode = `import { Grid } from '@spteck/spfx-react-controls';
import { Card, CardHeader, Avatar, Subtitle2, Caption1, tokens } from '@fluentui/react-components';

const people = [
  { name: 'Adele Vance', role: 'Product Manager', status: 'available', img: 'https://i.pravatar.cc/150?u=adele' },
  { name: 'Alex Wilber', role: 'UX Designer', status: 'busy', img: 'https://i.pravatar.cc/150?u=alex' },
  { name: 'Allan Deyoung', role: 'Engineer', status: 'away', img: 'https://i.pravatar.cc/150?u=allan' },
  { name: 'Bianca Pisani', role: 'Data Scientist', status: 'available', img: 'https://i.pravatar.cc/150?u=bianca' },
  { name: 'Diego Siciliani', role: 'Architect', status: 'offline', img: 'https://i.pravatar.cc/150?u=diego' },
  { name: 'Emily Braun', role: 'Researcher', status: 'available', img: 'https://i.pravatar.cc/150?u=emily' },
];

<Grid cols={3} minItemWidth={200} horizontalSpacing="m" verticalSpacing="m"
  padding="m" background={tokens.colorNeutralBackground3}>
  {people.map((p) => (
    <Card key={p.name} style={{ minWidth: 200 }}>
      <CardHeader
        image={<Avatar name={p.name} image={{ src: p.img }}
          badge={{ status: p.status }} size={40} />}
        header={<Subtitle2>{p.name}</Subtitle2>}
        description={<Caption1>{p.role}</Caption1>}
      />
    </Card>
  ))}
</Grid>`;

export const gridInfiniteScrollCode = `import { Grid } from '@spteck/spfx-react-controls';
import { Card, CardHeader, Avatar, Subtitle2, Caption1, tokens } from '@fluentui/react-components';
import React from 'react';

const allPeople = [
  { name: 'Adele Vance', role: 'Product Manager', status: 'available', img: 'https://i.pravatar.cc/150?u=adele' },
  { name: 'Alex Wilber', role: 'UX Designer', status: 'busy', img: 'https://i.pravatar.cc/150?u=alex' },
  { name: 'Allan Deyoung', role: 'Engineer', status: 'away', img: 'https://i.pravatar.cc/150?u=allan' },
  { name: 'Bianca Pisani', role: 'Data Scientist', status: 'available', img: 'https://i.pravatar.cc/150?u=bianca' },
  { name: 'Diego Siciliani', role: 'Architect', status: 'offline', img: 'https://i.pravatar.cc/150?u=diego' },
  { name: 'Emily Braun', role: 'Researcher', status: 'available', img: 'https://i.pravatar.cc/150?u=emily' },
  // ... more items loaded from API
];

const [items, setItems] = React.useState(allPeople.slice(0, 6));

const handleLoadMore = React.useCallback(() => {
  // Fires when user scrolls past 95% — load next page
  setItems((prev) => [...prev, ...fetchNextPage()]);
}, []);

<Grid
  cols={3}
  minItemWidth={200}
  horizontalSpacing="m"
  verticalSpacing="m"
  padding="m"
  height={400}
  enableInfiniteScroll
  onScroll={handleLoadMore}
  background={tokens.colorNeutralBackground3}
>
  {items.map((p) => (
    <Card key={p.name} style={{ minWidth: 200 }}>
      <CardHeader
        image={<Avatar name={p.name} image={{ src: p.img }}
          badge={{ status: p.status }} size={40} />}
        header={<Subtitle2>{p.name}</Subtitle2>}
        description={<Caption1>{p.role}</Caption1>}
      />
    </Card>
  ))}
</Grid>`;

export const centerCode = `import { Center } from '@spteck/spfx-react-controls';
import { Card, CardHeader, Avatar, Subtitle2, Caption1, Badge, tokens } from '@fluentui/react-components';
import { Stack } from '@spteck/spfx-react-controls';

<Center height="180px" background={tokens.colorNeutralBackground3}
  styles={{ borderRadius: 8, padding: '16px' }}>
  <Card>
    <CardHeader
      image={<Avatar name="Adele Vance" image={{ src: '...' }}
        badge={{ status: 'available' }} size={48} />}
      header={<Subtitle2>Adele Vance</Subtitle2>}
      description={
        <Stack direction="horizontal" gap="xs" alignItems="center">
          <Badge appearance="filled" color="success" size="tiny" />
          <Caption1>Product Manager — Available</Caption1>
        </Stack>
      }
    />
  </Card>
</Center>`;

export const containerCode = `import { Container } from '@spteck/spfx-react-controls';
import { Card, CardHeader, Avatar, Body1Strong, Caption1, tokens } from '@fluentui/react-components';
import { LocationRegular } from '@fluentui/react-icons';

<Container centerContent style={{ minHeight: 120,
  backgroundColor: tokens.colorNeutralBackground3, borderRadius: 8, padding: '16px' }}>
  <Card>
    <CardHeader
      image={<Avatar icon={<LocationRegular />} color="brand" shape="square" aria-hidden="true" />}
      header={<Body1Strong>Centered Container</Body1Strong>}
      description={<Caption1>This card is auto-centered inside a responsive Container</Caption1>}
    />
  </Card>
</Container>`;

export const aspectRatioCode = `import { AspectRatio } from '@spteck/spfx-react-controls';
import { Card, CardPreview, Image } from '@fluentui/react-components';

<AspectRatio ratio={16 / 9} maxWidth="400px">
  <Card>
    <CardPreview>
      <Image
        src="https://picsum.photos/seed/aspect/800/450"
        alt="16:9 preview"
        fit="cover"
        style={{ width: '100%', height: '100%', borderRadius: 8 }}
      />
    </CardPreview>
  </Card>
</AspectRatio>`;

export const spaceCode = `import { Space, Stack } from '@spteck/spfx-react-controls';
import { Card, CardHeader, Avatar, Body1Strong, Caption1, tokens } from '@fluentui/react-components';
import { StarRegular } from '@fluentui/react-icons';

<Stack direction="vertical" background={tokens.colorNeutralBackground3} padding="m">
  <Card style={{ maxWidth: 360 }}>
    <CardHeader
      image={<Avatar icon={<StarRegular />} color="brand" shape="square" aria-hidden="true" />}
      header={<Body1Strong>Above</Body1Strong>}
      description={<Caption1>First card before the spacer</Caption1>}
    />
  </Card>
  <Space verticalSpacing="l" />
  <Card style={{ maxWidth: 360 }}>
    <CardHeader
      image={<Avatar icon={<StarRegular />} color="brand" shape="square" aria-hidden="true" />}
      header={<Body1Strong>Below</Body1Strong>}
      description={<Caption1>Second card after 'l' spacing</Caption1>}
    />
  </Card>
</Stack>`;

export const carouselCode = `import { Carousel, Stack } from '@spteck/spfx-react-controls';
import { Card, CardPreview, CardHeader, Image, Caption1, Caption1Strong, tokens } from '@fluentui/react-components';

const slides = Array.from({ length: 10 }, (_, i) => (
  <Card key={i} size="medium" style={{ overflow: 'hidden' }}>
    <CardPreview>
      <Image
        src={\`https://picsum.photos/seed/carousel\${i + 1}/800/450\`}
        alt={\`Slide \${i + 1}\`}
        fit="cover"
        style={{ width: '100%', height: '180px' }}
      />
    </CardPreview>
    <CardHeader
      header={<Caption1Strong>{\`Photo \${i + 1}\`}</Caption1Strong>}
      description={<Caption1>Gallery collection</Caption1>}
    />
  </Card>
));

<Stack direction="vertical" gap="m"
  background={tokens.colorNeutralBackground3} padding="m">
  <Carousel items={slides} title="Image Gallery" />
</Stack>`;

export const dashboardCode = `import { Dashboard, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import type { IDashboardCard } from '@spteck/spfx-react-controls';
import { Badge, Caption1, Subtitle2, tokens } from '@fluentui/react-components';
import { DataBarVerticalRegular, TaskListSquareLtrRegular } from '@fluentui/react-icons';

const cards: IDashboardCard[] = [
  {
    id: 'weekly-revenue',
    cardTitle: 'Weekly Revenue',
    cardDescription: 'North America ecommerce channel',
    content: (
      <Stack direction="vertical" gap="m" padding="m">
        <Stack direction="horizontal" gap="s" alignItems="center">
          <DataBarVerticalRegular style={{ fontSize: 24, color: tokens.colorBrandForeground1 }} />
          <Subtitle2>Revenue Health</Subtitle2>
        </Stack>
        <TypographyControl fontSize={tokens.fontSizeHero800} fontWeight="bold" color={tokens.colorBrandForeground1}>
          $426,380
        </TypographyControl>
        <Caption1 style={{ color: tokens.colorPaletteGreenForeground1 }}>+9.4% vs previous week</Caption1>
      </Stack>
    ),
    defaultSpan: { spanCols: 2, spanRows: 1 },
  },
  {
    id: 'ops-queue',
    cardTitle: 'Ops Queue',
    cardDescription: 'Infra and reliability tasks',
    headerAction: <Badge appearance="filled" color="brand">Live</Badge>,
    content: (
      <Stack direction="vertical" gap="s" padding="m">
        <Stack direction="horizontal" gap="s" alignItems="center">
          <TaskListSquareLtrRegular style={{ fontSize: 24, color: tokens.colorPaletteDarkOrangeForeground2 }} />
          <Subtitle2>Queue Status</Subtitle2>
        </Stack>
        <Caption1>3 incidents in progress</Caption1>
        <Caption1>11 pending changes</Caption1>
      </Stack>
    ),
    defaultSpan: { spanCols: 1, spanRows: 1 },
    showZoom: false,
  },
];

<Dashboard
  cards={cards}
  containerWidth={980}
  containerHeight="auto"
  theme={theme}
  minColumnWidth={320}
  rowHeight={360}
  gridGap={16}
  maxSpanRows={3}
  enableDragAndDrop
  enableCache={false}
/>`;

export const layoutSpfxCode = `
import {
  SPFxControlsProvider,
  LocalizationProvider,
  DefaultLocalizationProvider,
  Stack,
  Grid,
} from '@spteck/spfx-react-controls';
import { FluentProvider, webLightTheme, Card, CardHeader, Text } from '@fluentui/react-components';

export default class LayoutWebPart extends BaseClientSideWebPart<{}> {
  public render(): void {
    const appContext = this.context;
    const locale = DefaultLocalizationProvider.detectLocaleFromCulture(
      this.context.pageContext.cultureInfo
    );

    const element = (
      <FluentProvider theme={webLightTheme}>
        <SPFxControlsProvider context={appContext}>
          <LocalizationProvider locale={locale}>
            <Stack direction="vertical" gap="l" padding="m">
              <Grid cols={3} minItemWidth={200} horizontalSpacing="m" verticalSpacing="m">
                <Card><CardHeader header={<Text weight="semibold">Documents</Text>} /></Card>
                <Card><CardHeader header={<Text weight="semibold">Lists</Text>} /></Card>
                <Card><CardHeader header={<Text weight="semibold">Pages</Text>} /></Card>
              </Grid>
            </Stack>
          </LocalizationProvider>
        </SPFxControlsProvider>
      </FluentProvider>
    );

    ReactDom.render(element, this.domElement);
  }
}`;
