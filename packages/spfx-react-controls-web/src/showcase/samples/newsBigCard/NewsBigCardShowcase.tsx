import React from 'react';
import { tokens, Toaster, useToastController, useId, Toast, ToastTitle, ToastBody } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { NewsBigCard, Stack, INewsItem } from '@spteck/spfx-react-controls';
import { newsBigCardProps } from '../../data/componentProps';
import {
  newsBigCardBasicCode,
  newsBigCardNoImageCode,
  newsBigCardOverdueCode,
  newsBigCardOverlayCode,
  newsBigCardListCode,
  newsBigCardWithStatsCode,
} from '../../data/newsBigCardShowcaseCodeSamples';

/* ─── Sample data ─── */
const newsItems = [
  {
    id: '1',
    category: 'NEWS',
    headline: 'SharePoint Framework 1.22 released',
    bodyText: 'Improvements to web part isolation and Teams integration across all platforms.',
    author: 'Microsoft',
    date: new Date('2026-03-10'),
    imageUrl: 'https://picsum.photos/seed/spfxbig/600/400',
    linkUrl: 'https://example.com',
  },
  {
    id: '2',
    category: 'BLOG',
    headline: 'Building modern intranet experiences',
    bodyText: 'Combine Hero, NewsBigCard, and KPI controls for a stunning home page that employees love.',
    author: 'João Mendes',
    date: new Date('2026-04-20'),
    imageUrl: 'https://picsum.photos/seed/intranetbig/600/400',
    linkUrl: 'https://example.com',
  },
  {
    id: '3',
    category: 'RELEASE',
    headline: '@spteck/spfx-react-controls ships NewsBigCard',
    bodyText: 'The new NewsBigCard component brings a large horizontal layout with a prominent image, rich body text, and author metadata pushed to the bottom.',
    author: 'João Mendes',
    date: new Date('2026-05-11'),
    imageUrl: 'https://picsum.photos/seed/releasebig/600/400',
    linkUrl: 'https://example.com',
  },
];

const previewStyle = {
  backgroundColor: tokens.colorNeutralBackground3,
  padding: 16,
  borderRadius: 8,
};

export const NewsBigCardShowcase: React.FC = () => {
  const toasterId = useId('news-big-card-toaster');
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
        title="NewsBigCard"
        description="A large horizontal news card with a prominent image on the left and rich content on the right — category, headline, body text, author, and date."
      />

      {/* ─── Basic ─── */}
      <ShowcaseSection
        title="Basic"
        description="Standard big card with image, category badge, headline, body text, author, and date."
        properties={newsBigCardProps}
        code={newsBigCardBasicCode}
        previewStyle={previewStyle}
      >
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
        />
      </ShowcaseSection>

      {/* ─── No image ─── */}
      <ShowcaseSection
        title="Without Image"
        description="When no imageUrl is supplied the card renders text only."
        code={newsBigCardNoImageCode}
        previewStyle={previewStyle}
      >
        <NewsBigCard
          item={{
            category: 'ANNOUNCEMENT',
            headline: 'Major platform update arriving this summer',
            bodyText: 'We are rolling out a completely redesigned dashboard experience with improved accessibility, faster load times, and a brand-new design system.',
            author: 'SPTeck Team',
            date: '15 Apr 2026',
          }}
        />
      </ShowcaseSection>

      {/* ─── Overlay ─── */}
      <ShowcaseSection
        title="Overlay"
        description="Set variant='overlay' to display the image as a full background with a gradient and text on top."
        code={newsBigCardOverlayCode}
        previewStyle={previewStyle}
      >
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
        />
      </ShowcaseSection>

      {/* ─── Overdue ─── */}
      <ShowcaseSection
        title="Overdue / Warning"
        description="Set isOverDue to highlight the card with a warm amber accent."
        code={newsBigCardOverdueCode}
        previewStyle={previewStyle}
      >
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
        />
      </ShowcaseSection>

      {/* ─── List ─── */}
      <ShowcaseSection
        title="News Feed List"
        description="Stack multiple big cards using Stack to build a vertically stacked featured news feed."
        code={newsBigCardListCode}
        previewStyle={previewStyle}
      >
        <Stack direction="vertical" gap="m">
          {newsItems.map((newsItem) => (
            <NewsBigCard key={newsItem.id} item={newsItem} linkUrl={newsItem.linkUrl} />
          ))}
        </Stack>
      </ShowcaseSection>

      {/* ─── Views & Likes ─── */}
      <ShowcaseSection
        title="Views & Likes"
        description="Supply views and/or likes on any item to display a compact stats row with eye and heart emoji icons beneath the author / date meta. Both fields are optional."
        code={newsBigCardWithStatsCode}
        previewStyle={previewStyle}
      >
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
            comments: 58,
          }}
          showShare
          onShare={handleShare}
          linkUrl="https://example.com"
        />
      </ShowcaseSection>
    </Stack>
  );
};
