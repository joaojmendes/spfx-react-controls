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
} from "@dnd-kit/sortable";
import { arrayMove } from "@dnd-kit/sortable";

import { Stack } from "../Stack";
import { INewsFeedProps, INewsFeedItem } from "./INewsFeedProps";
import { useNewsFeedStyles } from "./useNewsFeedStyles";
import { NewsFeedGrid } from "./layouts/NewsFeedGrid";
import { NewsFeedList } from "./layouts/NewsFeedList";
import { NewsFeedFilmstrip } from "./layouts/NewsFeedFilmstrip";
import { NewsFeedMarquee } from "./layouts/NewsFeedMarquee";
import { NewsFeedCarousel } from "./layouts/NewsFeedCarousel";
import { NewsFeedFeature } from "./layouts/NewsFeedFeature";
import { NewsFeedMasonry } from "./layouts/NewsFeedMasonry";
import { NewsFeedTrending } from "./layouts/NewsFeedTrending";
import { useNewsFeedStrings } from "../../hooks/useLocalizationStrings";
import { NewsCardCompact } from "../NewsCardCompact";
import { NewsCard } from "../NewsCard";

/** Layouts that support drag-and-drop reordering. */
const SORTABLE_LAYOUTS = new Set(["grid", "list", "masonry", "feature"]);

/**
 * NewsFeed
 *
 * A multi-layout news feed control that renders `INewsFeedItem` collections
 * using NewsCard, NewsBigCard, and NewsCardCompact depending on the chosen
 * layout and the measured container width.
 *
 * Automatically switches from full cards to compact cards on narrow containers
 * so the feed is always readable on mobile without any extra configuration.
 *
 * @example
 * ```tsx
 * <NewsFeed layout="grid" items={myNewsItems} />
 * ```
 */
export const NewsFeed = (props: INewsFeedProps) => {
  const strings = useNewsFeedStrings();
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
    bodyLines,
    showBodyText,
    showAuthorDate,
    showStats,
    showComments,
    showShare,
    onShare,
    onClick,
    showCardSettings,
    draggable = false,
    onItemsReorder,
  } = props;

  const ref = React.useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = React.useState(0);
  const [orderedItems, setOrderedItems] =
    React.useState<INewsFeedItem[]>(items);
  const [activeItem, setActiveItem] = React.useState<INewsFeedItem | null>(
    null,
  );
  const feedStyles = useNewsFeedStyles(containerWidth);

  // Keep orderedItems in sync when items prop changes from outside
  React.useEffect(() => {
    setOrderedItems(items);
  }, [items]);

  // Measure container width and keep it in sync with ResizeObserver.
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
    locale,
    timeZone,
    marqueeDirection,
    height,
    headlineLines,
    bodyLines,
    showBodyText,
    showAuthorDate,
    showStats,
    showComments,
    showShare,
    onShare,
    onClick,
    showCardSettings,
    draggable: isSortable,
  };

  const renderLayout = () => {
    switch (layout) {
      case "grid":
        return <NewsFeedGrid {...layoutProps} />;
      case "list":
        return <NewsFeedList {...layoutProps} />;
      case "filmstrip":
        return <NewsFeedFilmstrip {...layoutProps} />;
      case "marquee":
        return <NewsFeedMarquee {...layoutProps} />;
      case "carousel":
        return <NewsFeedCarousel {...layoutProps} />;
      case "feature":
        return <NewsFeedFeature {...layoutProps} />;
      case "masonry":
        return <NewsFeedMasonry {...layoutProps} />;
      case "trending":
        return <NewsFeedTrending {...layoutProps} />;
      default:
        return <NewsFeedGrid {...layoutProps} />;
    }
  };

  const feedContent = (
    <Stack
      ref={ref}
      width="100%"
      role="region"
      aria-label={strings.ariaLabel}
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
              <NewsCardCompact
                item={activeItem}
                locale={locale}
                timeZone={timeZone}
                maxWidth="600px"
                variant="flat"
              />
            ) : (
              <NewsCard
                item={activeItem}
                locale={locale}
                timeZone={timeZone}
                maxWidth="320px"
                variant="default"
              />
            )}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
};
