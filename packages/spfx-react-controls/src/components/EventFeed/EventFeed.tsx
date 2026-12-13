import * as React from "react";
import { ResizeObserver } from "@juggle/resize-observer";
import { mergeClasses } from "@fluentui/react-components";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

import { Stack } from "../Stack";
import { EventCard } from "../EventCard";
import { EventCardCompact } from "../EventCardCompact";
import { IEventFeedProps, IEventFeedItem } from "./IEventFeedProps";
import { useEventFeedStyles } from "./useEventFeedStyles";
import { EventFeedGrid } from "./layouts/EventFeedGrid";
import { EventFeedList } from "./layouts/EventFeedList";
import { EventFeedFilmstrip } from "./layouts/EventFeedFilmstrip";
import { EventFeedMarquee } from "./layouts/EventFeedMarquee";
import { EventFeedCarousel } from "./layouts/EventFeedCarousel";
import { EventFeedFeature } from "./layouts/EventFeedFeature";
import { EventFeedMasonry } from "./layouts/EventFeedMasonry";
import { EventFeedAgenda } from "./layouts/EventFeedAgenda";
import { EventFeedMiniList } from "./layouts/EventFeedMiniList";
import { useEventFeedStrings, useLocalization } from "../..";

/** Layouts that support drag-and-drop reordering. */
const SORTABLE_LAYOUTS = new Set(["grid", "list", "masonry", "feature"]);

/**
 * EventFeed
 *
 * A multi-layout event feed control that renders `IEventFeedItem` collections
 * using EventCard, EventBigCard, and EventCardCompact depending on the chosen
 * layout and the measured container width.
 *
 * Automatically adapts to the container width so the feed is readable at any
 * size without extra configuration.
 *
 * @example
 * ```tsx
 * <EventFeed layout="grid" items={myEventItems} />
 * ```
 */
export const EventFeed = (props: IEventFeedProps) => {
  const {
    items,
    layout = "grid",
    marqueeDirection = "vertical",
    className,
    styles,
    locale = navigator.language,
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone,
    height,
    headlineLines,
    descriptionLines,
    showDescription,
    showMeta,
    showLocation,
    showOrganizer,
    showAttendees,
    showStatus,
    onClick,
    draggable = false,
    onItemsReorder,
  } = props;

  const ref = React.useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = React.useState(0);
  const [orderedItems, setOrderedItems] =
    React.useState<IEventFeedItem[]>(items);
  const [activeItem, setActiveItem] = React.useState<IEventFeedItem | null>(
    null,
  );
  const feedStyles = useEventFeedStyles(containerWidth);
  const eventFeedStrings = useEventFeedStrings();
  const localizationContext = useLocalization();
  const resolvedLocale = locale ?? localizationContext?.locale;
  React.useEffect(() => {
    setOrderedItems(items);
  }, [items]);

  React.useEffect(() => {
    if (!ref.current) return;

    setContainerWidth(ref.current.clientWidth);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width } = entry.contentRect;
        if (width > 0) setContainerWidth(width);
      }
    });

    resizeObserver.observe(ref.current);
    return () => resizeObserver.disconnect();
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    const found = orderedItems.find((i) => i.id === event.active.id);
    setActiveItem(found ?? null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveItem(null);
    if (over && active.id !== over.id) {
      const oldIndex = orderedItems.findIndex((i) => i.id === active.id);
      const newIndex = orderedItems.findIndex((i) => i.id === over.id);
      const reordered = arrayMove(orderedItems, oldIndex, newIndex);
      setOrderedItems(reordered);
      onItemsReorder?.(reordered);
    }
  };

  const isSortable = draggable && SORTABLE_LAYOUTS.has(layout);
  const layoutProps = {
    items: orderedItems,
    containerWidth,
    locale: resolvedLocale,
    timeZone,
    marqueeDirection,
    height,
    headlineLines,
    descriptionLines,
    showDescription,
    showMeta,
    showLocation,
    showOrganizer,
    showAttendees,
    showStatus,
    onClick,
    draggable: isSortable,
  };

  const renderLayout = () => {
    switch (layout) {
      case "grid":
        return <EventFeedGrid {...layoutProps} />;
      case "list":
        return <EventFeedList {...layoutProps} />;
      case "filmstrip":
        return <EventFeedFilmstrip {...layoutProps} />;
      case "marquee":
        return <EventFeedMarquee {...layoutProps} />;
      case "carousel":
        return <EventFeedCarousel {...layoutProps} />;
      case "feature":
        return <EventFeedFeature {...layoutProps} />;
      case "masonry":
        return <EventFeedMasonry {...layoutProps} />;
      case "agenda":
        return <EventFeedAgenda {...layoutProps} />;
      case "minilist":
        return <EventFeedMiniList {...layoutProps} />;
      default:
        return <EventFeedGrid {...layoutProps} />;
    }
  };

  const feedContent = (
    <Stack
      ref={ref}
      width="100%"
      role="region"
      aria-label={eventFeedStrings.ariaLabel}
      className={mergeClasses(className, feedStyles.scrollableRoot)}
      style={{
        ...styles,
        ...(height !== undefined ? { height } : { height: "auto" }),
      }}
    >
      {renderLayout()}
    </Stack>
  );

  if (!isSortable) return feedContent;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={orderedItems.map((i) => i.id)}
        strategy={rectSortingStrategy}
      >
        {feedContent}
      </SortableContext>
      <DragOverlay dropAnimation={{ duration: 200, easing: "ease" }}>
        {activeItem && (
          <div
            style={{
              opacity: 0.9,
              boxShadow: "0 8px 24px rgba(0,0,0,0.22)",
              pointerEvents: "none",
            }}
          >
            {layout === "list" ? (
              <EventCardCompact
                item={activeItem}
                locale={resolvedLocale}
                timeZone={timeZone}
                maxWidth="600px"
                variant="flat"
              />
            ) : (
              <EventCard
                item={activeItem}
                locale={resolvedLocale}
                timeZone={timeZone}
                maxWidth="280px"
              />
            )}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
};
