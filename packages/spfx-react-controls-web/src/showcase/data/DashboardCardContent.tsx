import React from 'react';
import {
  Badge,
  ProgressBar,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  tokens,
  type Theme,
} from '@fluentui/react-components';
import {
  AreaChart,
  BarChart,
  DoughnutChart,
} from '@spteck/fluentui-react-charts';
import { Stack, TypographyControl } from '@spteck/spfx-react-controls';

interface IRevenuePoint {
  period: string;
  value: number;
}

interface IChannelPoint {
  channel: string;
  value: number;
}

interface IOperationsPoint {
  week: string;
  opened: number;
  resolved: number;
}

interface IOpportunity {
  account: string;
  owner: string;
  value: string;
  stage: 'Discovery' | 'Proposal' | 'Negotiation';
}

interface IQueueItem {
  title: string;
  owner: string;
  age: string;
  priority: 'danger' | 'warning' | 'informative';
}

const REVENUE_DATA: IRevenuePoint[] = [
  { period: 'Jan', value: 186 },
  { period: 'Feb', value: 214 },
  { period: 'Mar', value: 208 },
  { period: 'Apr', value: 246 },
  { period: 'May', value: 268 },
  { period: 'Jun', value: 301 },
];

const TARGET_DATA: IRevenuePoint[] = [
  { period: 'Jan', value: 180 },
  { period: 'Feb', value: 195 },
  { period: 'Mar', value: 215 },
  { period: 'Apr', value: 230 },
  { period: 'May', value: 250 },
  { period: 'Jun', value: 270 },
];

const CHANNEL_DATA: IChannelPoint[] = [
  { channel: 'Direct', value: 42 },
  { channel: 'Partner', value: 31 },
  { channel: 'Web', value: 19 },
  { channel: 'Renewal', value: 8 },
];

const OPERATIONS_DATA: IOperationsPoint[] = [
  { week: 'W1', opened: 28, resolved: 25 },
  { week: 'W2', opened: 31, resolved: 29 },
  { week: 'W3', opened: 24, resolved: 27 },
  { week: 'W4', opened: 22, resolved: 30 },
  { week: 'W5', opened: 19, resolved: 28 },
];

const OPPORTUNITIES: IOpportunity[] = [
  {
    account: 'Northwind Traders',
    owner: 'Adele Vance',
    value: '$82K',
    stage: 'Negotiation',
  },
  {
    account: 'Contoso Retail',
    owner: 'Alex Wilber',
    value: '$64K',
    stage: 'Proposal',
  },
  {
    account: 'Fabrikam',
    owner: 'Megan Bowen',
    value: '$48K',
    stage: 'Discovery',
  },
  {
    account: 'Tailspin Toys',
    owner: 'Diego Siciliani',
    value: '$31K',
    stage: 'Proposal',
  },
];

const QUEUE_ITEMS: IQueueItem[] = [
  {
    title: 'Checkout timeout on EU region',
    owner: 'Reliability',
    age: '18m',
    priority: 'danger',
  },
  {
    title: 'Delayed shipment notifications',
    owner: 'Integrations',
    age: '1h',
    priority: 'warning',
  },
  {
    title: 'Search indexing drift',
    owner: 'Platform',
    age: '3h',
    priority: 'warning',
  },
  {
    title: 'New partner onboarding',
    owner: 'Customer Ops',
    age: '5h',
    priority: 'informative',
  },
];

const formatCompactCurrency = (value: number): string =>
  `$${value.toLocaleString()}K`;

const ChartFrame: React.FC<React.PropsWithChildren> = ({ children }) => (
  <Stack
    width="100%"
    height="100%"
    style={{ minHeight: 0, minWidth: 0 }}
    overflow="hidden"
  >
    {children}
  </Stack>
);

interface IMetricCardProps {
  value: string;
  label: string;
  delta: string;
  progress?: number;
  progressColor?: 'brand' | 'success' | 'warning' | 'error';
}

export const MetricCard: React.FC<IMetricCardProps> = ({
  value,
  label,
  delta,
  progress,
  progressColor = 'brand',
}) => (
  <Stack
    width="100%"
    height="100%"
    padding="s"
    gap="xs"
    justifyContent="space-between"
    style={{ minHeight: 0 }}
  >
    <Stack gap="xxs">
      <TypographyControl
        fontSize="xxl"
        fontWeight="bold"
        color={tokens.colorNeutralForeground1}
      >
        {value}
      </TypographyControl>
      <TypographyControl
        fontSize="xs"
        color={tokens.colorNeutralForeground3}
        wrap
      >
        {label}
      </TypographyControl>
    </Stack>
    {progress !== undefined ? (
      <ProgressBar value={progress} color={progressColor} thickness="medium" />
    ) : null}
    <TypographyControl
      fontSize="xs"
      fontWeight="semibold"
      color={tokens.colorPaletteGreenForeground1}
    >
      {delta}
    </TypographyControl>
  </Stack>
);

export const RevenueTrend: React.FC<{ theme: Theme }> = ({ theme }) => (
  <ChartFrame>
    <Stack
      direction="horizontal"
      justifyContent="space-between"
      gap="m"
      paddingLeft="m"
      paddingRight="m"
      paddingTop="s"
    >
      <Stack gap="xxs">
        <TypographyControl fontSize="xl" fontWeight="bold">
          $301K
        </TypographyControl>
        <TypographyControl
          fontSize="xs"
          color={tokens.colorNeutralForeground3}
        >
          June recognized revenue
        </TypographyControl>
      </Stack>
      <Badge appearance="tint" color="success">
        <TypographyControl fontSize="xs" fontWeight="semibold">
          +11.5%
        </TypographyControl>
      </Badge>
    </Stack>
    <Stack style={{ flex: '1 1 auto', minHeight: 0 }}>
      <AreaChart
        data={[
          { label: 'Revenue', data: REVENUE_DATA },
          { label: 'Target', data: TARGET_DATA },
        ]}
        getPrimary={(point) => point.period}
        getSecondary={(point) => point.value}
        theme={theme}
        paletteId={1}
        numberFormat={formatCompactCurrency}
      />
    </Stack>
  </ChartFrame>
);

export const AcquisitionMix: React.FC<{ theme: Theme }> = ({ theme }) => (
  <ChartFrame>
    <DoughnutChart
      data={[{ label: 'Pipeline', data: CHANNEL_DATA }]}
      getLabel={(point) => point.channel}
      getValue={(point) => point.value}
      title="Pipeline by source"
      showDataLabels
      theme={theme}
      paletteId={2}
    />
  </ChartFrame>
);

export const OperationsTrend: React.FC<{ theme: Theme }> = ({ theme }) => (
  <ChartFrame>
    <BarChart
      data={[
        {
          label: 'Opened',
          data: OPERATIONS_DATA.map((point) => ({
            period: point.week,
            value: point.opened,
          })),
        },
        {
          label: 'Resolved',
          data: OPERATIONS_DATA.map((point) => ({
            period: point.week,
            value: point.resolved,
          })),
        },
      ]}
      getPrimary={(point) => point.period}
      getSecondary={(point) => point.value}
      theme={theme}
      paletteId={4}
    />
  </ChartFrame>
);

export const OpportunityList: React.FC = () => (
  <Stack width="100%" height="100%" overflow="auto" padding="s">
    <Table aria-label="Priority opportunities" size="small">
      <TableHeader>
        <TableRow>
          <TableHeaderCell>
            <TypographyControl fontSize="xs" fontWeight="semibold">
              Account
            </TypographyControl>
          </TableHeaderCell>
          <TableHeaderCell>
            <TypographyControl fontSize="xs" fontWeight="semibold">
              Owner
            </TypographyControl>
          </TableHeaderCell>
          <TableHeaderCell>
            <TypographyControl fontSize="xs" fontWeight="semibold">
              Stage
            </TypographyControl>
          </TableHeaderCell>
          <TableHeaderCell>
            <TypographyControl fontSize="xs" fontWeight="semibold">
              Value
            </TypographyControl>
          </TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        {OPPORTUNITIES.map((opportunity) => (
          <TableRow key={opportunity.account}>
            <TableCell>
              <TypographyControl fontSize="xs" fontWeight="semibold" wrap>
                {opportunity.account}
              </TypographyControl>
            </TableCell>
            <TableCell>
              <TypographyControl fontSize="xs">
                {opportunity.owner}
              </TypographyControl>
            </TableCell>
            <TableCell>
              <Badge appearance="outline" color="informative">
                <TypographyControl fontSize="xs">
                  {opportunity.stage}
                </TypographyControl>
              </Badge>
            </TableCell>
            <TableCell>
              <TypographyControl fontSize="xs" fontWeight="semibold">
                {opportunity.value}
              </TypographyControl>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </Stack>
);

export const SupportQueue: React.FC = () => (
  <Stack
    width="100%"
    height="100%"
    direction="vertical"
    gap="xs"
    padding="s"
    overflow="auto"
  >
    {QUEUE_ITEMS.map((item) => (
      <Stack
        key={item.title}
        direction="horizontal"
        alignItems="center"
        justifyContent="space-between"
        gap="m"
        padding="s"
        style={{
          borderRadius: tokens.borderRadiusMedium,
          backgroundColor: tokens.colorNeutralBackground2,
        }}
      >
        <Stack gap="xxs" style={{ minWidth: 0, flex: '1 1 auto' }}>
          <TypographyControl fontSize="s" fontWeight="semibold" truncate>
            {item.title}
          </TypographyControl>
          <TypographyControl
            fontSize="xs"
            color={tokens.colorNeutralForeground3}
          >
            {item.owner}
          </TypographyControl>
        </Stack>
        <Badge appearance="tint" color={item.priority}>
          <TypographyControl fontSize="xs">{item.age}</TypographyControl>
        </Badge>
      </Stack>
    ))}
  </Stack>
);

export const TeamCapacity: React.FC = () => (
  <Stack
    width="100%"
    height="100%"
    gap="m"
    padding="m"
    justifyContent="center"
  >
    {[
      { name: 'Platform', value: 0.82, label: '18 of 22' },
      { name: 'Customer operations', value: 0.68, label: '15 of 22' },
      { name: 'Security', value: 0.91, label: '10 of 11' },
    ].map((team) => (
      <Stack key={team.name} gap="xxs">
        <Stack direction="horizontal" justifyContent="space-between" gap="m">
          <TypographyControl fontSize="xs" fontWeight="semibold">
            {team.name}
          </TypographyControl>
          <TypographyControl
            fontSize="xs"
            color={tokens.colorNeutralForeground3}
          >
            {team.label}
          </TypographyControl>
        </Stack>
        <ProgressBar
          value={team.value}
          color={team.value > 0.85 ? 'warning' : 'brand'}
          thickness="medium"
        />
      </Stack>
    ))}
  </Stack>
);
