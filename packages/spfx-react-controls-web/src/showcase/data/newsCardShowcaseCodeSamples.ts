/* NewsCard Showcase — Code Samples */

export const newsCardBasicCode = `import { NewsCard } from '@spteck/spfx-react-controls';

<NewsCard
  item={{
    category: 'NEWS',
    headline: 'News about Valo',
    bodyText: 'Valo is awesome! But was even more awesome before!',
    author: 'João Mendes',
    date: new Date('2024-01-01'),
    imageUrl: 'https://picsum.photos/seed/news1/600/400',
  }}
  linkUrl="https://example.com/article"
/>`;

export const newsCardNoImageCode = `import { NewsCard } from '@spteck/spfx-react-controls';

<NewsCard
  item={{
    category: 'ANNOUNCEMENT',
    headline: 'New features are landing this quarter',
    bodyText: 'We are rolling out a fresh set of controls and improvements to the design system.',
    author: 'SPTeck Team',
    date: '15 Apr 2026',
  }}
/>`;

export const newsCardOverdueCode = `import { NewsCard } from '@spteck/spfx-react-controls';

<NewsCard
  item={{
    category: 'URGENT',
    headline: 'Action required: Review pending items',
    bodyText: 'Several items in your queue are past their due date and need immediate attention.',
    author: 'System',
    date: new Date(),
    imageUrl: 'https://picsum.photos/seed/overdue/600/400',
  }}
  isOverDue
/>`;

export const newsCardGridCode = `import { NewsCard, Stack, Grid } from '@spteck/spfx-react-controls';

const newsItems = [
  {
    id: 1,
    category: 'NEWS',
    headline: 'SharePoint Framework 1.22 released',
    bodyText: 'The latest SPFx release brings improvements to web part isolation and Teams integration.',
    author: 'Microsoft',
    date: new Date('2026-03-10'),
    imageUrl: 'https://picsum.photos/seed/spfx/600/400',
    linkUrl: 'https://example.com',
  },
  {
    id: 2,
    category: 'BLOG',
    headline: 'Building modern intranet experiences',
    bodyText: 'Learn how to combine Hero, NewsCard, and KPI controls for a stunning intranet home page.',
    author: 'João Mendes',
    date: new Date('2026-04-20'),
    imageUrl: 'https://picsum.photos/seed/intranet/600/400',
    linkUrl: 'https://example.com',
  },
  {
    id: 3,
    category: 'RELEASE',
    headline: '@spteck/spfx-react-controls beta is out',
    bodyText: 'Version 2.6.8 ships a brand-new NewsCard control and updates the library license to ELv2.',
    author: 'João Mendes',
    date: new Date('2026-05-10'),
    imageUrl: 'https://picsum.photos/seed/release/600/400',
    linkUrl: 'https://example.com',
  },
];

<Grid cols={3} verticalSpacing="l" horizontalSpacing="l" padding="10px">
  {newsItems.map((newsItem) => (
    <NewsCard key={newsItem.id} item={newsItem} linkUrl={newsItem.linkUrl} maxWidth="100%" />
  ))}
</Grid>`;  

export const newsCardCustomWidthCode = `import { NewsCard } from '@spteck/spfx-react-controls';

// Wider card — suitable for sidebars or featured sections
<NewsCard
  item={{
    category: 'FEATURED',
    headline: 'A wider card for featured stories',
    bodyText: 'Adjust maxWidth and imageHeight to tailor the card to your layout needs.',
    author: 'Design Team',
    date: new Date('2026-05-01'),
    imageUrl: 'https://picsum.photos/seed/featured/800/500',
  }}
  maxWidth={400}
  imageHeight={200}
  linkUrl="https://example.com"
/>`;

export const newsCardFullImageCode = `import { NewsCard, Stack } from '@spteck/spfx-react-controls';

const fullImageItems = [
  {
    id: 1,
    category: 'FEATURED',
    headline: 'SharePoint Framework 1.22 released',
    author: 'Microsoft',
    date: '10 Mar 2026',
    imageUrl: 'https://picsum.photos/seed/spfx/600/400',
    linkUrl: 'https://example.com/spfx',
  },
  {
    id: 2,
    category: 'BLOG',
    headline: 'Building modern intranet experiences',
    author: 'João Mendes',
    date: '20 Apr 2026',
    imageUrl: 'https://picsum.photos/seed/intranet/600/400',
    linkUrl: 'https://example.com/intranet',
  },
  {
    id: 3,
    category: 'RELEASE',
    headline: '@spteck/spfx-react-controls beta is out',
    author: 'João Mendes',
    date: '10 May 2026',
    imageUrl: 'https://picsum.photos/seed/release/600/400',
    linkUrl: 'https://example.com/release',
  },
];

<Stack direction="horizontal" gap="m" wrap>
  {fullImageItems.map((newsItem) => (
    <NewsCard
      key={newsItem.id}
      variant="overlay"
      item={newsItem}
      linkUrl={newsItem.linkUrl}
      imageHeight={280}
      maxWidth="100%"
      styles={{ flex: 1, minWidth: 220 }}
    />
  ))}
</Stack>`;

export const newsCardWithStatsCode = `import { NewsCard } from '@spteck/spfx-react-controls';

// Add views and likes to any item — both fields are optional.
// The stats row appears automatically beneath the author / date meta.
<NewsCard
  item={{
    category: 'NEWS',
    headline: 'SharePoint Framework 1.22 released',
    bodyText: 'The latest SPFx release brings improvements to web part isolation and Teams integration.',
    author: 'Microsoft',
    date: new Date('2026-03-10'),
    imageUrl: 'https://picsum.photos/seed/spfx/600/400',
    views: 1240,
    likes: 87,
  }}
  linkUrl="https://example.com"
/>`;

export const newsCardSettingsCode = `import { NewsCard } from '@spteck/spfx-react-controls';

// Enable the gear icon by setting showCardSettings={true}.
// Each viewer can toggle image, body text, author/date, stats,
// and set headline / body line limits — state is local to the card.
<NewsCard
  item={{
    category: 'NEWS',
    headline: 'SharePoint Framework 1.22 released',
    bodyText: 'The latest SPFx release brings improvements to web part isolation and Teams integration.',
    author: 'Microsoft',
    date: new Date('2026-03-10'),
    imageUrl: 'https://picsum.photos/seed/spfx/600/400',
    views: 1240,
    likes: 87,
  }}
  linkUrl="https://example.com"
  showCardSettings
/>`;

