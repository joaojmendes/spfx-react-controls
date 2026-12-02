export const recentlyUsedBasicCode = `
import React, { useState, useEffect } from 'react';
import { RecentlyUsedInsights } from '@spteck/spfx-react-controls';
import type { IRecentlyUsedItem } from '@spteck/spfx-react-controls';

export const RecentlyUsedDemo: React.FC = () => {
  const [items, setItems] = useState<IRecentlyUsedItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    // Replace with your own data-fetching logic (Graph, REST, etc.)
    fetchRecentItems()
      .then(setItems)
      .catch(() => setError('Failed to load recent items.'))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <RecentlyUsedInsights
      title="Recently opened"
      items={items}
      isLoading={isLoading}
      error={error}
      onRetry={() => fetchRecentItems().then(setItems)}
      virtualizedHeight={420}
    />
  );
};
`.trim();

export const recentlyUsedLoadingCode = `
import { RecentlyUsedInsights } from '@spteck/spfx-react-controls';

// Show skeleton while data is being fetched
<RecentlyUsedInsights
  isLoading
  skeletonCount={6}
  virtualizedHeight={420}
/>
`.trim();

export const recentlyUsedErrorCode = `
import { RecentlyUsedInsights } from '@spteck/spfx-react-controls';

<RecentlyUsedInsights
  error="Failed to load recently used items. Please check your connection."
  onRetry={() => refetch()}
/>
`.trim();

export const recentlyUsedEmptyCode = `
import { RecentlyUsedInsights } from '@spteck/spfx-react-controls';

// No items, no loading, no error — renders built-in empty state
<RecentlyUsedInsights items={[]} />
`.trim();

export const recentlyUsedItemClickCode = `
import { RecentlyUsedInsights } from '@spteck/spfx-react-controls';
import type { IRecentlyUsedItem } from '@spteck/spfx-react-controls';

<RecentlyUsedInsights
  items={items}
  onItemClick={(item: IRecentlyUsedItem) => {
    void('Clicked:', item.title, item.url);
    // Navigate, open preview, etc.
  }}
/>
`.trim();

export const recentlyUsedGraphCode = `
import { RecentlyUsedInsights } from '@spteck/spfx-react-controls';
import type { IRecentlyUsedItem } from '@spteck/spfx-react-controls';

// Map Microsoft Graph /me/insights/used response to IRecentlyUsedItem
const items: IRecentlyUsedItem[] = graphResponse.value.map((insight) => ({
  id: insight.id,
  title: insight.resourceVisualization?.title ?? 'Untitled',
  subtitle: insight.resourceVisualization?.containerDisplayName,
  type: insight.resourceVisualization?.type,
  resourceVisualization: insight.resourceVisualization,
  resourceReference: insight.resourceReference,
  url: insight.resourceReference?.webUrl,
  lastAccessedDateTime: insight.lastUsed?.lastAccessedDateTime,
}));

<RecentlyUsedInsights
  items={items}
  locale="pt-PT"
  timeZone="Europe/Lisbon"
/>
`.trim();

export const recentlyUsedSharePointCode = `
import { RecentlyUsedInsights } from '@spteck/spfx-react-controls';
import type { IRecentlyUsedItem } from '@spteck/spfx-react-controls';

// Map SharePoint Search recent files to IRecentlyUsedItem
const items: IRecentlyUsedItem[] = searchResults.map((row) => ({
  id: row.UniqueId,
  title: row.Title ?? row.FileName,
  subtitle: row.SPSiteURL,
  fileName: row.FileName,
  type: row.FileExtension,
  url: row.DefaultEncodingURL,
  lastAccessedDateTime: row.LastModifiedTime,
}));

<RecentlyUsedInsights items={items} />
`.trim();

export const recentlyUsedInfiniteScrollCode = `
import React from 'react';
import { RecentlyUsedInsights } from '@spteck/spfx-react-controls';
import type { IRecentlyUsedItem } from '@spteck/spfx-react-controls';

const PAGE_SIZE = 4;

const allItems: IRecentlyUsedItem[] = fetchRecentlyUsedItems();

const InfiniteRecentlyUsedDemo: React.FC = () => {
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
    <RecentlyUsedInsights
      title="Recently opened"
      items={items}
      hasNextPage={hasNextPage}
      isLoadingMore={isLoadingMore}
      onLoadMore={handleLoadMore}
      locale="pt-PT"
      timeZone="Europe/Lisbon"
      virtualizedHeight={420}
    />
  );
};
`.trim();
