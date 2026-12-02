import React, { useCallback, useState } from 'react';
import { Button } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { Stack, RecentlyUsedInsights } from '@spteck/spfx-react-controls';
import { recentlyUsedInsightsProps } from '../../data/componentProps';
import {
  recentlyUsedBasicCode,
  recentlyUsedLoadingCode,
  recentlyUsedErrorCode,
  recentlyUsedEmptyCode,
  recentlyUsedItemClickCode,
  recentlyUsedGraphCode,
  recentlyUsedInfiniteScrollCode,
  recentlyUsedSharePointCode,
} from '../../data/recentlyUsedInsightsShowcaseCodeSamples';
import { SAMPLE_RECENTLY_USED } from '../../data/recentlyUsedInsightsShowcaseData';
import { usePaginatedShowcaseItems } from '../../components/usePaginatedShowcaseItems';

export const RecentlyUsedInsightsShowcase: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [showLoaded, setShowLoaded] = useState(false);
  const pagedItems = usePaginatedShowcaseItems(SAMPLE_RECENTLY_USED, 4);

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
        title="RecentlyUsedInsights"
        description="Displays recently opened items in a virtualized single-column DetailsList. The control can infer file-type icons from item metadata, format access dates by locale/time zone, and progressively load more rows."
      />

      <ShowcaseSection
        title="Loaded State"
        description="The sample data intentionally mixes type, MIME, and resource metadata so the control can infer icons without requiring explicit iconUrl values."
        code={recentlyUsedBasicCode}
        properties={recentlyUsedInsightsProps}
      >
        <Stack style={{ width: '100%', height: 480 }}>
          <RecentlyUsedInsights
            title="Recently opened"
            items={SAMPLE_RECENTLY_USED}
            virtualizedHeight={420}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Loading State"
        description="Pass isLoading while the first page is loading to render the built-in skeleton layout."
        code={recentlyUsedLoadingCode}
      >
        <Stack style={{ width: '100%', height: 480 }}>
          <RecentlyUsedInsights isLoading skeletonCount={6} virtualizedHeight={420} />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Simulated Async Load"
        description="This demo mirrors an initial network request by swapping the empty state for skeleton rows before the data arrives."
        code={recentlyUsedBasicCode}
      >
        <Stack direction="vertical" gap="m" style={{ width: '100%', height: 520 }}>
          <Button
            appearance="secondary"
            onClick={handleSimulateLoad}
            disabled={isLoading}
          >
            {isLoading ? 'Loading...' : 'Simulate Fetch'}
          </Button>
          <RecentlyUsedInsights
            items={showLoaded ? SAMPLE_RECENTLY_USED : []}
            isLoading={isLoading}
            virtualizedHeight={420}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Error State"
        description="Provide an error message and optional retry callback to replace the list with the built-in error surface."
        code={recentlyUsedErrorCode}
      >
        <Stack style={{ width: '100%', maxWidth: 640 }}>
          <RecentlyUsedInsights
            error="Failed to load recently used items. You may not have the required permissions."
            onRetry={() => alert('Retry clicked')}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Empty State"
        description="When items is empty and the control is idle, it shows the friendly empty-state treatment."
        code={recentlyUsedEmptyCode}
      >
        <Stack style={{ width: '100%', maxWidth: 640 }}>
          <RecentlyUsedInsights items={[]} />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Custom Empty Message"
        description="Use noItemsMessage to tailor the empty-state copy for your product or workload."
        code={recentlyUsedEmptyCode}
      >
        <Stack style={{ width: '100%', maxWidth: 640 }}>
          <RecentlyUsedInsights
            items={[]}
            noItemsMessage="You haven't opened any files recently."
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Item Click Handler"
        description="Use onItemClick when rows should open a custom preview, details panel, or telemetry flow."
        code={recentlyUsedItemClickCode}
      >
        <Stack style={{ width: '100%', height: 480 }}>
          <RecentlyUsedInsights
            items={SAMPLE_RECENTLY_USED.slice(0, 4)}
            onItemClick={(item) => alert(`Clicked: ${item.title}`)}
            virtualizedHeight={320}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Infinite Scroll And Localized Dates"
        description="Pair the paging props with locale and timeZone to build a tenant-aware recent-files experience that can keep loading as the user scrolls."
        code={recentlyUsedInfiniteScrollCode}
      >
        <Stack direction="vertical" gap="m" style={{ width: '100%', height: 560 }}>
          <Button appearance="subtle" onClick={pagedItems.reset}>
            Reset list
          </Button>
          <RecentlyUsedInsights
            title="Recently opened"
            items={pagedItems.items}
            hasNextPage={pagedItems.hasNextPage}
            isLoadingMore={pagedItems.isLoadingMore}
            onLoadMore={pagedItems.loadMore}
            locale="pt-PT"
            timeZone="Europe/Lisbon"
            virtualizedHeight={420}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Microsoft Graph Integration"
        description="Map Graph /me/insights/used responses directly into IRecentlyUsedItem and pass through the rich resource metadata for icon inference."
        code={recentlyUsedGraphCode}
      >
        <Stack style={{ width: '100%', height: 400 }}>
          <RecentlyUsedInsights
            items={SAMPLE_RECENTLY_USED.slice(0, 4)}
            virtualizedHeight={320}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="SharePoint Search Integration"
        description="The same control also works with SharePoint Search results once they are normalized into IRecentlyUsedItem."
        code={recentlyUsedSharePointCode}
      >
        <Stack style={{ width: '100%', height: 400 }}>
          <RecentlyUsedInsights
            items={SAMPLE_RECENTLY_USED.slice(0, 4)}
            virtualizedHeight={320}
          />
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};
