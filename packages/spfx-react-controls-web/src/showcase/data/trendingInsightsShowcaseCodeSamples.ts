export const trendingInsightsCodeSamples = {
  basic: `import { TrendingInsights } from '@spteck/spfx-react-controls';
import type { ITrendingItem } from '@spteck/spfx-react-controls';

const items: ITrendingItem[] = [
  {
    id: '1',
    title: 'Q3 Financial Report.xlsx',
    type: 'xlsx',
    containerName: 'Finance · SharePoint',
    iconUrl: 'https://res-1.cdn.office.net/files/fabric-cdn-prod_20221209.001/assets/item-types/20/xlsx.svg',
    url: 'https://example.sharepoint.com/Q3Report.xlsx',
    weight: 9.87,
  },
  {
    id: '2',
    title: 'Product Roadmap 2024.pptx',
    type: 'pptx',
    containerName: 'Product · Teams',
    iconUrl: 'https://res-1.cdn.office.net/files/fabric-cdn-prod_20221209.001/assets/item-types/20/pptx.svg',
    url: 'https://example.sharepoint.com/Roadmap2024.pptx',
    weight: 8.45,
  },
];

<TrendingInsights
  title="Trending this week"
  items={items}
  virtualizedHeight={420}
/>`,

  loading: `<TrendingInsights
  isLoading={true}
  skeletonCount={6}
  virtualizedHeight={420}
/>`,

  simulatedAsync: `import { TrendingInsights } from '@spteck/spfx-react-controls';
import type { ITrendingItem } from '@spteck/spfx-react-controls';
import { useState, useEffect } from 'react';

const AsyncExample: React.FC = () => {
  const [items, setItems] = useState<ITrendingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setItems([
        {
          id: '1',
          title: 'Q3 Financial Report.xlsx',
          type: 'xlsx',
          containerName: 'Finance · SharePoint',
          url: 'https://example.sharepoint.com/Q3Report.xlsx',
          weight: 9.87,
        },
      ]);
      setIsLoading(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  return <TrendingInsights items={items} isLoading={isLoading} virtualizedHeight={420} />;
};`,

  error: `<TrendingInsights
  error="Trending insights require additional permissions. Please contact your administrator."
  onRetry={() => reloadTrendingItems()}
/>`,

  withRetry: `import { useState } from 'react';
import { TrendingInsights } from '@spteck/spfx-react-controls';
import type { ITrendingItem } from '@spteck/spfx-react-controls';

const RetryExample: React.FC = () => {
  const [error, setError] = useState<string | undefined>('Failed to load trending items.');
  const [isLoading, setIsLoading] = useState(false);
  const [items, setItems] = useState<ITrendingItem[]>([]);

  const handleRetry = async () => {
    setError(undefined);
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setItems([{ id: '1', title: 'Q3 Report.xlsx', type: 'xlsx', url: '#', weight: 9.5 }]);
    setIsLoading(false);
  };

  return (
    <TrendingInsights
      items={items}
      isLoading={isLoading}
      error={error}
      onRetry={handleRetry}
      virtualizedHeight={420}
    />
  );
};`,

  infiniteScroll: `import React from 'react';
import { TrendingInsights } from '@spteck/spfx-react-controls';
import type { ITrendingItem } from '@spteck/spfx-react-controls';

const PAGE_SIZE = 3;

const allItems: ITrendingItem[] = fetchTrendingItems();

const InfiniteTrendingInsights: React.FC = () => {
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
    <TrendingInsights
      title="Trending across the tenant"
      items={items}
      hasNextPage={hasNextPage}
      isLoadingMore={isLoadingMore}
      onLoadMore={handleLoadMore}
      virtualizedHeight={420}
    />
  );
};`,

  withTrendingScore: `<TrendingInsights
  items={items}
  showTrendingScore={true}
/>`,

  graphIntegration: `import { TrendingInsights } from '@spteck/spfx-react-controls';
import type { ITrendingItem } from '@spteck/spfx-react-controls';
import { useState, useEffect } from 'react';

// Map a Microsoft Graph trending insight to the generic ITrendingItem
function mapGraphTrendingItem(graphItem: any): ITrendingItem {
  return {
    id: graphItem.id,
    title: graphItem.resourceVisualization?.title ?? 'Untitled',
    type: graphItem.resourceVisualization?.type,
    containerName:
      graphItem.resourceVisualization?.containerDisplayName ??
      graphItem.resourceVisualization?.containerType,
    iconUrl: getFileTypeIconUrl(graphItem.resourceVisualization?.type),
    url:
      graphItem.resourceReference?.webUrl ??
      graphItem.resourceVisualization?.containerWebUrl,
    weight: graphItem.weight,
  };
}

const GraphTrendingInsights: React.FC<{ userId: string }> = ({ userId }) => {
  const [items, setItems] = useState<ITrendingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    fetch(\`https://graph.microsoft.com/v1.0/users/\${userId}/insights/trending\`, {
      headers: { Authorization: \`Bearer \${accessToken}\` },
    })
      .then(res => res.json())
      .then(data => setItems((data.value ?? []).map(mapGraphTrendingItem)))
      .catch(err => setError(err.message))
      .finally(() => setIsLoading(false));
  }, [userId]);

  return (
    <TrendingInsights
      items={items}
      isLoading={isLoading}
      error={error}
      showTrendingScore={true}
      onRetry={() => {
        setIsLoading(true);
        setError(undefined);
      }}
      virtualizedHeight={420}
    />
  );
};`,
};
