import React from 'react';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { ControlProps } from '../../components/ControlProps';
import { NewsTrendingFeed, Stack } from '@spteck/spfx-react-controls';
import { newsTrendingFeedProps } from '../../data/componentProps';
import {
  newsTrendingFeedBasicCode,
  newsTrendingFeedViewAllCode,
  newsTrendingFeedMaxItemsCode,
  newsTrendingFeedImageSizeCode,
  newsTrendingFeedNoImagesCode,
  newsTrendingFeedScrollableCode,
} from '../../data/newsTrendingFeedShowcaseCodeSamples';

const trendingItems = [
  {
    id: '1',
    category: 'HEALTH',
    headline: 'Headline is subject to change and line spacing is important for readability',
    bodyText: 'Missions have to be many things — including safe, successful and cost efficient.',
    author: 'João Mendes',
    date: new Date('2026-05-10'),
    imageUrl: 'https://picsum.photos/seed/news-h1/200/200',
    linkUrl: 'https://example.com/health-1',
    views: 4200,
    likes: 183,
  },
  {
    id: '2',
    category: 'R&D',
    headline: 'Moving towards Sustainable Development',
    bodyText: 'Researchers explore new pathways for eco-friendly industrial growth.',
    author: 'João Mendes',
    date: new Date('2026-05-08'),
    imageUrl: 'https://picsum.photos/seed/news-rd1/200/200',
    linkUrl: 'https://example.com/rd-1',
    views: 1870,
    likes: 94,
  },
  {
    id: '3',
    category: 'SPORT',
    headline: 'Athletes break world records at summer championships',
    bodyText: 'Sporting events continue to attract record-breaking performances.',
    author: 'João Mendes',
    date: new Date('2026-05-06'),
    imageUrl: 'https://picsum.photos/seed/news-sp1/200/200',
    linkUrl: 'https://example.com/sport-1',
    views: 3100,
    likes: 211,
  },
  {
    id: '4',
    category: 'BUSINESS',
    headline: 'Global markets rally on positive economic data',
    bodyText: 'Investors reacted positively to better-than-expected growth figures.',
    author: 'João Mendes',
    date: new Date('2026-05-05'),
    imageUrl: 'https://picsum.photos/seed/news-biz1/200/200',
    linkUrl: 'https://example.com/business-1',
    views: 2750,
    likes: 145,
  },
  {
    id: '5',
    category: 'TECH',
    headline: 'New AI model achieves human-level reasoning in benchmark tests',
    bodyText: 'Researchers claim a significant milestone in artificial intelligence.',
    author: 'João Mendes',
    date: new Date('2026-05-04'),
    imageUrl: 'https://picsum.photos/seed/news-tech1/200/200',
    linkUrl: 'https://example.com/tech-1',
    views: 6400,
    likes: 509,
  },
  {
    id: '6',
    category: 'CULTURE',
    headline: 'Film festival announces this year\'s award winners',
    bodyText: 'The international jury selects standout titles from 40 competing nations.',
    author: 'João Mendes',
    date: new Date('2026-05-03'),
    imageUrl: 'https://picsum.photos/seed/news-cult1/200/200',
    linkUrl: 'https://example.com/culture-1',
    views: 1430,
    likes: 77,
  },
];

const noImageItems = trendingItems.map(({ imageUrl: _, ...rest }) => rest);

export const NewsTrendingFeedShowcase: React.FC = () => {
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="NewsTrendingFeed"
        description="A self-contained 'Trending News' widget card. Clean vertical list of news items — thumbnail, category label, and headline — inside a titled card with an optional 'view all' arrow button."
      />

      {/* ─── Basic ─── */}
      <ShowcaseSection
        title="Basic"
        description="Default rendering — title, thumbnail, category, and headline. Each item links to the article."
        properties={newsTrendingFeedProps}
        code={newsTrendingFeedBasicCode}
      >
        <div style={{ maxWidth: 380 }}>
          <NewsTrendingFeed items={trendingItems} />
        </div>
      </ShowcaseSection>

      {/* ─── With View All button ─── */}
      <ShowcaseSection
        title="With View All"
        description="Pass onViewAll to show the → arrow button in the header."
        code={newsTrendingFeedViewAllCode}
      >
        <div style={{ maxWidth: 380 }}>
          <NewsTrendingFeed
            title="Trending News"
            items={trendingItems}
            onViewAll={() => alert('Navigate to all news!')}
          />
        </div>
      </ShowcaseSection>

      {/* ─── Max Items ─── */}
      <ShowcaseSection
        title="Max Items"
        description="Use maxItems to cap the list length — ideal for sidebar widgets."
        code={newsTrendingFeedMaxItemsCode}
      >
        <div style={{ maxWidth: 380 }}>
          <NewsTrendingFeed
            title="Top 3 Stories"
            items={trendingItems}
            maxItems={3}
            onViewAll={() => alert('See more!')}
          />
        </div>
      </ShowcaseSection>

      {/* ─── Larger thumbnails ─── */}
      <ShowcaseSection
        title="Larger Thumbnails"
        description="Increase imageSize (default 64) for a more prominent image."
        code={newsTrendingFeedImageSizeCode}
      >
        <div style={{ maxWidth: 420 }}>
          <NewsTrendingFeed
            title="Trending News"
            items={trendingItems}
            imageSize={80}
            onViewAll={() => alert('See more!')}
          />
        </div>
      </ShowcaseSection>

      {/* ─── No images ─── */}
      <ShowcaseSection
        title="No Images"
        description="Items without an imageUrl render a neutral placeholder block."
        code={newsTrendingFeedNoImagesCode}
      >
        <div style={{ maxWidth: 380 }}>
          <NewsTrendingFeed title="Trending News" items={noImageItems} />
        </div>
      </ShowcaseSection>

      {/* ─── Scrollable height ─── */}
      <ShowcaseSection
        title="Scrollable Height"
        description="Set the height prop (number in px or any CSS string like '50vh') to cap the list area — items overflow and scroll vertically."
        code={newsTrendingFeedScrollableCode}
      >
        <div style={{ maxWidth: 380 }}>
          <NewsTrendingFeed
            title="Trending News"
            items={trendingItems}
            height={280}
            onViewAll={() => alert('See more!')}
          />
        </div>
      </ShowcaseSection>
    </Stack>
  );
};
