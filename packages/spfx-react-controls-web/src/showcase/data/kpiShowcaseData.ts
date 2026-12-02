/*     KPI Showcase — Data & Code Samples     */

import { EGoalMetric } from '@spteck/spfx-react-controls';
import type { IKpiCardData } from '@spteck/spfx-react-controls';

/*     Sample KPI data     */

export const sampleKpi: IKpiCardData = {
  identifier: 'demo-1',
  title: 'Sales Revenue',
  currentValue: 125000,
  goal: 150000,
  totalItems: 200000,
  description:
    'Total revenue from product sales, service contracts, and recurring subscriptions across all business units.',
  goalMetric: EGoalMetric.HIGHER_IS_BETTER,
};

export const sampleKpiOnTrack: IKpiCardData = {
  identifier: 'demo-2',
  title: 'Customer Satisfaction',
  currentValue: 92,
  goal: 90,
  totalItems: 100,
  description: 'Customer satisfaction score percentage based on quarterly surveys.',
  goalMetric: EGoalMetric.HIGHER_IS_BETTER,
};

export const sampleKpiLowerBetter: IKpiCardData = {
  identifier: 'demo-3',
  title: 'Response Time',
  currentValue: 1.8,
  goal: 2,
  totalItems: 5,
  description: 'Average response time in hours. Lower values indicate better performance.',
  goalMetric: EGoalMetric.LOWER_IS_BETTER,
};

export const sampleKpiOffTrack: IKpiCardData = {
  identifier: 'demo-4',
  title: 'New Customers',
  currentValue: 45,
  goal: 200,
  totalItems: 250,
  description: 'New customer acquisitions this quarter.',
  goalMetric: EGoalMetric.HIGHER_IS_BETTER,
};

/*     Code Samples     */

export const kpisDefaultCode = `import { Kpis } from '@spteck/spfx-react-controls';

// Renders a full KPI dashboard with built-in mock data
<Kpis />`;

export const kpisCompactCode = `import { Kpis } from '@spteck/spfx-react-controls';

// Compact mode renders smaller KPI cards
<Kpis compact />`;

export const kpiCardCode = `import { KPICard, EGoalMetric, Stack } from '@spteck/spfx-react-controls';
import type { IKpiCardData } from '@spteck/spfx-react-controls';

const salesKpi: IKpiCardData = {
  identifier: 'demo-1',
  title: 'Sales Revenue',
  currentValue: 125000,
  goal: 150000,
  totalItems: 200000,
  description: 'Total revenue from product sales, service contracts, and recurring subscriptions across all business units.',
  goalMetric: EGoalMetric.HIGHER_IS_BETTER,
};

const satisfactionKpi: IKpiCardData = {
  identifier: 'demo-2',
  title: 'Customer Satisfaction',
  currentValue: 92,
  goal: 90,
  totalItems: 100,
  description: 'Customer satisfaction score percentage based on quarterly surveys.',
  goalMetric: EGoalMetric.HIGHER_IS_BETTER,
};

<Stack gap="l" direction="horizontal" wrap>
  <KPICard dataCard={salesKpi} />
  <KPICard dataCard={satisfactionKpi} />
</Stack>`;

export const kpiCardCompactCode = `import { KPICardCompact, EGoalMetric, Stack } from '@spteck/spfx-react-controls';
import type { IKpiCardData } from '@spteck/spfx-react-controls';

const salesKpi: IKpiCardData = {
  identifier: 'demo-1',
  title: 'Sales Revenue',
  currentValue: 125000,
  goal: 150000,
  totalItems: 200000,
  description: 'Total revenue from product sales, service contracts, and recurring subscriptions across all business units.',
  goalMetric: EGoalMetric.HIGHER_IS_BETTER,
};

const satisfactionKpi: IKpiCardData = {
  identifier: 'demo-2',
  title: 'Customer Satisfaction',
  currentValue: 92,
  goal: 90,
  totalItems: 100,
  description: 'Customer satisfaction score percentage based on quarterly surveys.',
  goalMetric: EGoalMetric.HIGHER_IS_BETTER,
};

const responseKpi: IKpiCardData = {
  identifier: 'demo-3',
  title: 'Response Time',
  currentValue: 1.8,
  goal: 2,
  totalItems: 5,
  description: 'Average response time in hours. Lower values indicate better performance.',
  goalMetric: EGoalMetric.LOWER_IS_BETTER,
};

const customersKpi: IKpiCardData = {
  identifier: 'demo-4',
  title: 'New Customers',
  currentValue: 45,
  goal: 200,
  totalItems: 250,
  description: 'New customer acquisitions this quarter.',
  goalMetric: EGoalMetric.HIGHER_IS_BETTER,
};

<Stack gap="l" direction="horizontal" wrap>
  <KPICardCompact dataCard={salesKpi} />
  <KPICardCompact dataCard={satisfactionKpi} />
  <KPICardCompact dataCard={responseKpi} />
  <KPICardCompact dataCard={customersKpi} />
</Stack>`;

export const noKpisCode = `import { NoKpisCard } from '@spteck/spfx-react-controls';

<NoKpisCard />`;


export const skeletonCode = `import { KPICardSkeleton, Stack } from '@spteck/spfx-react-controls';

<Stack gap="l" direction="horizontal" wrap>
  <KPICardSkeleton />
  <KPICardSkeleton />
  <KPICardSkeleton />
</Stack>`;

export const goalMetricCode = `import { KPICard, EGoalMetric, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';
import type { IKpiCardData } from '@spteck/spfx-react-controls';

const onTrackHigher: IKpiCardData = {
  identifier: 'demo-2',
  title: 'Customer Satisfaction',
  currentValue: 92,
  goal: 90,
  totalItems: 100,
  description: 'Customer satisfaction score percentage based on quarterly surveys.',
  goalMetric: EGoalMetric.HIGHER_IS_BETTER,
};

const onTrackLower: IKpiCardData = {
  identifier: 'demo-3',
  title: 'Response Time',
  currentValue: 1.8,
  goal: 2,
  totalItems: 5,
  description: 'Average response time in hours. Lower values indicate better performance.',
  goalMetric: EGoalMetric.LOWER_IS_BETTER,
};

const offTrack: IKpiCardData = {
  identifier: 'demo-4',
  title: 'New Customers',
  currentValue: 45,
  goal: 200,
  totalItems: 250,
  description: 'New customer acquisitions this quarter.',
  goalMetric: EGoalMetric.HIGHER_IS_BETTER,
};

<Stack gap="l" direction="horizontal" wrap>
  <div>
    <TypographyControl fontWeight="semibold" block style={{ marginBottom: 8 }} color={tokens.colorNeutralForeground1}>
      Higher is Better (On Track)
    </TypographyControl>
    <KPICard dataCard={onTrackHigher} />
  </div>
  <div>
    <TypographyControl fontWeight="semibold" block style={{ marginBottom: 8 }} color={tokens.colorNeutralForeground1}>
      Lower is Better (On Track)
    </TypographyControl>
    <KPICard dataCard={onTrackLower} />
  </div>
  <div>
    <TypographyControl fontWeight="semibold" block style={{ marginBottom: 8 }} color={tokens.colorNeutralForeground1}>
      Off Track
    </TypographyControl>
    <KPICard dataCard={offTrack} />
  </div>
</Stack>`;

export const kpiSpfxCode = `
import {
  SPFxControlsProvider,
  LocalizationProvider,
  DefaultLocalizationProvider,
  Stack,
  Kpis,
  KPICard,
  KPICardCompact,
  EGoalMetric,
} from '@spteck/spfx-react-controls';

export default class KpiWebPart extends BaseClientSideWebPart<{}> {
  public render(): void {
    const appContext = this.context;
    const locale = DefaultLocalizationProvider.detectLocaleFromCulture(
      this.context.pageContext.cultureInfo
    );

    // Fetch KPI data from a SharePoint list via Graph
    const listItems = await appContext.graphClient.get(
      \`/sites/\${siteId}/lists/\${listId}/items?$expand=fields\`
    );

    const kpis = listItems.value.map(item => ({
      identifier: item.id,
      title: item.fields.Title,
      currentValue: item.fields.CurrentValue,
      goal: item.fields.Goal,
      totalItems: item.fields.TotalItems,
      description: item.fields.Description,
      goalMetric: EGoalMetric.HIGHER_IS_BETTER,
    }));

    const element = (
      <SPFxControlsProvider context={appContext}>
        <LocalizationProvider locale={locale}>
          <Stack direction="horizontal" gap="l" wrap>
            {kpis.map(kpi => <KPICard key={kpi.identifier} dataCard={kpi} />)}
          </Stack>
        </LocalizationProvider>
      </SPFxControlsProvider>
    );

    ReactDom.render(element, this.domElement);
  }
}`;
