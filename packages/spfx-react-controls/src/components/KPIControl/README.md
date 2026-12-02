# KPIControl

Cards that show a key performance indicator against its goal: the current value, progress to the
goal, and whether the KPI is on track. Use `KPICard` or `KPICardCompact` to render your own KPI
data; `Kpis`, `NoKpisCard`, and `KPICardSkeleton` cover a demo dashboard, the empty state, and loading.

## Features

- `KPICard` shows the title, description (in an info popover), goal rule, on-track badge, current
  value against the goal, a progress bar, and a footer with the goal, total, and percentage of total.
- `KPICardCompact` shows the same header, value, and progress bar without the footer.
- On track is `currentValue >= goal` by default, or `currentValue <= goal` with
  `EGoalMetric.LOWER_IS_BETTER`. The badge, progress bar, and glow turn green or red accordingly.
- `KPICardSkeleton` is a loading placeholder card.
- `NoKpisCard` is an empty-state card.
- Strings come from the library localization (`kpi` and `noKpis`).

## Usage

```tsx
import * as React from 'react';
import { EGoalMetric, KPICard, KPICardCompact, Stack, type IKpiCardData } from '@spteck/spfx-react-controls';

const kpis: IKpiCardData[] = [
  {
    identifier: 'sales-revenue',
    title: 'Sales revenue',
    currentValue: 125000,
    goal: 150000,
    totalItems: 200000,
    description: 'Revenue from product sales, service contracts, and subscriptions in Q3.',
    goalMetric: EGoalMetric.HIGHER_IS_BETTER,
  },
  {
    identifier: 'ticket-response-time',
    title: 'Ticket response time',
    currentValue: 1.8,
    goal: 2,
    totalItems: 5,
    description: 'Average first response time of the Contoso IT help desk, in hours.',
    goalMetric: EGoalMetric.LOWER_IS_BETTER,
  },
];

export const ServiceKpis: React.FC = () => (
  <Stack direction="horizontal" gap="l" wrap>
    {kpis.map((kpi) => (
      <KPICard key={kpi.identifier} dataCard={kpi} />
    ))}
    <KPICardCompact dataCard={kpis[0]} />
  </Stack>
);
```

Also available from the focused entry point `@spteck/spfx-react-controls/kpi-control`.

The card computes "progress to goal" as `currentValue / goal` and "% of total" as
`currentValue / totalItems`, so `goal` and `totalItems` should not be `0`.

### Loading and empty states

```tsx
import { KPICard, KPICardSkeleton, NoKpisCard, Stack } from '@spteck/spfx-react-controls';

<Stack direction="horizontal" gap="l" wrap>
  {isLoading ? (
    <KPICardSkeleton />
  ) : kpis.length === 0 ? (
    <NoKpisCard />
  ) : (
    kpis.map((kpi) => <KPICard key={kpi.identifier} dataCard={kpi} />)
  )}
</Stack>;
```

### Demo dashboard

```tsx
import { Kpis } from '@spteck/spfx-react-controls';

<Kpis compact />;
```

`Kpis` renders a fixed set of six built-in sample KPIs and does not accept data. Use it for demos;
render `KPICard` or `KPICardCompact` for real data.

## Props

### `KPICard` and `KPICardCompact`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `dataCard` | `IKpiCardData` | — | **Required.** KPI to display. |

### `Kpis`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `compact` | `boolean` | `false` | Renders the sample KPIs with `KPICardCompact` instead of `KPICard`. |
| `skeletonCount` | `number` | `3` | Number of skeleton cards for the loading state. The current implementation never enters the loading state. |

### `NoKpisCard`

No props. Shows the localized "No KPIs Configured" message and a **Configure KPIs** button. The
button opens `/sites/mock-site/Lists/Directory Status Config/AllItems.aspx` on the current host in
a new tab; the list URL is hard-coded in the current implementation.

### `KPICardSkeleton`

No props.

## Types

### `IKpiCardData`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `identifier` | `string` | — | **Required.** Unique KPI identifier; use it as the React `key`. |
| `currentValue` | `number` | — | **Required.** Current value of the KPI. |
| `goal` | `number` | — | **Required.** Goal or threshold value. |
| `totalItems` | `number` | — | **Required.** Total used for the "% of total" figure. |
| `description` | `string` | — | **Required.** Description shown in the info popover. Falls back to "No description available" when empty. |
| `title` | `string` | localized "KPI" | Card title, rendered in upper case. |
| `goalMetric` | `EGoalMetric` | — | Goal rule. When omitted, the card treats higher values as better. |

### `EGoalMetric`

| Value | Description |
| --- | --- |
| `LOWER_IS_BETTER` (`1`) | On track when `currentValue <= goal`. |
| `HIGHER_IS_BETTER` (`2`) | On track when `currentValue >= goal`. |
