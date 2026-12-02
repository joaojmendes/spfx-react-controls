/* NewsBigCard Showcase — Code Samples */

export const newsBigCardBasicCode = `import { NewsBigCard } from '@spteck/spfx-react-controls';

<NewsBigCard
  item={{
    category: 'NEWS',
    headline: 'News about Valo',
    bodyText: 'Valo is awesome! But was even more awesome before!',
    author: 'João Mendes',
    date: new Date('2024-01-01'),
    imageUrl: 'https://picsum.photos/seed/valobig/600/400',
  }}
  linkUrl="https://example.com/article"
/>`;

export const newsBigCardNoImageCode = `import { NewsBigCard } from '@spteck/spfx-react-controls';

<NewsBigCard
  item={{
    category: 'ANNOUNCEMENT',
    headline: 'Major platform update arriving this summer',
    bodyText: 'We are rolling out a completely redesigned dashboard experience with improved accessibility, faster load times, and a brand-new design system.',
    author: 'SPTeck Team',
    date: '15 Apr 2026',
  }}
/>`;

export const newsBigCardOverdueCode = `import { NewsBigCard } from '@spteck/spfx-react-controls';

<NewsBigCard
  item={{
    category: 'URGENT',
    headline: 'Action required: Review pending approvals',
    bodyText: 'There are 12 items waiting for your approval. Please review them before the deadline to avoid disruption to ongoing projects.',
    author: 'System',
    date: new Date(),
    imageUrl: 'https://picsum.photos/seed/overduebig/600/400',
  }}
  isOverDue
/>`;

export const newsBigCardOverlayCode = `import { NewsBigCard } from '@spteck/spfx-react-controls';

<NewsBigCard
  variant="overlay"
  item={{
    category: 'FEATURED',
    headline: 'News about Valo',
    bodyText: 'Valo is awesome! But was even more awesome before!',
    author: 'João Mendes',
    date: new Date('2024-01-01'),
    imageUrl: 'https://picsum.photos/seed/valobig/600/400',
  }}
  height={400}
  linkUrl="https://example.com/article"
/>`;

export const newsBigCardListCode = `import { NewsBigCard, Stack } from '@spteck/spfx-react-controls';

const newsItems = [
  {
    id: 1,
    category: 'NEWS',
    headline: 'SharePoint Framework 1.22 released',
    bodyText: 'Improvements to web part isolation and Teams integration across all platforms.',
    author: 'Microsoft',
    date: new Date('2026-03-10'),
    imageUrl: 'https://picsum.photos/seed/spfxbig/600/400',
    linkUrl: 'https://example.com',
  },
  {
    id: 2,
    category: 'BLOG',
    headline: 'Building modern intranet experiences',
    bodyText: 'Combine Hero, NewsBigCard, and KPI controls for a stunning home page that employees love.',
    author: 'João Mendes',
    date: new Date('2026-04-20'),
    imageUrl: 'https://picsum.photos/seed/intranetbig/600/400',
    linkUrl: 'https://example.com',
  },
  {
    id: 3,
    category: 'RELEASE',
    headline: '@spteck/spfx-react-controls ships NewsBigCard',
    bodyText: 'The new NewsBigCard component brings a large horizontal layout with a prominent image, rich body text, and author metadata pushed to the bottom.',
    author: 'João Mendes',
    date: new Date('2026-05-11'),
    imageUrl: 'https://picsum.photos/seed/releasebig/600/400',
    linkUrl: 'https://example.com',
  },
];

<Stack direction="vertical" gap="m">
  {newsItems.map((newsItem) => (
    <NewsBigCard key={newsItem.id} item={newsItem} linkUrl={newsItem.linkUrl} />
  ))}
</Stack>`;

export const newsBigCardWithStatsCode = `import { NewsBigCard } from '@spteck/spfx-react-controls';

// Add views and likes to any item — both fields are optional.
// The stats row appears automatically beneath the author / date meta.
<NewsBigCard
  item={{
    category: 'NEWS',
    headline: 'SharePoint Framework 1.22 released',
    bodyText: 'The latest SPFx release brings improvements to web part isolation and Teams integration.',
    author: 'Microsoft',
    date: new Date('2026-03-10'),
    imageUrl: 'https://picsum.photos/seed/spfxbig/600/400',
    views: 3800,
    likes: 214,
  }}
  linkUrl="https://example.com"
/>`;
