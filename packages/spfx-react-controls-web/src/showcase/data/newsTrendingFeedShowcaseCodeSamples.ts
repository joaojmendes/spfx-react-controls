export const newsTrendingFeedBasicCode = `import { NewsTrendingFeed } from '@spteck/spfx-react-controls';

const items = [
  {
    id: '1',
    category: 'HEALTH',
    headline: 'Headline is subject to change and line spacing is important for readability',
    imageUrl: 'https://picsum.photos/seed/news-h1/200/200',
    linkUrl: 'https://example.com/health-1',
  },
  {
    id: '2',
    category: 'R&D',
    headline: 'Moving towards Sustainable Development',
    imageUrl: 'https://picsum.photos/seed/news-rd1/200/200',
    linkUrl: 'https://example.com/rd-1',
  },
  {
    id: '3',
    category: 'SPORT',
    headline: 'Athletes break world records at summer championships',
    imageUrl: 'https://picsum.photos/seed/news-sp1/200/200',
    linkUrl: 'https://example.com/sport-1',
  },
];

<NewsTrendingFeed items={items} />`;

export const newsTrendingFeedViewAllCode = `<NewsTrendingFeed
  title="Trending News"
  items={items}
  onViewAll={() => navigate('/news')}
/>`;

export const newsTrendingFeedMaxItemsCode = `<NewsTrendingFeed
  title="Top 3 Stories"
  items={items}
  maxItems={3}
  onViewAll={() => navigate('/news')}
/>`;

export const newsTrendingFeedImageSizeCode = `<NewsTrendingFeed
  title="Trending News"
  items={items}
  imageSize={80}
/>`;

export const newsTrendingFeedNoImagesCode = `// Items without imageUrl render a neutral placeholder
const textOnlyItems = items.map(({ imageUrl: _, ...rest }) => rest);

<NewsTrendingFeed title="Trending News" items={textOnlyItems} />`;

export const newsTrendingFeedScrollableCode = `// Fixed-pixel height — list area scrolls when items overflow
<NewsTrendingFeed
  title="Trending News"
  items={items}
  height={280}
  onViewAll={() => navigate('/news')}
/>

// Viewport-relative height
<NewsTrendingFeed
  title="Trending News"
  items={items}
  height="50vh"
/>`;
