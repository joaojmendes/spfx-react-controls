import React, { useState } from 'react';
import { INewsFeedItem, INewsItem, NewsFeed, Stack } from '@spteck/spfx-react-controls';
import { Label, Slider, tokens, Toaster, useToastController, useId, Toast, ToastTitle, ToastBody } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { newsFeedProps, newsFeedItemProps } from '../../data/componentProps';
import {
  newsFeedGridCodeSample,
  newsFeedListCodeSample,
  newsFeedFilmstripCodeSample,
  newsFeedMarqueeCodeSample,
  newsFeedMarqueeHorizontalCodeSample,
  newsFeedCarouselCodeSample,
  newsFeedFeatureCodeSample,
  newsFeedMasonryCodeSample,
  newsFeedTrendingCodeSample,
  newsFeedScrollable15CodeSample,
  newsFeedScrollable50CodeSample,
  newsFeedScrollable100CodeSample,
  newsFeedDraggableGridCodeSample,
  newsFeedDraggableListCodeSample,
  newsFeedDraggableMasonryCodeSample,
  newsFeedDraggableFeatureCodeSample,
} from '../../data/newsFeedShowcaseCodeSamples';
import {
  newsFeedItems,
  shortNewsFeedItems,
  marqueeNewsFeedItems,
  carouselNewsFeedItems,
  newsFeedItems15,
  newsFeedItems50,
  newsFeedItems100,
  masonryNewsFeedItems,
} from '../../data/newsFeedShowcaseData';

interface DraggableExampleProps {
  items: INewsFeedItem[];
  lineProps: { headlineLines?: number; bodyLines?: number; showCardSettings?: boolean };
}

const DraggableGridExample: React.FC<DraggableExampleProps> = ({ items: initialItems, lineProps }) => {
  const [items, setItems] = useState<INewsFeedItem[]>(initialItems);
  return (
    <NewsFeed
      layout="grid"
      items={items}
      draggable
      onItemsReorder={setItems}
      {...lineProps}
    />
  );
};

const DraggableListExample: React.FC<DraggableExampleProps> = ({ items: initialItems, lineProps }) => {
  const [items, setItems] = useState<INewsFeedItem[]>(initialItems);
  return (
    <NewsFeed
      layout="list"
      items={items}
      draggable
      onItemsReorder={setItems}
      {...lineProps}
    />
  );
};

const DraggableMasonryExample: React.FC<DraggableExampleProps> = ({ items: initialItems, lineProps }) => {
  const [items, setItems] = useState<INewsFeedItem[]>(initialItems);
  return (
    <NewsFeed
      layout="masonry"
      items={items}
      draggable
      onItemsReorder={setItems}
      {...lineProps}
    />
  );
};

const DraggableFeatureExample: React.FC<DraggableExampleProps> = ({ items: initialItems, lineProps }) => {
  const [items, setItems] = useState<INewsFeedItem[]>(initialItems);
  return (
    <NewsFeed
      layout="feature"
      items={items}
      draggable
      onItemsReorder={setItems}
      {...lineProps}
    />
  );
};

export const NewsFeedShowcase: React.FC = () => {
  const [headlineLines, setHeadlineLines] = useState<number | undefined>(undefined);
  const [bodyLines, setBodyLines] = useState<number | undefined>(undefined);
  const toasterId = useId('news-feed-toaster');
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

  const lineProps = {
    headlineLines: headlineLines,
    bodyLines: bodyLines,
    showCardSettings: true,
    showShare: true,
    onShare: handleShare,
  };

  return (
    <Stack direction="vertical" gap="l">
      <Toaster toasterId={toasterId} position="top-end" />
      <PageHeader
        title="NewsFeed"
        description="A multi-layout news feed control that adapts to its container width. Automatically switches from full news cards to compact cards on narrow containers. Supports 9 layouts: grid, list, filmstrip, marquee, carousel, mosaic, feature, masonry, and trending."
      />

      {/* ─── Live line-clamp controls ─── */}
      <Stack
        direction="horizontal"
        gap="xl"
        alignItems="center"
        style={{
          padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalXL}`,
          background: tokens.colorNeutralBackground2,
          borderRadius: '8px',
          flexWrap: 'wrap',
        }}
      >
        <Stack direction="vertical" gap="xs" style={{ minWidth: 200 }}>
          <Label size="small" style={{ color: tokens.colorNeutralForeground2 }}>
            Headline lines: <strong style={{ color: tokens.colorNeutralForeground1 }}>{headlineLines ?? 'auto'}</strong>
          </Label>
          <Slider
            min={0}
            max={2}
            step={1}
            value={headlineLines ?? 0}
            onChange={(_, data) => setHeadlineLines(data.value === 0 ? undefined : data.value)}
            style={{ width: 200 }}
          />
          <Stack direction="horizontal" gap="xs" style={{ justifyContent: 'space-between', width: 200 }}>
            <Label size="small" style={{ color: tokens.colorNeutralForeground3 }}>auto</Label>
            <Label size="small" style={{ color: tokens.colorNeutralForeground3 }}>1</Label>
            <Label size="small" style={{ color: tokens.colorNeutralForeground3 }}>2</Label>
          </Stack>
        </Stack>

        <Stack direction="vertical" gap="xs" style={{ minWidth: 200 }}>
          <Label size="small" style={{ color: tokens.colorNeutralForeground2 }}>
            Body lines: <strong style={{ color: tokens.colorNeutralForeground1 }}>{bodyLines ?? 'auto'}</strong>
          </Label>
          <Slider
            min={0}
            max={5}
            step={1}
            value={bodyLines ?? 0}
            onChange={(_, data) => setBodyLines(data.value === 0 ? undefined : data.value)}
            style={{ width: 200 }}
          />
          <Stack direction="horizontal" gap="xs" style={{ justifyContent: 'space-between', width: 200 }}>
            <Label size="small" style={{ color: tokens.colorNeutralForeground3 }}>auto</Label>
            {[1, 2, 3, 4, 5].map((n) => (
              <Label key={n} size="small" style={{ color: tokens.colorNeutralForeground3 }}>{n}</Label>
            ))}
          </Stack>
        </Stack>
      </Stack>

      {/* ─── Grid ─── */}
      <ShowcaseSection
        title="Grid"
        description="A responsive CSS grid of news cards — 3 columns on desktop, 2 on tablet, 1 on mobile. Ideal for category pages, 'latest news' sections, and dashboards."
        properties={newsFeedProps}
        code={newsFeedGridCodeSample}
      >
        <NewsFeed layout="grid" items={newsFeedItems.slice(0, 6)} {...lineProps} />
      </ShowcaseSection>

      {/* ─── List ─── */}
      <ShowcaseSection
        title="List"
        description="A clean, dense vertical list of compact news cards separated by dividers. Always renders compact cards regardless of container width — perfect for sidebars and dashboards."
        properties={newsFeedItemProps}
        code={newsFeedListCodeSample}
      >
        <NewsFeed layout="list" items={shortNewsFeedItems} {...lineProps} />
      </ShowcaseSection>

      {/* ─── Filmstrip ─── */}
      <ShowcaseSection
        title="Filmstrip"
        description="A horizontally scrollable strip of news cards with scroll-snap support. Excellent for topic carousels, trending sections, and mobile-first layouts."
        properties={newsFeedProps}
        code={newsFeedFilmstripCodeSample}
      >
        <NewsFeed layout="filmstrip" items={carouselNewsFeedItems} {...lineProps} />
      </ShowcaseSection>

      {/* ─── Marquee Vertical ─── */}
      <ShowcaseSection
        title="Marquee"
        description="An auto-scrolling vertical ticker of compact cards that pauses on hover. Great for digital signage, news tickers, and live dashboards."
        properties={newsFeedProps}
        code={newsFeedMarqueeCodeSample}
      >
        <div style={{ height: 340, overflow: 'hidden' }}>
          <NewsFeed layout="marquee" items={marqueeNewsFeedItems} {...lineProps} />
        </div>
      </ShowcaseSection>

      {/* ─── Marquee Horizontal ─── */}
      <ShowcaseSection
        title="Marquee Horizontal"
        description="An auto-scrolling horizontal strip of full NewsCards that pauses on hover. Ideal for featured news tickers and digital signage banners."
        properties={newsFeedProps}
        code={newsFeedMarqueeHorizontalCodeSample}
      >
        <NewsFeed layout="marquee" marqueeDirection="horizontal" items={marqueeNewsFeedItems} {...lineProps} />
      </ShowcaseSection>

      {/* ─── Carousel ─── */}
      <ShowcaseSection
        title="Carousel"
        description="A touch-and-drag Embla carousel showing 3 cards on desktop, 2 on tablet, and 1 on mobile. Ideal for featured news sections and content sliders."
        properties={newsFeedProps}
        code={newsFeedCarouselCodeSample}
      >
        <NewsFeed layout="carousel" items={carouselNewsFeedItems} {...lineProps} />
      </ShowcaseSection>

      {/* ─── Feature ─── */}
      <ShowcaseSection
        title="Feature"
        description="Two alternating rows that mix BigCard overlays with NewsCards. Row 1: BigCard + 2 NewsCards. Row 2: 2 NewsCards + BigCard. Creates visual rhythm and hierarchy."
        properties={newsFeedProps}
        code={newsFeedFeatureCodeSample}
      >
        <NewsFeed layout="feature" items={newsFeedItems.slice(0, 6)} {...lineProps} />
      </ShowcaseSection>

      {/* ─── Masonry ─── */}
      <ShowcaseSection
        title="Masonry"
        description="A CSS-columns masonry grid where every card renders at its natural height. Cards flow top-to-bottom within each column with no whitespace gaps — 3 columns on desktop, 2 on tablet, 1 on mobile."
        properties={newsFeedProps}
        code={newsFeedMasonryCodeSample}
      >
        <NewsFeed layout="masonry" items={masonryNewsFeedItems.slice(0, 10)} {...lineProps} />
      </ShowcaseSection>

      {/* ─── Trending ─── */}
      <ShowcaseSection
        title="Trending"
        description="A self-contained trending news widget — titled card header, ranked compact items with thumbnails, category labels, and inset dividers. Pass height to make the list scrollable."
        properties={newsFeedProps}
        code={newsFeedTrendingCodeSample}
      >
        <NewsFeed layout="trending" items={shortNewsFeedItems} {...lineProps} />
      </ShowcaseSection>

      {/* ─── Large datasets — scrollable container ─── */}
      <ShowcaseSection
        title="Scrollable — 15 items (Grid)"
        description="Pass the height prop to give the feed a fixed height and enable vertical scrolling. Any layout supports any number of items — the container scrolls to reveal them all."
        properties={newsFeedProps}
        code={newsFeedScrollable15CodeSample}
      >
        <NewsFeed layout="grid" items={newsFeedItems15} height="700px" {...lineProps} />
      </ShowcaseSection>

      <ShowcaseSection
        title="Scrollable — 50 items (Feature)"
        description="The feature layout chunks every 6 items into a pair of alternating rows. 50 items produce 8 full row-pairs plus a partial — all reachable by scrolling."
        properties={newsFeedProps}
        code={newsFeedScrollable50CodeSample}
      >
        <NewsFeed layout="feature" items={newsFeedItems50} height="600px" {...lineProps} />
      </ShowcaseSection>

      {/* ─── Draggable Grid ─── */}
      <ShowcaseSection
        title="Draggable — Grid"
        description="Add the draggable prop to enable drag-and-drop reordering via a handle in the top-left corner of each card. Use onItemsReorder to persist the new order in state."
        properties={newsFeedProps}
        code={newsFeedDraggableGridCodeSample}
      >
        <DraggableGridExample items={newsFeedItems.slice(0, 6)} lineProps={lineProps} />
      </ShowcaseSection>

      {/* ─── Draggable List ─── */}
      <ShowcaseSection
        title="Draggable — List"
        description="Drag-and-drop reordering also works in the list layout. Compact cards can be repositioned by dragging the handle on the left."
        properties={newsFeedProps}
        code={newsFeedDraggableListCodeSample}
      >
        <DraggableListExample items={shortNewsFeedItems} lineProps={lineProps} />
      </ShowcaseSection>

      {/* ─── Draggable Masonry ─── */}
      <ShowcaseSection
        title="Draggable — Masonry"
        description="Reorder cards in the masonry layout. Items flow top-to-bottom across CSS columns — dragging repositions an item in the flat order which then re-flows naturally."
        properties={newsFeedProps}
        code={newsFeedDraggableMasonryCodeSample}
      >
        <DraggableMasonryExample items={masonryNewsFeedItems.slice(0, 10)} lineProps={lineProps} />
      </ShowcaseSection>

      {/* ─── Draggable Feature ─── */}
      <ShowcaseSection
        title="Draggable — Feature"
        description="Reorder the 6-item feature grid. Swapping cards changes which item occupies the BigCard positions (index 0 and 5) versus the standard NewsCard positions."
        properties={newsFeedProps}
        code={newsFeedDraggableFeatureCodeSample}
      >
        <DraggableFeatureExample items={newsFeedItems.slice(0, 6)} lineProps={lineProps} />
      </ShowcaseSection>

      <ShowcaseSection
        title="Scrollable — 100 items (Masonry)"
        description="Stress test: 100 items in the masonry layout. Cards flow top-to-bottom across CSS columns at their natural height, repeating until all items are shown."
        properties={newsFeedProps}
        code={newsFeedScrollable100CodeSample}
      >
        <NewsFeed layout="masonry" items={newsFeedItems100} height="720px" {...lineProps} />
      </ShowcaseSection>
    </Stack>
  );
};
