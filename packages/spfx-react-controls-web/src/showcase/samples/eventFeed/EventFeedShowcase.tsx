import React, { useState } from 'react';
import { EventFeed, IEventFeedItem, IEventItem, Stack } from '@spteck/spfx-react-controls';
import { Label, Slider, tokens, Toaster, useToastController, useId, Toast, ToastTitle, ToastBody } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { eventFeedProps, eventFeedItemProps } from '../../data/componentProps';
import {
  eventFeedGridCodeSample,
  eventFeedListCodeSample,
  eventFeedFilmstripCodeSample,
  eventFeedMarqueeCodeSample,
  eventFeedMarqueeHorizontalCodeSample,
  eventFeedCarouselCodeSample,
  eventFeedFeatureCodeSample,
  eventFeedMasonryCodeSample,
  eventFeedScrollable15CodeSample,
  eventFeedScrollable50CodeSample,
  eventFeedScrollable100CodeSample,
  eventFeedScrollableListCodeSample,
  eventFeedDraggableGridCodeSample,
  eventFeedDraggableListCodeSample,
  eventFeedDraggableMasonryCodeSample,
  eventFeedDraggableFeatureCodeSample,
  eventFeedAgendaCodeSample,
} from '../../data/eventFeedShowcaseCodeSamples';
import {
  eventFeedItems,
  shortEventFeedItems,
  marqueeEventFeedItems,
  carouselEventFeedItems,
  eventFeedItems15,
  eventFeedItems50,
  eventFeedItems100,
  masonryEventFeedItems,
  agendaEventFeedItems,
} from '../../data/eventFeedShowcaseData';

interface DraggableExampleProps {
  items: IEventFeedItem[];
  lineProps: { headlineLines?: number; descriptionLines?: number; showDescription?: boolean };
}

const DraggableGridExample: React.FC<DraggableExampleProps> = ({ items: initialItems, lineProps }) => {
  const [items, setItems] = useState<IEventFeedItem[]>(initialItems);
  return (
    <EventFeed
      layout="grid"
      items={items}
      draggable
      onItemsReorder={setItems}
      {...lineProps}
    />
  );
};

const DraggableListExample: React.FC<DraggableExampleProps> = ({ items: initialItems, lineProps }) => {
  const [items, setItems] = useState<IEventFeedItem[]>(initialItems);
  return (
    <EventFeed
      layout="list"
      items={items}
      draggable
      onItemsReorder={setItems}
      {...lineProps}
    />
  );
};

const DraggableMasonryExample: React.FC<DraggableExampleProps> = ({ items: initialItems, lineProps }) => {
  const [items, setItems] = useState<IEventFeedItem[]>(initialItems);
  return (
    <EventFeed
      layout="masonry"
      items={items}
      draggable
      onItemsReorder={setItems}
      {...lineProps}
    />
  );
};

const DraggableFeatureExample: React.FC<DraggableExampleProps> = ({ items: initialItems, lineProps }) => {
  const [items, setItems] = useState<IEventFeedItem[]>(initialItems);
  return (
    <EventFeed
      layout="feature"
      items={items}
      draggable
      onItemsReorder={setItems}
      {...lineProps}
    />
  );
};

export const EventFeedShowcase: React.FC = () => {
  const [headlineLines, setHeadlineLines] = useState<number | undefined>(undefined);
  const [descriptionLines, setDescriptionLines] = useState<number | undefined>(undefined);
  const toasterId = useId('event-feed-toaster');
  const { dispatchToast } = useToastController(toasterId);

  const handleClick = (item: IEventItem) => {
    dispatchToast(
      <Toast>
        <ToastTitle>Event clicked</ToastTitle>
        <ToastBody subtitle={item.category ?? ''}>{item.title}</ToastBody>
      </Toast>,
      { intent: 'info', timeout: 3000 }
    );
  };

  const lineProps = {
    headlineLines,
    descriptionLines,
    showDescription: true,
    showOrganizer: true,
  };

  return (
    <Stack direction="vertical" gap="l">
      <Toaster toasterId={toasterId} position="top-end" />
      <PageHeader
        title="EventFeed"
        description="A multi-layout event feed control that adapts to its container width. Automatically switches from full event cards to compact cards on narrow containers. Supports 8 layouts: grid, list, filmstrip, marquee, carousel, feature, masonry, and agenda."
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
            Description lines: <strong style={{ color: tokens.colorNeutralForeground1 }}>{descriptionLines ?? 'auto'}</strong>
          </Label>
          <Slider
            min={0}
            max={5}
            step={1}
            value={descriptionLines ?? 0}
            onChange={(_, data) => setDescriptionLines(data.value === 0 ? undefined : data.value)}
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
        description="A responsive CSS grid of event cards — 3 columns on desktop, 2 on tablet, 1 on mobile. Ideal for event listings, calendars, and dashboards."
        properties={eventFeedProps}
        code={eventFeedGridCodeSample}
      >
        <EventFeed layout="grid" items={eventFeedItems.slice(0, 6)} {...lineProps} />
      </ShowcaseSection>

      {/* ─── List ─── */}
      <ShowcaseSection
        title="List"
        description="A clean, dense vertical list of compact event cards separated by dividers. Always renders compact cards regardless of container width — perfect for sidebars and dashboards."
        properties={eventFeedItemProps}
        code={eventFeedListCodeSample}
      >
        <EventFeed layout="list" items={shortEventFeedItems} {...lineProps} />
      </ShowcaseSection>

      {/* ─── Filmstrip ─── */}
      <ShowcaseSection
        title="Filmstrip"
        description="A horizontally scrollable strip of event cards with scroll-snap support. Excellent for event carousels, upcoming highlights, and mobile-first layouts."
        properties={eventFeedProps}
        code={eventFeedFilmstripCodeSample}
      >
        <EventFeed layout="filmstrip" items={carouselEventFeedItems} {...lineProps} />
      </ShowcaseSection>

      {/* ─── Marquee Vertical ─── */}
      <ShowcaseSection
        title="Marquee"
        description="An auto-scrolling vertical ticker of compact event cards that pauses on hover. Great for digital signage, lobby displays, and live event dashboards."
        properties={eventFeedProps}
        code={eventFeedMarqueeCodeSample}
      >
        <div style={{ height: 340, overflow: 'hidden' }}>
          <EventFeed layout="marquee" items={marqueeEventFeedItems} {...lineProps} />
        </div>
      </ShowcaseSection>

      {/* ─── Marquee Horizontal ─── */}
      <ShowcaseSection
        title="Marquee Horizontal"
        description="An auto-scrolling horizontal strip of full EventCards that pauses on hover. Ideal for event ticker banners and digital signage."
        properties={eventFeedProps}
        code={eventFeedMarqueeHorizontalCodeSample}
      >
        <EventFeed layout="marquee" marqueeDirection="horizontal" items={marqueeEventFeedItems} {...lineProps} />
      </ShowcaseSection>

      {/* ─── Carousel ─── */}
      <ShowcaseSection
        title="Carousel"
        description="A touch-and-drag Embla carousel showing 3 cards on desktop, 2 on tablet, and 1 on mobile. Ideal for featured event sections and content sliders."
        properties={eventFeedProps}
        code={eventFeedCarouselCodeSample}
      >
        <EventFeed layout="carousel" items={carouselEventFeedItems} {...lineProps} />
      </ShowcaseSection>

      {/* ─── Feature ─── */}
      <ShowcaseSection
        title="Feature"
        description="Two alternating rows that mix EventBigCard overlays with EventCards. Row 1: EventBigCard (cols 1–3) + 2 EventCards. Row 2: 2 EventCards + EventBigCard (cols 5–7). Creates visual hierarchy for featured events."
        properties={eventFeedProps}
        code={eventFeedFeatureCodeSample}
      >
        <EventFeed layout="feature" items={eventFeedItems.slice(0, 6)} {...lineProps} />
      </ShowcaseSection>

      {/* ─── Masonry ─── */}
      <ShowcaseSection
        title="Masonry"
        description="A CSS-columns masonry grid where every card renders at its natural height. Cards flow top-to-bottom within each column with no whitespace gaps — 3 columns on desktop, 2 on tablet, 1 on mobile."
        properties={eventFeedProps}
        code={eventFeedMasonryCodeSample}
      >
        <EventFeed layout="masonry" items={masonryEventFeedItems} {...lineProps} />
      </ShowcaseSection>

      {/* ─── Large datasets — scrollable container ─── */}
      <ShowcaseSection
        title="Scrollable — 15 items (Grid)"
        description="Pass the height prop to give the feed a fixed height and enable vertical scrolling. Any layout supports any number of items — the container scrolls to reveal them all."
        properties={eventFeedProps}
        code={eventFeedScrollable15CodeSample}
      >
        <EventFeed layout="grid" items={eventFeedItems15} height="700px" {...lineProps} />
      </ShowcaseSection>

      <ShowcaseSection
        title="Scrollable — 50 items (Feature)"
        description="The feature layout chunks every 6 items into a pair of alternating rows. 50 items produce 8 full row-pairs plus a partial — all reachable by scrolling."
        properties={eventFeedProps}
        code={eventFeedScrollable50CodeSample}
      >
        <EventFeed layout="feature" items={eventFeedItems50} height="600px" {...lineProps} />
      </ShowcaseSection>

      {/* ─── Scrollable List ─── */}
      <ShowcaseSection
        title="Scrollable — List"
        description="The list layout with a fixed height becomes a compact scrollable event list — ideal for sidebars, dashboards, and panels where vertical space is limited."
        properties={eventFeedProps}
        code={eventFeedScrollableListCodeSample}
      >
        <EventFeed layout="list" items={eventFeedItems15} height="500px" {...lineProps} />
      </ShowcaseSection>

      {/* ─── Draggable Grid ─── */}
      <ShowcaseSection
        title="Draggable — Grid"
        description="Add the draggable prop to enable drag-and-drop reordering via a handle in the top-left corner of each card. Use onItemsReorder to persist the new order in state."
        properties={eventFeedProps}
        code={eventFeedDraggableGridCodeSample}
      >
        <DraggableGridExample items={eventFeedItems.slice(0, 6)} lineProps={lineProps} />
      </ShowcaseSection>

      {/* ─── Draggable List ─── */}
      <ShowcaseSection
        title="Draggable — List"
        description="Drag-and-drop reordering also works in the list layout. Compact cards can be repositioned by dragging the handle on the left."
        properties={eventFeedProps}
        code={eventFeedDraggableListCodeSample}
      >
        <DraggableListExample items={shortEventFeedItems} lineProps={lineProps} />
      </ShowcaseSection>

      {/* ─── Draggable Masonry ─── */}
      <ShowcaseSection
        title="Draggable — Masonry"
        description="Reorder cards in the masonry layout. Items flow top-to-bottom across CSS columns — dragging repositions an item in the flat order which then re-flows naturally."
        properties={eventFeedProps}
        code={eventFeedDraggableMasonryCodeSample}
      >
        <DraggableMasonryExample items={masonryEventFeedItems.slice(0, 10)} lineProps={lineProps} />
      </ShowcaseSection>

      {/* ─── Draggable Feature ─── */}
      <ShowcaseSection
        title="Draggable — Feature"
        description="Reorder the 6-item feature grid. Swapping cards changes which item occupies the EventBigCard positions (index 0 and 5) versus the standard EventCard positions."
        properties={eventFeedProps}
        code={eventFeedDraggableFeatureCodeSample}
      >
        <DraggableFeatureExample items={eventFeedItems.slice(0, 6)} lineProps={lineProps} />
      </ShowcaseSection>

      {/* ─── Agenda ─── */}
      <ShowcaseSection
        title="Agenda"
        description="Chronological day-by-day list view, similar to Google Calendar or Outlook's agenda. Events are grouped by date with a labelled header showing the day name and date bubble. Pass the height prop to enable vertical scrolling."
        properties={eventFeedProps}
        code={eventFeedAgendaCodeSample}
      >
        <EventFeed layout="agenda" items={agendaEventFeedItems} height="600px" {...lineProps} />
      </ShowcaseSection>

      {/* ─── 100-item stress test ─── */}
      <ShowcaseSection
        title="Scrollable — 100 items (Masonry)"
        description="Stress test: 100 items in the masonry layout. Cards flow top-to-bottom across CSS columns at their natural height, repeating until all items are shown."
        properties={eventFeedProps}
        code={eventFeedScrollable100CodeSample}
      >
        <EventFeed layout="masonry" items={eventFeedItems100} height="720px" {...lineProps} />
      </ShowcaseSection>
    </Stack>
  );
};
