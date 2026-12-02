import React from 'react';
import { tokens, Toaster, useToastController, useId, Toast, ToastTitle, ToastBody } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { NewsCard, Stack, Grid, INewsItem } from '@spteck/spfx-react-controls';
import { newsCardProps } from '../../data/componentProps';
import {
  newsCardBasicCode,
  newsCardNoImageCode,
  newsCardOverdueCode,
  newsCardGridCode,
  newsCardCustomWidthCode,
  newsCardFullImageCode,
  newsCardWithStatsCode,
  newsCardSettingsCode,
} from '../../data/newsCardShowcaseCodeSamples';

/* ─── Sample data ─── */
const newsItems = [
  {
    id: '1',
    category: 'NEWS',
    headline: 'SharePoint Framework 1.22 released',
    bodyText:
      'The latest SPFx release brings improvements to web part isolation and Teams integration.',
    author: 'Microsoft',
    date: new Date('2026-03-10'),
    imageUrl: 'https://picsum.photos/seed/spfx/600/400',
    linkUrl: 'https://example.com',
  },
  {
    id: '2',
    category: 'BLOG',
    headline: 'Building modern intranet experiences',
    bodyText:
      'Learn how to combine Hero, NewsCard, and KPI controls for a stunning intranet home page.',
    author: 'João Mendes',
    date: new Date('2026-04-20'),
    imageUrl: 'https://picsum.photos/seed/intranet/600/400',
    linkUrl: 'https://example.com',
  },
  {
    id: '3',
    category: 'RELEASE',
    headline: '@spteck/spfx-react-controls beta is out',
    bodyText:
      'Version 2.6.8 ships a brand-new NewsCard control and updates the library license to ELv2.',
    author: 'João Mendes',
    date: new Date('2026-05-10'),
    imageUrl: 'https://picsum.photos/seed/release/600/400',
    linkUrl: 'https://example.com',
  },
];

const fullImageItems = [
  {
    id: '1',
    category: 'FEATURED',
    headline: 'SharePoint Framework 1.22 released',
    bodyText:
      'The latest SPFx release brings significant improvements to web part isolation, Teams integration, and cross-site scripting protection. Developers can now take advantage of new APIs for smarter data fetching and improved TypeScript support across the entire toolchain.',
    author: 'Microsoft',
    date: '10 Mar 2026',
    imageUrl: 'https://picsum.photos/seed/spfx/600/400',
    linkUrl: 'https://example.com/spfx',
  },
  {
    id: '2',
    category: 'BLOG',
    headline: 'Building modern intranet experiences',
    bodyText:
      'Learn how to combine Hero, NewsCard, and KPI controls for a stunning intranet home page. This deep-dive covers layout strategies, responsive breakpoints, and accessibility considerations that keep your users engaged and informed.',
    author: 'João Mendes',
    date: '20 Apr 2026',
    imageUrl: 'https://picsum.photos/seed/intranet/600/400',
    linkUrl: 'https://example.com/intranet',
  },
  {
    id: '3',
    category: 'RELEASE',
    headline: '@spteck/spfx-react-controls beta is out',
    bodyText:
      'Version 2.6.8 ships a brand-new NewsCard control with overlay variant, a fully reworked NewsFeed component with Feature, Sidebar, Mosaic, Editorial, and Spotlight layouts, and updates the library license to ELv2. Upgrade today to take advantage of the latest Fluent UI v9 tokens.',
    author: 'João Mendes',
    date: '10 May 2026',
    imageUrl: 'https://picsum.photos/seed/release/600/400',
    linkUrl: 'https://example.com/release',
  },
];

export const NewsCardShowcase: React.FC = () => {
  const toasterId = useId('news-card-toaster');
  const { dispatchToast } = useToastController(toasterId);

  const handleShare = (item: INewsItem) => {
    dispatchToast(
      <Toast>
        <ToastTitle>Link copied!</ToastTitle>
        <ToastBody subtitle={item.category}>{item.headline}</ToastBody>
      </Toast>,
      { intent: 'success', timeout: 3000 }
    );
  };

  return (
    <Stack direction="vertical" gap="l">
      <Toaster toasterId={toasterId} position="top-end" />
      <PageHeader
        title="NewsCard"
        description="A modern news / article card with a top image, category label, headline, body text, and author/date meta. The entire card is clickable. Supports an overdue warning accent."
      />

      {/* ─── Basic ─── */}
      <ShowcaseSection
        title="Basic"
        description="Standard card matching the classic design — image, category badge, headline, body, author, and date."
        properties={newsCardProps}
        code={newsCardBasicCode}
        previewStyle={{ backgroundColor: tokens.colorNeutralBackground3, padding: 16, borderRadius: 8 }}
      >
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
        />
      </ShowcaseSection>

      {/* ─── No image ─── */}
      <ShowcaseSection
        title="Without Image"
        description="When no imageUrl is supplied the card renders content only — great for text-based announcements."
        code={newsCardNoImageCode}
       
      >
        <NewsCard
          item={{
            category: 'ANNOUNCEMENT',
            headline: 'New features are landing this quarter',
            bodyText: 'We are rolling out a fresh set of controls and improvements to the design system.',
            author: 'SPTeck Team',
            date: '15 Apr 2026',
          }}
        />
      </ShowcaseSection>

      {/* ─── Overdue ─── */}
      <ShowcaseSection
        title="Overdue / Warning"
        description="Set isOverDue to highlight the card with a warm amber accent — matching the original overdue style."
        code={newsCardOverdueCode}
        
      >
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
        />
      </ShowcaseSection>

      {/* ─── Custom width & image height ─── */}
      <ShowcaseSection
        title="Custom Width & Image Height"
        description="Use maxWidth and imageHeight to tailor the card dimensions to your layout."
        code={newsCardCustomWidthCode}
        
      >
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
        />
      </ShowcaseSection>

      {/* ─── Grid of cards ─── */}
      <ShowcaseSection
        title="News Feed Grid"
        description="Combine NewsCard with the Grid control to build a responsive news feed. Set maxWidth='100%' so each card fills its column."
        code={newsCardGridCode}
      
      >
        <Grid cols={3} verticalSpacing="l" horizontalSpacing="l" padding="10px">
          {newsItems.map((newsItem) => (
            <NewsCard key={newsItem.id} item={newsItem} linkUrl={newsItem.linkUrl} maxWidth="100%" />
          ))}
        </Grid>
      </ShowcaseSection>

      {/* ─── Full Image with Text Overlay ─── */}
      <ShowcaseSection
        title="Full Image with Text Overlay"
        description="Set variant='overlay' on NewsCard to render a full-bleed image card where category, headline, and author/date float over a gradient overlay."
        code={newsCardFullImageCode}
       
      >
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
        </Stack>
      </ShowcaseSection>

      {/* ─── Views & Likes ─── */}
      <ShowcaseSection
        title="Views & Likes"
        description="Supply views and/or likes on any item to display a compact stats row with eye and heart emoji icons beneath the author / date meta. Both fields are optional."
        code={newsCardWithStatsCode}
      >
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
            comments: 32,
          }}
          showShare
          onShare={handleShare}
          linkUrl="https://example.com"
        />
      </ShowcaseSection>

      {/* ─── Card Settings ─── */}
      <ShowcaseSection
        title="Card Settings"
        description="Set showCardSettings to reveal a gear button on the top-right corner. Clicking it opens a settings panel where each viewer can toggle the image, body text, author/date, and stats — and set the maximum number of headline and body lines. Settings state is local to each card instance."
        code={newsCardSettingsCode}
        previewStyle={{ backgroundColor: tokens.colorNeutralBackground3, padding: 16, borderRadius: 8 }}
      >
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
        />
      </ShowcaseSection>
    </Stack>
  );
};
