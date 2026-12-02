import React from "react";
import { tokens, Badge, Divider } from "@fluentui/react-components";
import { PageHeader } from "../../components/PageHeader";
import { ShowcaseSection } from "../../components/ShowcaseSection";
import { kpisProps, kpiCardProps } from "../../data/componentProps";
import { ErrorBoundary } from "../../components/ErrorBoundary";
import { Stack, TypographyControl } from "@spteck/spfx-react-controls";
import {
  Kpis,
  KPICard,
  KPICardCompact,
  NoKpisCard,
  KPICardSkeleton,
} from "@spteck/spfx-react-controls";
import {
  sampleKpi,
  sampleKpiOnTrack,
  sampleKpiLowerBetter,
  sampleKpiOffTrack,
  kpisDefaultCode,
  kpisCompactCode,
  kpiCardCode,
  kpiCardCompactCode,
  noKpisCode,
  skeletonCode,
  goalMetricCode,
} from '../../data/kpiShowcaseData';

/* ───────── Component ───────── */

export const KPIShowcase: React.FC = () => {

  return (
    <div>
      <PageHeader
        title="KPI Control"
        description="Key Performance Indicator cards for tracking metrics, goals, and progress. Supports full and compact modes, goal metric types, loading skeletons, and an empty state."
      />

      <Stack gap="xl" direction="vertical" padding="l">
        {/* ────── Kpis Container (Default) ────── */}
        <ErrorBoundary>
          <ShowcaseSection
            title="KPI Dashboard (Default)"
            description="The Kpis container component renders a full KPI dashboard with built-in sample data. Each card shows progress toward a goal with visual indicators."
            code={kpisDefaultCode}
            properties={kpisProps}
          >
            <Kpis />
          </ShowcaseSection>
        </ErrorBoundary>

        {/* ────── Kpis Container (Compact) ────── */}
        <ErrorBoundary>
          <ShowcaseSection
            title="KPI Dashboard (Compact)"
            description="Pass compact={true} to render smaller, more condensed KPI cards suitable for sidebars or dense layouts."
            code={kpisCompactCode}
            properties={kpisProps}
          >
            <Kpis compact />
          </ShowcaseSection>
        </ErrorBoundary>

        {/* ────── Individual KPI Card ────── */}
        <ErrorBoundary>
          <ShowcaseSection
            title="Individual KPI Card"
            description="Use KPICard directly to render a single KPI with full detail including progress bar, goal tracking, and description."
            code={kpiCardCode}
            properties={kpiCardProps}
          >
            <Stack gap="l" direction="horizontal" wrap>
              <KPICard dataCard={sampleKpi} />
              <KPICard dataCard={sampleKpiOnTrack} />
            </Stack>
          </ShowcaseSection>
        </ErrorBoundary>

        {/* ────── Goal Metric Types ────── */}
        <ErrorBoundary>
          <ShowcaseSection
            title="Goal Metric Types"
            description="KPI cards support two goal metric modes: HIGHER_IS_BETTER (on-track when value ≥ goal) and LOWER_IS_BETTER (on-track when value ≤ goal). The card automatically adjusts its status indicator."
            code={goalMetricCode}
            properties={kpiCardProps}
          >
            <Stack gap="l" direction="horizontal" wrap>
              <div>
                <TypographyControl
                  fontWeight="semibold"
                  block
                  style={{
                    marginBottom: 8,
                  }}
                  color={tokens.colorNeutralForeground1}
                >
                  Higher is Better (On Track)
                </TypographyControl>
                <KPICard dataCard={sampleKpiOnTrack} />
              </div>
              <div>
                <TypographyControl
                  fontWeight="semibold"
                  block
                  style={{
                    marginBottom: 8,
                  }}
                  color={tokens.colorNeutralForeground1}
                >
                  Lower is Better (On Track)
                </TypographyControl>
                <KPICard dataCard={sampleKpiLowerBetter} />
              </div>
              <div>
                <TypographyControl
                  fontWeight="semibold"
                  block
                  style={{
                    marginBottom: 8,
                  }}
                  color={tokens.colorNeutralForeground1}
                >
                  Off Track
                </TypographyControl>
                <KPICard dataCard={sampleKpiOffTrack} />
              </div>
            </Stack>
          </ShowcaseSection>
        </ErrorBoundary>

        {/* ────── Compact Card ────── */}
        <ErrorBoundary>
          <ShowcaseSection
            title="Compact KPI Card"
            description="KPICardCompact provides a condensed view of a single KPI, ideal for dashboards with many metrics."
            code={kpiCardCompactCode}
            properties={kpiCardProps}
          >
            <Stack gap="l" direction="horizontal" wrap>
              <KPICardCompact dataCard={sampleKpi} />
              <KPICardCompact dataCard={sampleKpiOnTrack} />
              <KPICardCompact dataCard={sampleKpiLowerBetter} />
              <KPICardCompact dataCard={sampleKpiOffTrack} />
            </Stack>
          </ShowcaseSection>
        </ErrorBoundary>

        {/* ────── Empty State ────── */}
        <ErrorBoundary>
          <ShowcaseSection
            title="No KPIs Configured"
            description="The NoKpisCard shows an empty state when no KPIs are available, with a prompt to configure them."
            code={noKpisCode}
          >
            <NoKpisCard />
          </ShowcaseSection>
        </ErrorBoundary>

        {/* ────── Loading Skeleton ────── */}
        <ErrorBoundary>
          <ShowcaseSection
            title="Loading Skeleton"
            description="KPICardSkeleton provides a loading placeholder while KPI data is being fetched."
            code={skeletonCode}
          >
            <Stack gap="l" direction="horizontal" wrap>
              <KPICardSkeleton />
              <KPICardSkeleton />
              <KPICardSkeleton />
            </Stack>
          </ShowcaseSection>
        </ErrorBoundary>

      </Stack>
    </div>
  );
};
