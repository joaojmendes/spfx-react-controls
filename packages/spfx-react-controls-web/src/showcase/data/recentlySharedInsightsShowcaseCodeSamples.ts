export const recentlySharedInsightsCodeSamples = {
  basic: `import { RecentlySharedInsights } from '@spteck/spfx-react-controls';
import type { IRecentlySharedItem } from '@spteck/spfx-react-controls';

const items: IRecentlySharedItem[] = [
  {
    id: '1',
    title: 'Q3 Financial Report.xlsx',
    subtitle: 'Finance Team · SharePoint',
    iconUrl: 'https://cdn.example.com/icons/xlsx.svg',
    url: 'https://example.sharepoint.com/sites/Finance/Q3Report.xlsx',
    lastSharedDateTime: '2024-11-01T10:00:00Z',
    sharedBy: 'Alice Johnson',
  },
  // ...more items
];

<RecentlySharedInsights
  title="Recently shared with you"
  items={items}
  virtualizedHeight={420}
/>`,

  loading: `<RecentlySharedInsights
  isLoading
  skeletonCount={6}
  virtualizedHeight={420}
/>`,

  simulatedAsync: `import { RecentlySharedInsights } from '@spteck/spfx-react-controls';
import type { IRecentlySharedItem } from '@spteck/spfx-react-controls';

const [items, setItems] = React.useState<IRecentlySharedItem[]>([]);
const [loading, setLoading] = React.useState(true);

React.useEffect(() => {
  // Simulate fetching from Graph API
  const timer = setTimeout(() => {
    setItems(myMappedItems);
    setLoading(false);
  }, 2000);
  return () => clearTimeout(timer);
}, []);

<RecentlySharedInsights items={items} isLoading={loading} virtualizedHeight={420} />`,

  error: `<RecentlySharedInsights
  error="Failed to load shared items. Please try again."
  onRetry={() => void('Retry clicked')}
/>`,

  infiniteScroll: `import React from 'react';
import { RecentlySharedInsights } from '@spteck/spfx-react-controls';
import type { IRecentlySharedItem } from '@spteck/spfx-react-controls';

const PAGE_SIZE = 4;

const allItems: IRecentlySharedItem[] = fetchSharedItems();

const InfiniteSharedInsights: React.FC = () => {
  const [visibleCount, setVisibleCount] = React.useState(PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);

  const items = allItems.slice(0, visibleCount);
  const hasNextPage = visibleCount < allItems.length;

  const handleLoadMore = () => {
    if (isLoadingMore || !hasNextPage) return;

    setIsLoadingMore(true);
    window.setTimeout(() => {
      setVisibleCount((current) => Math.min(current + PAGE_SIZE, allItems.length));
      setIsLoadingMore(false);
    }, 500);
  };

  return (
    <RecentlySharedInsights
      title="Recently shared"
      items={items}
      hasNextPage={hasNextPage}
      isLoadingMore={isLoadingMore}
      onLoadMore={handleLoadMore}
      locale="pt-PT"
      timeZone="Europe/Lisbon"
      virtualizedHeight={420}
    />
  );
};`,

  graphIntegration: `import { RecentlySharedInsights } from '@spteck/spfx-react-controls';
import type { IRecentlySharedItem } from '@spteck/spfx-react-controls';

// Map Microsoft Graph sharedInsights to IRecentlySharedItem
function mapGraphSharedInsight(insight: any): IRecentlySharedItem {
  return {
    id: insight.id,
    title: insight.resourceVisualization?.title ?? insight.id,
    subtitle: [
      insight.resourceVisualization?.type,
      insight.resourceVisualization?.containerDisplayName,
    ]
      .filter(Boolean)
      .join(' · '),
    iconUrl: undefined, // resolve via your own file-type icon strategy if needed
    url:
      insight.resourceReference?.webUrl ??
      insight.resourceVisualization?.containerWebUrl,
    lastSharedDateTime: insight.lastShared?.sharedDateTime,
    sharedBy: insight.lastShared?.sharedBy?.displayName,
  };
}

// Usage
const mapped = graphResponse.value.map(mapGraphSharedInsight);
<RecentlySharedInsights items={mapped} locale="en-GB" />`,

  sharedWith: `import { RecentlySharedInsights } from '@spteck/spfx-react-controls';
import type { IRecentlySharedItem } from '@spteck/spfx-react-controls';

const items: IRecentlySharedItem[] = [
  {
    id: '1',
    title: 'Q3 Financial Report.xlsx',
    lastSharedDateTime: '2024-11-01T10:00:00Z',
    sharedBy: 'Alice Johnson',
    sharedWith: [
      { id: 'u1', displayName: 'Bob Smith' },
      { id: 'u2', displayName: 'Carol White' },
      { id: 'u3', displayName: 'David Brown' },
    ],
  },
];

// Default: Fluent UI AvatarGroup with initials, max 5 inline
<RecentlySharedInsights items={items} />

// Customise how many avatars show before the overflow badge
<RecentlySharedInsights items={items} maxAvatars={3} />`,

  customRenderAvatar: `import { RecentlySharedInsights } from '@spteck/spfx-react-controls';
import type { IRecentlySharedUser } from '@spteck/spfx-react-controls';
import { Tooltip, Avatar } from '@fluentui/react-components';

// Pass your own render function – return any ReactNode per user
<RecentlySharedInsights
  items={items}
  renderAvatar={(user: IRecentlySharedUser, index: number) => (
    <Tooltip key={user.id ?? index} content={user.displayName} relationship="label">
      <Avatar
        name={user.displayName}
        image={user.imageUrl ? { src: user.imageUrl } : undefined}
        size={20}
        style={{ cursor: 'pointer' }}
        onClick={() => openUserProfile(user.id)}
      />
    </Tooltip>
  )}
/>`,
};
