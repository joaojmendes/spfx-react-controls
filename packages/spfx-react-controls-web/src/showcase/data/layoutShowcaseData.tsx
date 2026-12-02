import {
  Badge,
  Caption1,
  Subtitle2,
  tokens,
} from '@fluentui/react-components';
import {
  ChatRegular,
  DataBarVerticalRegular,
  PeopleRegular,
  TaskListSquareLtrRegular,
} from '@fluentui/react-icons';
import { Stack, TypographyControl } from '@spteck/spfx-react-controls';
import type { IDashboardCard } from '@spteck/spfx-react-controls';

/*     Persona data     */
export const people = [
  { name: 'Adele Vance', role: 'Product Manager', status: 'available' as const, img: 'https://i.pravatar.cc/150?u=adele' },
  { name: 'Alex Wilber', role: 'UX Designer', status: 'busy' as const, img: 'https://i.pravatar.cc/150?u=alex' },
  { name: 'Allan Deyoung', role: 'Engineer', status: 'away' as const, img: 'https://i.pravatar.cc/150?u=allan' },
  { name: 'Bianca Pisani', role: 'Data Scientist', status: 'available' as const, img: 'https://i.pravatar.cc/150?u=bianca' },
  { name: 'Diego Siciliani', role: 'Architect', status: 'offline' as const, img: 'https://i.pravatar.cc/150?u=diego' },
  { name: 'Emily Braun', role: 'Researcher', status: 'available' as const, img: 'https://i.pravatar.cc/150?u=emily' },
];

export const extendedPeople = [
  ...people,
  { name: 'Grady Archie', role: 'DevOps Engineer', status: 'available' as const, img: 'https://i.pravatar.cc/150?u=grady' },
  { name: 'Henrietta Mueller', role: 'QA Lead', status: 'busy' as const, img: 'https://i.pravatar.cc/150?u=henrietta' },
  { name: 'Irvin Sayers', role: 'Frontend Dev', status: 'away' as const, img: 'https://i.pravatar.cc/150?u=irvin' },
  { name: 'Johanna Lorenz', role: 'Scrum Master', status: 'available' as const, img: 'https://i.pravatar.cc/150?u=johanna' },
  { name: 'Karl Gruber', role: 'Backend Dev', status: 'offline' as const, img: 'https://i.pravatar.cc/150?u=karl' },
  { name: 'Lina Santos', role: 'Technical Writer', status: 'available' as const, img: 'https://i.pravatar.cc/150?u=lina' },
  { name: 'Megan Bowen', role: 'Marketing Lead', status: 'busy' as const, img: 'https://i.pravatar.cc/150?u=megan' },
  { name: 'Nestor Wilke', role: 'Security Analyst', status: 'away' as const, img: 'https://i.pravatar.cc/150?u=nestor' },
  { name: 'Patti Fernandez', role: 'Program Manager', status: 'available' as const, img: 'https://i.pravatar.cc/150?u=patti' },
  { name: 'Rámon Valdez', role: 'Cloud Engineer', status: 'available' as const, img: 'https://i.pravatar.cc/150?u=ramon' },
  { name: 'Sofia Lindqvist', role: 'ML Engineer', status: 'busy' as const, img: 'https://i.pravatar.cc/150?u=sofia' },
  { name: 'Tomas Kessler', role: 'SRE', status: 'offline' as const, img: 'https://i.pravatar.cc/150?u=tomas' },
];

export const useRealisticDashboardCards = (): IDashboardCard[] => [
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
        <Stack direction="horizontal" gap="s" alignItems="center">
          <Badge appearance="tint" color="success">On track</Badge>
          <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>Target: $410,000</Caption1>
        </Stack>
      </Stack>
    ),
    defaultSpan: { spanCols: 2, spanRows: 1 },
    showZoom: true,
  },
  {
    id: 'deployment-readiness',
    cardTitle: 'Deployment Readiness',
    cardDescription: 'Release 2026.22',
    headerAction: <Badge appearance="filled" color="brand">Live</Badge>,
    content: (
      <Stack direction="vertical" gap="s" padding="m">
        <Stack direction="horizontal" justifyContent="space-between" alignItems="center">
          <Caption1>API regression suite</Caption1>
          <Badge appearance="outline" color="success">98% pass</Badge>
        </Stack>
        <Stack direction="horizontal" justifyContent="space-between" alignItems="center">
          <Caption1>Security checks</Caption1>
          <Badge appearance="outline" color="success">0 critical</Badge>
        </Stack>
        <Stack direction="horizontal" justifyContent="space-between" alignItems="center">
          <Caption1>Data migration dry-run</Caption1>
          <Badge appearance="outline" color="warning">Pending sign-off</Badge>
        </Stack>
      </Stack>
    ),
    defaultSpan: { spanCols: 1, spanRows: 1 },
    showZoom: false,
  },
  {
    id: 'sprint-priorities',
    cardTitle: 'Sprint Priorities',
    cardDescription: 'Current top work items',
    content: (
      <Stack direction="vertical" gap="s" padding="m">
        {[
          { title: 'Checkout reliability improvements', status: 'danger' as const },
          { title: 'Order tracking notifications', status: 'warning' as const },
          { title: 'Admin dashboard permissions', status: 'success' as const },
          { title: 'A/B test experiment cleanup', status: 'subtle' as const },
        ].map((item) => (
          <Stack
            key={item.title}
            direction="horizontal"
            gap="s"
            alignItems="center"
            padding="xs"
            style={{
              borderRadius: tokens.borderRadiusMedium,
              backgroundColor: tokens.colorNeutralBackground3,
            }}
          >
            <Badge appearance="filled" color={item.status} size="small" />
            <Caption1>{item.title}</Caption1>
          </Stack>
        ))}
      </Stack>
    ),
    defaultSpan: { spanCols: 1, spanRows: 1 },
    showZoom: true,
  },
  {
    id: 'team-coverage',
    cardTitle: 'Team Coverage',
    cardDescription: 'Engineering support rotation',
    content: (
      <Stack direction="vertical" gap="m" padding="m">
        <Stack direction="horizontal" gap="s" alignItems="center">
          <PeopleRegular style={{ fontSize: 24, color: tokens.colorPalettePurpleForeground2 }} />
          <Subtitle2>Availability</Subtitle2>
        </Stack>
        <TypographyControl fontSize={tokens.fontSizeHero700} fontWeight="bold" color={tokens.colorPalettePurpleForeground2}>
          17 / 22
        </TypographyControl>
        <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>5 in customer escalations this afternoon</Caption1>
      </Stack>
    ),
    defaultSpan: { spanCols: 1, spanRows: 1 },
    showZoom: true,
  },
  {
    id: 'customer-signals',
    cardTitle: 'Customer Signals',
    cardDescription: 'Last 24 hours',
    content: (
      <Stack direction="vertical" gap="m" padding="m">
        <Stack direction="horizontal" gap="s" alignItems="center">
          <ChatRegular style={{ fontSize: 24, color: tokens.colorPaletteMarigoldForeground2 }} />
          <Subtitle2>Support Inbox</Subtitle2>
        </Stack>
        <Stack direction="horizontal" justifyContent="space-between" alignItems="center">
          <Caption1>New tickets</Caption1>
          <TypographyControl fontWeight="bold" color={tokens.colorPaletteMarigoldForeground2}>36</TypographyControl>
        </Stack>
        <Stack direction="horizontal" justifyContent="space-between" alignItems="center">
          <Caption1>First response SLA</Caption1>
          <TypographyControl fontWeight="bold" color={tokens.colorPaletteGreenForeground1}>94%</TypographyControl>
        </Stack>
      </Stack>
    ),
    defaultSpan: { spanCols: 1, spanRows: 1 },
    showZoom: true,
  },
  {
    id: 'release-checklist',
    cardTitle: 'Release Checklist',
    cardDescription: 'Go-live readiness criteria',
    content: (
      <Stack direction="vertical" gap="s" padding="m">
        {[
          { label: 'Incident runbook updated', done: true },
          { label: 'Monitoring alerts validated', done: true },
          { label: 'Rollback package verified', done: true },
          { label: 'Stakeholder sign-off', done: false },
        ].map((item) => (
          <Stack key={item.label} direction="horizontal" gap="s" alignItems="center">
            <Badge appearance="tint" color={item.done ? 'success' : 'warning'}>
              {item.done ? 'Done' : 'Open'}
            </Badge>
            <Caption1>{item.label}</Caption1>
          </Stack>
        ))}
      </Stack>
    ),
    defaultSpan: { spanCols: 2, spanRows: 1 },
    showZoom: true,
  },
  {
    id: 'ops-queue',
    cardTitle: 'Ops Queue',
    cardDescription: 'Infra and reliability tasks',
    content: (
      <Stack direction="vertical" gap="s" padding="m">
        <Stack direction="horizontal" gap="s" alignItems="center">
          <TaskListSquareLtrRegular style={{ fontSize: 24, color: tokens.colorPaletteDarkOrangeForeground2 }} />
          <Subtitle2>Queue Status</Subtitle2>
        </Stack>
        <Stack direction="horizontal" justifyContent="space-between">
          <Caption1>Open incidents</Caption1>
          <TypographyControl fontWeight="bold" color={tokens.colorPaletteDarkOrangeForeground2}>3</TypographyControl>
        </Stack>
        <Stack direction="horizontal" justifyContent="space-between">
          <Caption1>Pending changes</Caption1>
          <TypographyControl fontWeight="bold">11</TypographyControl>
        </Stack>
      </Stack>
    ),
    defaultSpan: { spanCols: 1, spanRows: 1 },
    showZoom: true,
  },
];
