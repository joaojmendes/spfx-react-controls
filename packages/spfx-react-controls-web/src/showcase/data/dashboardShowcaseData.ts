import React from 'react';
import type { Theme } from '@fluentui/react-components';
import type {
  IDashboardCard,
  IDashboardCardAction,
} from '@spteck/spfx-react-controls';
import {
  AcquisitionMix,
  MetricCard,
  OperationsTrend,
  OpportunityList,
  RevenueTrend,
  SupportQueue,
  TeamCapacity,
} from './DashboardCardContent';

export const DASHBOARD_SHOWCASE_DIMENSIONS = {
  minColumnWidth: 320,
  rowHeight: 360,
  gridGap: 16,
  maxSpanRows: 3,
} as const;

type DashboardAction = (
  action: string,
  cardId: string,
) => void;

const action = (
  type: string,
  name: string,
  icon: string,
  handleAction: DashboardAction,
): IDashboardCardAction => ({
  type,
  name,
  icon,
  onAction: (cardId) => {
    handleAction(type, cardId);
  },
});

export const createExecutiveDashboardCards = (
  theme: Theme,
  handleAction: DashboardAction,
): IDashboardCard[] => [
  {
    id: 'executive-revenue',
    cardTitle: 'Revenue trend',
    cardDescription: 'Recognized revenue vs target',
    cardIcon: 'mdi:chart-areaspline',
    defaultSpan: { spanCols: 2, spanRows: 2 },
    content: React.createElement(RevenueTrend, { theme }),
    actions: [
      action('refresh', 'Refresh revenue', 'mdi:refresh', handleAction),
      action('export', 'Export revenue', 'mdi:download', handleAction),
    ],
  },
  {
    id: 'executive-customers',
    cardTitle: 'Active customers',
    cardDescription: 'This month',
    cardIcon: 'mdi:account-multiple',
    defaultSpan: { spanCols: 1, spanRows: 1 },
    content: React.createElement(MetricCard, {
      value: '2,846',
      label: 'Active accounts',
      delta: '+8.4% vs May',
      progress: 0.86,
    }),
  },
  {
    id: 'executive-conversion',
    cardTitle: 'Conversion',
    cardDescription: 'Qualified pipeline',
    cardIcon: 'mdi:trending-up',
    defaultSpan: { spanCols: 1, spanRows: 1 },
    content: React.createElement(MetricCard, {
      value: '27.4%',
      label: 'Opportunity conversion',
      delta: '+2.1 pts this month',
      progress: 0.74,
      progressColor: 'success',
    }),
  },
  {
    id: 'executive-acquisition',
    cardTitle: 'Acquisition mix',
    cardDescription: 'Pipeline value by channel',
    cardIcon: 'mdi:chart-donut',
    defaultSpan: { spanCols: 1, spanRows: 2 },
    content: React.createElement(AcquisitionMix, { theme }),
  },
  {
    id: 'executive-opportunities',
    cardTitle: 'Priority opportunities',
    cardDescription: 'Largest open deals',
    cardIcon: 'mdi:format-list-bulleted',
    defaultSpan: { spanCols: 2, spanRows: 2 },
    content: React.createElement(OpportunityList),
    actions: [
      action('open', 'Open pipeline', 'mdi:open-in-new', handleAction),
      action('filter', 'Filter opportunities', 'mdi:filter', handleAction),
    ],
  },
];

export const createOperationsDashboardCards = (
  theme: Theme,
  handleAction: DashboardAction,
): IDashboardCard[] => [
  {
    id: 'operations-volume',
    cardTitle: 'Incident flow',
    cardDescription: 'Opened and resolved incidents by week',
    cardIcon: 'mdi:chart-bar',
    defaultSpan: { spanCols: 2, spanRows: 2 },
    content: React.createElement(OperationsTrend, { theme }),
    actions: [
      action('refresh', 'Refresh incidents', 'mdi:refresh', handleAction),
    ],
  },
  {
    id: 'operations-open',
    cardTitle: 'Open incidents',
    cardDescription: 'Current queue',
    cardIcon: 'mdi:alert-circle-outline',
    defaultSpan: { spanCols: 1, spanRows: 1 },
    content: React.createElement(MetricCard, {
      value: '19',
      label: 'Across all services',
      delta: '6 fewer than last week',
      progress: 0.63,
      progressColor: 'warning',
    }),
  },
  {
    id: 'operations-sla',
    cardTitle: 'SLA coverage',
    cardDescription: 'First-response target',
    cardIcon: 'mdi:clock-check-outline',
    defaultSpan: { spanCols: 1, spanRows: 1 },
    content: React.createElement(MetricCard, {
      value: '96.8%',
      label: 'Within 15 minutes',
      delta: '+1.7 pts this week',
      progress: 0.968,
      progressColor: 'success',
    }),
  },
  {
    id: 'operations-queue',
    cardTitle: 'Support queue',
    cardDescription: 'Highest-priority live work',
    cardIcon: 'mdi:headset',
    defaultSpan: { spanCols: 2, spanRows: 2 },
    content: React.createElement(SupportQueue),
    actions: [
      action('open', 'Open queue', 'mdi:open-in-new', handleAction),
    ],
  },
  {
    id: 'operations-capacity',
    cardTitle: 'Team capacity',
    cardDescription: 'Available coverage for the next shift',
    cardIcon: 'mdi:account-group',
    defaultSpan: { spanCols: 1, spanRows: 2 },
    content: React.createElement(TeamCapacity),
  },
];

export const dashboardCode = `import { Dashboard } from '@spteck/spfx-react-controls';
import type { IDashboardCard } from '@spteck/spfx-react-controls';

const cards: IDashboardCard[] = [
  {
    id: 'revenue',
    cardTitle: 'Revenue trend',
    cardDescription: 'Recognized revenue vs target',
    defaultSpan: { spanCols: 2, spanRows: 2 },
    content: <RevenueChart />,
  },
  {
    id: 'customers',
    cardTitle: 'Active customers',
    defaultSpan: { spanCols: 1, spanRows: 1 },
    content: <CustomerMetric />,
  },
  {
    id: 'opportunities',
    cardTitle: 'Priority opportunities',
    defaultSpan: { spanCols: 2, spanRows: 2 },
    content: <OpportunityTable />,
  },
];

<Dashboard
  cards={cards}
  containerWidth={containerWidth}
  minColumnWidth={320}
  rowHeight={360}
  gridGap={16}
  maxSpanRows={3}
  enableCache={false}
/>`;

export const dashboardStaticCode = `<Dashboard
  cards={operationsCards}
  containerWidth={containerWidth}
  minColumnWidth={320}
  rowHeight={360}
  gridGap={16}
  maxSpanRows={3}
  enableDragAndDrop={false}
  enableCache={false}
  // Deterministic row-major packing: explicit grid positions, no CSS "dense" flow.
  // Canonical spans (spanCols/spanRows) and card order stay authoritative;
  // viewport reflows are derived and never persisted.
  enableSmartPacking
/>`;
