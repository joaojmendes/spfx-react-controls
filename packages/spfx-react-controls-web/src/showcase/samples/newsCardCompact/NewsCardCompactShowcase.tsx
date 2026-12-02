import React from 'react';
import { Toaster, useToastController, useId, Toast, ToastTitle, ToastBody } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { NewsCardCompact, Stack, INewsItem } from '@spteck/spfx-react-controls';
import { newsCardCompactProps } from '../../data/componentProps';
import {
  newsCardCompactBasicCode,
  newsCardCompactNoImageCode,
  newsCardCompactOverdueCode,
  newsCardCompactListCode,
  newsCardCompactOverlayCode,
  newsCardCompactWithStatsCode,
  newsCardCompactSettingsCode,
} from '../../data/newsCardCompactShowcaseCodeSamples';

/* ─── Sample data ─── */
const newsItems = [
  {
    id: '1',
    category: 'NEWS',
    headline: 'SharePoint Framework 1.22 released',
    bodyText: 'Improvements to web part isolation and Teams integration.',
    author: 'Microsoft',
    date: new Date('2026-03-10'),
    imageUrl: 'https://picsum.photos/seed/spfx/200/200',
    linkUrl: 'https://example.com',
  },
  {
    id: '2',
    category: 'BLOG',
    headline: 'Building modern intranet experiences',
    bodyText: 'Combine Hero, NewsCard, and KPI controls for a stunning home page.',
    author: 'João Mendes',
    date: new Date('2026-04-20'),
    imageUrl: 'https://picsum.photos/seed/intranet/200/200',
    linkUrl: 'https://example.com',
  },
  {
    id: '3',
    category: 'RELEASE',
    headline: '@spteck/spfx-react-controls beta is out',
    bodyText: 'Ships the brand-new NewsCardCompact control.',
    author: 'João Mendes',
    date: new Date('2026-05-10'),
    imageUrl: 'https://picsum.photos/seed/release/200/200',
    linkUrl: 'https://example.com',
  },
  {
    id: '4',
    category: 'COMMUNITY',
    headline: 'SPTeck open-source library reaches 500 stars',
    bodyText: 'Thank you to every contributor and user who made this possible.',
    author: 'SPTeck Team',
    date: new Date('2026-04-01'),
    imageUrl: 'https://picsum.photos/seed/stars/200/200',
    linkUrl: 'https://example.com',
  },
];

const overlayItems = [
  {
    id: '1',
    category: 'HEALTH',
    headline: 'Headline is subject to change and line spacing is important',
    author: 'João Mendes',
    date: new Date('2026-05-09'),
    imageUrl: 'https://picsum.photos/seed/overlay1/400/200',
    linkUrl: 'https://example.com',
  },
  {
    id: '2',
    category: 'R&D',
    headline: 'Moving towards Sustainable Development',
    author: 'João Mendes',
    date: new Date('2026-05-07'),
    imageUrl: 'https://picsum.photos/seed/overlay2/400/200',
    linkUrl: 'https://example.com',
  },
  {
    id: '3',
    category: 'TECHNOLOGY',
    headline: 'AI tools are reshaping how developers write code',
    author: 'SPTeck Team',
    date: new Date('2026-05-05'),
    imageUrl: 'https://picsum.photos/seed/overlay3/400/200',
    linkUrl: 'https://example.com',
  },
];

export const NewsCardCompactShowcase: React.FC = () => {
  const toasterId = useId('news-card-compact-toaster');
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
        title="NewsCardCompact"
        description="A horizontal news card optimised for small devices and tight layouts. Thumbnail on the left, category, headline, and meta on the right."
      />

      {/* ─── Basic ─── */}
      <ShowcaseSection
        title="Basic"
        description="Standard compact card with thumbnail, category badge, headline, body text, author, and date."
        properties={newsCardCompactProps}
        code={newsCardCompactBasicCode}
      >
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
        />
      </ShowcaseSection>

      {/* ─── No image ─── */}
      <ShowcaseSection
        title="Without Image"
        description="When no imageUrl is supplied the card renders text only — great for announcement lists."
        code={newsCardCompactNoImageCode}
      >
        <NewsCardCompact
          item={{
            category: 'ANNOUNCEMENT',
            headline: 'New features are landing this quarter',
            author: 'SPTeck Team',
            date: '15 Apr 2026',
          }}
          maxWidth={480}
        />
      </ShowcaseSection>

      {/* ─── Overdue ─── */}
      <ShowcaseSection
        title="Overdue / Warning"
        description="Set isOverDue to highlight the card with a warm amber accent."
        code={newsCardCompactOverdueCode}
      >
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
        />
      </ShowcaseSection>

      {/* ─── List ─── */}
      <ShowcaseSection
        title="News Feed List"
        description="Stack multiple compact cards using Stack to build a vertically stacked news feed — perfect for sidebars and mobile views."
        code={newsCardCompactListCode}
      >
        <Stack direction="vertical" gap="s" style={{ maxWidth: 480 }}>
          {newsItems.map((newsItem) => (
            <NewsCardCompact key={newsItem.id} item={newsItem} linkUrl={newsItem.linkUrl} />
          ))}
        </Stack>
      </ShowcaseSection>

      {/* ─── Overlay ─── */}
      <ShowcaseSection
        title="Overlay Variant"
        description="Full-bleed background image with text overlaid at the bottom via a gradient scrim. Ideal for editorial and magazine-style feeds."
        code={newsCardCompactOverlayCode}
      >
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
        </Stack>
      </ShowcaseSection>

      {/* ─── Views & Likes ─── */}
      <ShowcaseSection
        title="Views & Likes"
        description="Supply views and/or likes on any item to display a compact stats row with eye and heart emoji icons beneath the author / date meta. Both fields are optional."
        code={newsCardCompactWithStatsCode}
      >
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
            comments: 19,
          }}
          showShare
          onShare={handleShare}
          linkUrl="https://example.com"
          maxWidth={480}
        />
      </ShowcaseSection>

      {/* ─── Card Settings ─── */}
      <ShowcaseSection
        title="Card Settings"
        description="Set showCardSettings to reveal a gear button on the top-right corner. Clicking it opens a settings panel where each viewer can toggle the image, body text, author/date, and stats — and set the maximum number of headline and body lines. Settings state is local to each card instance."
        code={newsCardCompactSettingsCode}
      >
        <Stack direction="vertical" gap="s" style={{ maxWidth: 480 }}>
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
            showCardSettings
          />
          <NewsCardCompact
            item={{
              category: 'BLOG',
              headline: 'Building modern intranet experiences',
              bodyText: 'Combine Hero, NewsCard, and KPI controls for a stunning home page.',
              author: 'João Mendes',
              date: new Date('2026-04-20'),
              imageUrl: 'https://picsum.photos/seed/intranet/200/200',
              views: 530,
              likes: 42,
            }}
            linkUrl="https://example.com"
            showCardSettings
          />
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};
