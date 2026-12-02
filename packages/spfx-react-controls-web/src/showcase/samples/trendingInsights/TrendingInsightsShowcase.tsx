import React, { useCallback, useState } from 'react';
import { Button } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { Stack, TrendingInsights } from '@spteck/spfx-react-controls';
import { trendingInsightsProps } from '../../data/componentProps';
import { trendingInsightsCodeSamples } from '../../data/trendingInsightsShowcaseCodeSamples';
import { trendingInsightsSampleData } from '../../data/trendingInsightsShowcaseData';
import { usePaginatedShowcaseItems } from '../../components/usePaginatedShowcaseItems';

export const TrendingInsightsShowcase: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [showLoaded, setShowLoaded] = useState(false);
  const pagedInsights = usePaginatedShowcaseItems(trendingInsightsSampleData, 3);

  const handleSimulateLoad = useCallback(() => {
    setIsLoading(true);
    setShowLoaded(false);
    window.setTimeout(() => {
      setIsLoading(false);
      setShowLoaded(true);
    }, 1800);
  }, []);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="TrendingInsights"
        description="Displays trending documents and resources in a single-column virtualized DetailsList. Supports skeleton loading, retry/error states, infinite scroll, and optional trending score labels."
      />

      <ShowcaseSection
        title="Loaded State"
        description="Rows show the file icon, title, and secondary metadata inside a virtualized list. Use title when you want the control to render its own section heading."
        code={trendingInsightsCodeSamples.basic}
        properties={trendingInsightsProps}
      >
        <Stack style={{ width: '100%', height: 480 }}>
          <TrendingInsights
            title="Trending this week"
            items={trendingInsightsSampleData}
            virtualizedHeight={420}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Loading State"
        description="Pass isLoading while the first page is being fetched. The control renders its built-in skeleton layout inside the virtualized container."
        code={trendingInsightsCodeSamples.loading}
      >
        <Stack style={{ width: '100%', height: 480 }}>
          <TrendingInsights isLoading skeletonCount={6} virtualizedHeight={420} />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Simulated Async Load"
        description="This example mimics an initial fetch. The button swaps the empty container for the skeleton state and then hydrates the list."
        code={trendingInsightsCodeSamples.simulatedAsync}
      >
        <Stack direction="vertical" gap="m" style={{ width: '100%', height: 520 }}>
          <Button
            appearance="secondary"
            onClick={handleSimulateLoad}
            disabled={isLoading}
          >
            {isLoading ? 'Loading...' : 'Simulate Fetch'}
          </Button>
          <TrendingInsights
            items={showLoaded ? trendingInsightsSampleData : []}
            isLoading={isLoading}
            virtualizedHeight={420}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Error State"
        description="Provide an error string to replace the list with the info-style message surface and optional retry action."
        code={trendingInsightsCodeSamples.error}
      >
        <Stack style={{ width: '100%', maxWidth: 640 }}>
          <TrendingInsights
            error="Trending insights require additional permissions. Please contact your administrator."
            onRetry={() => alert('Retry clicked')}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Empty State"
        description="When items is an empty array and loading is false, the grid falls back to a friendly empty message."
        code={trendingInsightsCodeSamples.basic}
      >
        <Stack style={{ width: '100%', maxWidth: 640 }}>
          <TrendingInsights items={[]} />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Custom Empty Message"
        description="Override the default empty-state copy with noItemsMessage."
        code={trendingInsightsCodeSamples.basic}
      >
        <Stack style={{ width: '100%', maxWidth: 640 }}>
          <TrendingInsights
            items={[]}
            noItemsMessage="Nothing is trending for you right now."
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Item Click Handler"
        description="Use onItemClick when the row should drive custom navigation or open a preview surface instead of the built-in url behavior."
        code={trendingInsightsCodeSamples.basic}
      >
        <Stack style={{ width: '100%', height: 480 }}>
          <TrendingInsights
            items={trendingInsightsSampleData.slice(0, 4)}
            onItemClick={(item) => alert(`Clicked: ${item.title}`)}
            virtualizedHeight={320}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Infinite Scroll"
        description="Combine hasNextPage, onLoadMore, isLoadingMore, and virtualizedHeight to turn the list into a paged scroller. Use Reset to replay the loading sequence."
        code={trendingInsightsCodeSamples.infiniteScroll}
      >
        <Stack direction="vertical" gap="m" style={{ width: '100%', height: 560 }}>
          <Button appearance="subtle" onClick={pagedInsights.reset}>
            Reset list
          </Button>
          <TrendingInsights
            title="Trending across the tenant"
            items={pagedInsights.items}
            hasNextPage={pagedInsights.hasNextPage}
            isLoadingMore={pagedInsights.isLoadingMore}
            onLoadMore={pagedInsights.loadMore}
            virtualizedHeight={420}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="With Trending Score"
        description="Set showTrendingScore to display each item's numeric weight under the secondary metadata."
        code={trendingInsightsCodeSamples.withTrendingScore}
        properties={trendingInsightsProps}
      >
        <Stack style={{ width: '100%', height: 480 }}>
          <TrendingInsights
            items={trendingInsightsSampleData}
            showTrendingScore
            virtualizedHeight={420}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Microsoft Graph Integration"
        description="Map the Graph /me/insights/trending payload to ITrendingItem before passing it to the control."
        code={trendingInsightsCodeSamples.graphIntegration}
      >
        <Stack style={{ width: '100%', height: 400 }}>
          <TrendingInsights
            items={trendingInsightsSampleData.slice(0, 4)}
            virtualizedHeight={320}
          />
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};
