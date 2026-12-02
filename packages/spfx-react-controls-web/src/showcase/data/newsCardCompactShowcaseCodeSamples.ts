/* NewsCardCompact Showcase — Code Samples */

export const newsCardCompactBasicCode = `import { NewsCardCompact } from '@spteck/spfx-react-controls';

<NewsCardCompact
  item={{
    category: 'NEWS',
    headline: 'SharePoint Framework 1.22 released',
    bodyText: 'Improvements to web part isolation and Teams integration.',
    author: 'Microsoft',
    date: new Date('2026-03-10'),
    imageUrl: 'https://picsum.photos/seed/spfx/200/200',
  }}
  linkUrl="https://example.com/article"
  maxWidth={480}
/>`;

export const newsCardCompactNoImageCode = `import { NewsCardCompact } from '@spteck/spfx-react-controls';

<NewsCardCompact
  item={{
    category: 'ANNOUNCEMENT',
    headline: 'New features are landing this quarter',
    author: 'SPTeck Team',
    date: '15 Apr 2026',
  }}
  maxWidth={480}
/>`;

export const newsCardCompactOverdueCode = `import { NewsCardCompact } from '@spteck/spfx-react-controls';

<NewsCardCompact
  item={{
    category: 'URGENT',
    headline: 'Action required: Review pending items',
    author: 'System',
    date: new Date(),
    imageUrl: 'https://picsum.photos/seed/overdue/200/200',
  }}
  isOverDue
  maxWidth={480}
/>`;

export const newsCardCompactListCode = `import { NewsCardCompact, Stack } from '@spteck/spfx-react-controls';

const newsItems = [
  {
    id: 1,
    category: 'NEWS',
    headline: 'SharePoint Framework 1.22 released',
    bodyText: 'Improvements to web part isolation and Teams integration.',
    author: 'Microsoft',
    date: new Date('2026-03-10'),
    imageUrl: 'https://picsum.photos/seed/spfx/200/200',
    linkUrl: 'https://example.com',
  },
  {
    id: 2,
    category: 'BLOG',
    headline: 'Building modern intranet experiences',
    bodyText: 'Combine Hero, NewsCard, and KPI controls for a stunning home page.',
    author: 'João Mendes',
    date: new Date('2026-04-20'),
    imageUrl: 'https://picsum.photos/seed/intranet/200/200',
    linkUrl: 'https://example.com',
  },
  {
    id: 3,
    category: 'RELEASE',
    headline: '@spteck/spfx-react-controls beta is out',
    bodyText: 'Ships a brand-new NewsCardCompact control.',
    author: 'João Mendes',
    date: new Date('2026-05-10'),
    imageUrl: 'https://picsum.photos/seed/release/200/200',
    linkUrl: 'https://example.com',
  },
  {
    id: 4,
    category: 'COMMUNITY',
    headline: 'SPTeck open-source library reaches 500 stars',
    bodyText: 'Thank you to every contributor and user who made this possible.',
    author: 'SPTeck Team',
    date: new Date('2026-04-01'),
    imageUrl: 'https://picsum.photos/seed/stars/200/200',
    linkUrl: 'https://example.com',
  },
];

<Stack direction="vertical" gap="s" style={{ maxWidth: 480 }}>
  {newsItems.map((newsItem) => (
    <NewsCardCompact key={newsItem.id} item={newsItem} linkUrl={newsItem.linkUrl} />
  ))}
</Stack>`;

export const newsCardCompactOverlayCode = `import { NewsCardCompact, Stack } from '@spteck/spfx-react-controls';

const overlayItems = [
  {
    id: 1,
    category: 'HEALTH',
    headline: 'Headline is subject to change and line spacing is important',
    author: 'João Mendes',
    date: new Date('2026-05-09'),
    imageUrl: 'https://picsum.photos/seed/overlay1/400/200',
    linkUrl: 'https://example.com',
  },
  {
    id: 2,
    category: 'R&D',
    headline: 'Moving towards Sustainable Development',
    author: 'João Mendes',
    date: new Date('2026-05-07'),
    imageUrl: 'https://picsum.photos/seed/overlay2/400/200',
    linkUrl: 'https://example.com',
  },
  {
    id: 3,
    category: 'TECHNOLOGY',
    headline: 'AI tools are reshaping how developers write code',
    author: 'SPTeck Team',
    date: new Date('2026-05-05'),
    imageUrl: 'https://picsum.photos/seed/overlay3/400/200',
    linkUrl: 'https://example.com',
  },
];

<Stack direction="vertical" gap="s" style={{ maxWidth: 480 }}>
  {overlayItems.map((item) => (
    <NewsCardCompact
      key={item.id}
      item={item}
      variant="overlay"
      height={160}
      linkUrl={item.linkUrl}
    />
  ))}
</Stack>`;

export const newsCardCompactWithStatsCode = `import { NewsCardCompact } from '@spteck/spfx-react-controls';

// Add views and likes to any item — both fields are optional.
// The stats row appears automatically beneath the author / date meta.
<NewsCardCompact
  item={{
    category: 'NEWS',
    headline: 'SharePoint Framework 1.22 released',
    bodyText: 'Improvements to web part isolation and Teams integration.',
    author: 'Microsoft',
    date: new Date('2026-03-10'),
    imageUrl: 'https://picsum.photos/seed/spfx/200/200',
    views: 1240,
    likes: 87,
  }}
  linkUrl="https://example.com"
  maxWidth={480}
/>`;

export const newsCardCompactSettingsCode = `import { NewsCardCompact } from '@spteck/spfx-react-controls';

// Enable the gear icon by setting showCardSettings={true}.
// Each viewer can toggle image, body text, author/date, stats,
// and set headline / body line limits — state is local to the card.
<NewsCardCompact
  item={{
    category: 'NEWS',
    headline: 'SharePoint Framework 1.22 released',
    bodyText: 'Improvements to web part isolation and Teams integration.',
    author: 'Microsoft',
    date: new Date('2026-03-10'),
    imageUrl: 'https://picsum.photos/seed/spfx/200/200',
    views: 1240,
    likes: 87,
  }}
  linkUrl="https://example.com"
  maxWidth={480}
  showCardSettings
/>`;

