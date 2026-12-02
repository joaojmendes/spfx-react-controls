import React, { useCallback, useState } from 'react';
import { Avatar, Button, Tooltip } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import {
  Stack,
  RecentlySharedInsights,
  type IRecentlySharedUser,
} from '@spteck/spfx-react-controls';
import { recentlySharedInsightsProps } from '../../data/componentProps';
import { recentlySharedInsightsCodeSamples } from '../../data/recentlySharedInsightsShowcaseCodeSamples';
import { recentlySharedInsightsSampleData } from '../../data/recentlySharedInsightsShowcaseData';
import { usePaginatedShowcaseItems } from '../../components/usePaginatedShowcaseItems';

export const RecentlySharedInsightsShowcase: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [showLoaded, setShowLoaded] = useState(false);
  const pagedItems = usePaginatedShowcaseItems(recentlySharedInsightsSampleData, 4);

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
        title="RecentlySharedInsights"
        description="Displays recently shared items in a virtualized DetailsList with localized share dates and optional avatar rendering. The control supports retry/error states, empty states, infinite scroll, and Fluent UI avatar groups."
      />

      <ShowcaseSection
        title="Loaded State"
        description="Rows show the title, subtitle, localized shared date, and shared-by metadata. Add sharedWith to render avatar groups beneath the text block."
        code={recentlySharedInsightsCodeSamples.basic}
        properties={recentlySharedInsightsProps}
      >
        <Stack style={{ width: '100%', height: 480 }}>
          <RecentlySharedInsights
            title="Recently shared with you"
            items={recentlySharedInsightsSampleData}
            virtualizedHeight={420}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Loading State"
        description="Pass isLoading while the first page is being fetched to render the built-in skeleton rows."
        code={recentlySharedInsightsCodeSamples.loading}
      >
        <Stack style={{ width: '100%', height: 480 }}>
          <RecentlySharedInsights isLoading skeletonCount={6} virtualizedHeight={420} />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Simulated Async Load"
        description="The button below swaps the list for the loading skeleton and then rehydrates it to mimic a network round-trip."
        code={recentlySharedInsightsCodeSamples.simulatedAsync}
      >
        <Stack direction="vertical" gap="m" style={{ width: '100%', height: 520 }}>
          <Button
            appearance="secondary"
            onClick={handleSimulateLoad}
            disabled={isLoading}
          >
            {isLoading ? 'Loading...' : 'Simulate Fetch'}
          </Button>
          <RecentlySharedInsights
            items={showLoaded ? recentlySharedInsightsSampleData : []}
            isLoading={isLoading}
            virtualizedHeight={420}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Error State"
        description="Provide an error message and retry action to replace the list with the control's error surface."
        code={recentlySharedInsightsCodeSamples.error}
      >
        <Stack style={{ width: '100%', maxWidth: 640 }}>
          <RecentlySharedInsights
            error="Failed to load recently shared items. You may not have the required permissions."
            onRetry={() => alert('Retry clicked')}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Empty State"
        description="When no items are available, the control displays its built-in empty-state treatment."
        code={recentlySharedInsightsCodeSamples.basic}
      >
        <Stack style={{ width: '100%', maxWidth: 640 }}>
          <RecentlySharedInsights items={[]} />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Custom Empty Message"
        description="Override the default copy with noItemsMessage."
        code={recentlySharedInsightsCodeSamples.basic}
      >
        <Stack style={{ width: '100%', maxWidth: 640 }}>
          <RecentlySharedInsights
            items={[]}
            noItemsMessage="No files have been shared with you recently."
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Item Click Handler"
        description="Use onItemClick when rows should open a custom experience instead of the built-in url behavior."
        code={recentlySharedInsightsCodeSamples.basic}
      >
        <Stack style={{ width: '100%', height: 480 }}>
          <RecentlySharedInsights
            items={recentlySharedInsightsSampleData.slice(0, 4)}
            onItemClick={(item) => alert(`Clicked: ${item.title}`)}
            virtualizedHeight={320}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Infinite Scroll And Localized Dates"
        description="Use the paging props with locale and timeZone to build a list that keeps loading as the user scrolls while formatting dates for a specific audience."
        code={recentlySharedInsightsCodeSamples.infiniteScroll}
      >
        <Stack direction="vertical" gap="m" style={{ width: '100%', height: 560 }}>
          <Button appearance="subtle" onClick={pagedItems.reset}>
            Reset list
          </Button>
          <RecentlySharedInsights
            title="Recently shared"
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
        description="Map Graph shared insights into IRecentlySharedItem before passing them to the control."
        code={recentlySharedInsightsCodeSamples.graphIntegration}
      >
        <Stack style={{ width: '100%', height: 400 }}>
          <RecentlySharedInsights
            items={recentlySharedInsightsSampleData.slice(0, 4)}
            virtualizedHeight={320}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Shared With (AvatarGroup)"
        description="Populate sharedWith to render the default Fluent UI AvatarGroup beneath each row's metadata."
        code={recentlySharedInsightsCodeSamples.sharedWith}
        properties={recentlySharedInsightsProps}
      >
        <Stack style={{ width: '100%', height: 480 }}>
          <RecentlySharedInsights
            items={recentlySharedInsightsSampleData}
            maxAvatars={3}
            virtualizedHeight={420}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Custom Avatar Renderer"
        description="Pass renderAvatar to replace the default AvatarGroupItem with your own component."
        code={recentlySharedInsightsCodeSamples.customRenderAvatar}
      >
        <Stack style={{ width: '100%', height: 480 }}>
          <RecentlySharedInsights
            items={recentlySharedInsightsSampleData}
            virtualizedHeight={420}
            renderAvatar={(user: IRecentlySharedUser, index: number) => (
              <Tooltip key={user.id ?? index} content={user.displayName} relationship="label">
                <Avatar
                  name={user.displayName}
                  image={user.imageUrl ? { src: user.imageUrl } : undefined}
                  size={20}
                  style={{ cursor: 'pointer' }}
                />
              </Tooltip>
            )}
          />
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};
