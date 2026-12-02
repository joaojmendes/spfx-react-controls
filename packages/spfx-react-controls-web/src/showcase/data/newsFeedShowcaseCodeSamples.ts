const sharedItemsSnippet = `const items = [
  {
    id: '1',
    category: 'HEALTH',
    headline: 'Headline is subject to change and line spacing is important for readability',
    bodyText: 'Missions have to be many things — including safe, successful and cost efficient.',
    author: 'João Mendes',
    date: new Date('2026-05-10'),
    imageUrl: 'https://picsum.photos/seed/news-h1/900/600',
    linkUrl: 'https://example.com/health-1',
  },
  {
    id: '2',
    category: 'R&D',
    headline: 'Moving towards Sustainable Development',
    bodyText: 'Researchers explore new pathways for eco-friendly industrial growth.',
    author: 'João Mendes',
    date: new Date('2026-05-08'),
    imageUrl: 'https://picsum.photos/seed/news-rd1/400/300',
    linkUrl: 'https://example.com/rd-1',
  },
  // ... more items
];`;

export const newsFeedGridCodeSample = `import { NewsFeed } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

// Grid uses 6 items in a 3-column responsive CSS grid
<NewsFeed layout="grid" items={items.slice(0, 6)} />`;

export const newsFeedListCodeSample = `import { NewsFeed } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

// List always renders compact cards separated by dividers
<NewsFeed layout="list" items={items.slice(0, 5)} />`;

export const newsFeedFilmstripCodeSample = `import { NewsFeed } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

// Filmstrip: horizontally scrollable strip with scroll-snap support
<NewsFeed layout="filmstrip" items={items.slice(0, 8)} />`;

export const newsFeedMarqueeCodeSample = `import { NewsFeed } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

// Wrap in a fixed-height container to constrain the scrolling ticker
<div style={{ height: 340, overflow: 'hidden' }}>
  <NewsFeed layout="marquee" items={items.slice(0, 8)} />
</div>`;

export const newsFeedMarqueeHorizontalCodeSample = `import { NewsFeed } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

<NewsFeed layout="marquee" marqueeDirection="horizontal" items={items.slice(0, 8)} />`;

export const newsFeedCarouselCodeSample = `import { NewsFeed } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

// Carousel: touch-and-drag Embla slider — 3 cols desktop, 2 tablet, 1 mobile
<NewsFeed layout="carousel" items={items.slice(0, 8)} />`;

export const newsFeedFeatureCodeSample = `import { NewsFeed } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

// Feature requires 6 items, alternating rows:
// Row 1: BigCard (item 0) + 2 NewsCards (items 1–2)
// Row 2: 2 NewsCards (items 3–4) + BigCard (item 5)
<NewsFeed layout="feature" items={items.slice(0, 6)} />`;

export const newsFeedMasonryCodeSample = `import { NewsFeed } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

// Masonry: CSS-columns grid where every card renders at its natural height.
// Cards flow top-to-bottom within each column — no whitespace gaps between them.
<NewsFeed layout="masonry" items={items} />`;

export const newsFeedTrendingCodeSample = `import { NewsFeed } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

// Trending: titled widget card with ranked compact items separated by dividers.
// Pass \`height\` to make the list area scrollable when items overflow.
<NewsFeed layout="trending" items={items} />

// With a fixed scroll height
<NewsFeed layout="trending" items={items} height={480} />`;

export const newsFeedScrollable15CodeSample = `import { NewsFeed } from '@spteck/spfx-react-controls';

// Generate N items by cycling through a base array
function generateNewsFeedItems(baseItems, count) {
  return Array.from({ length: count }, (_, i) => ({
    ...baseItems[i % baseItems.length],
    id: \`gen-\${i + 1}\`,
  }));
}

const items = generateNewsFeedItems(baseItems, 15);

// Pass \`height\` to give the feed a fixed height with a styled scrollbar
<NewsFeed layout="grid" items={items} height="700px" />`

export const newsFeedScrollable25CodeSample = `import { NewsFeed } from '@spteck/spfx-react-controls';

const items = generateNewsFeedItems(baseItems, 25);

// Feature chunks every 6 items into a pair of alternating rows
<NewsFeed layout="feature" items={items} height="520px" />`;

export const newsFeedScrollable50CodeSample = `import { NewsFeed } from '@spteck/spfx-react-controls';

const items = generateNewsFeedItems(baseItems, 50);

// Feature chunks every 6 items into a pair of alternating rows
<NewsFeed layout="feature" items={items} height="600px" />`;

export const newsFeedScrollable100CodeSample = `import { NewsFeed } from '@spteck/spfx-react-controls';

const items = generateNewsFeedItems(baseItems, 100);

// Masonry: cards flow top-to-bottom across CSS columns at their natural height
<NewsFeed layout="masonry" items={items} height="720px" />`

export const newsFeedDraggableGridCodeSample = `import React, { useState } from 'react';
import { NewsFeed, INewsFeedItem } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

const DraggableGridExample = () => {
  const [orderedItems, setOrderedItems] = useState(items);

  return (
    <NewsFeed
      layout="grid"
      items={orderedItems}
      draggable
      onItemsReorder={setOrderedItems}
    />
  );
};`;

export const newsFeedDraggableListCodeSample = `import React, { useState } from 'react';
import { NewsFeed, INewsFeedItem } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

const DraggableListExample = () => {
  const [orderedItems, setOrderedItems] = useState(items);

  return (
    <NewsFeed
      layout="list"
      items={orderedItems}
      draggable
      onItemsReorder={setOrderedItems}
    />
  );};`;

export const newsFeedDraggableMasonryCodeSample = `import React, { useState } from 'react';
import { NewsFeed, INewsFeedItem } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

const DraggableMasonryExample = () => {
  const [orderedItems, setOrderedItems] = useState(items);

  return (
    <NewsFeed
      layout="masonry"
      items={orderedItems}
      draggable
      onItemsReorder={setOrderedItems}
    />
  );
};`;

export const newsFeedDraggableFeatureCodeSample = `import React, { useState } from 'react';
import { NewsFeed, INewsFeedItem } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

// Feature chunks every 6 items into alternating rows:
// Row 1: BigCard (item 0) + 2 NewsCards (items 1–2)
// Row 2: 2 NewsCards (items 3–4) + BigCard (item 5)
const DraggableFeatureExample = () => {
  const [orderedItems, setOrderedItems] = useState(items.slice(0, 6));

  return (
    <NewsFeed
      layout="feature"
      items={orderedItems}
      draggable
      onItemsReorder={setOrderedItems}
    />
  );};`;
