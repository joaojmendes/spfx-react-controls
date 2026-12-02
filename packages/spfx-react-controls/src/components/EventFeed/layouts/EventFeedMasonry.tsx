import * as React from 'react';
import { Stack } from '../../stack';
import { EventCard } from '../../EventCard';
import { EventBigCard } from '../../EventBigCard';
import { EventCardCompact } from '../../EventCardCompact';
import { IEventFeedLayoutProps } from '../IEventFeedProps';
import { useEventFeedStyles } from '../useEventFeedStyles';
import { DraggableFeedCard } from '../../NewsFeed/DraggableFeedCard';
import { useLocalization } from '../../..';

/**
 * Masonry layout — CSS-columns masonry grid where every card renders at its
 * natural height. Creates a Pinterest-like staggered grid.
 *
 * Desktop (≥768px): 3 columns.
 * Tablet  (480–768px): 2 columns.
 * Mobile  (<480px): 1 column of compact cards.
 *
 * Every 4th card (index % 4 === 0) renders as an EventBigCard overlay.
 */
export const EventFeedMasonry: React.FC<IEventFeedLayoutProps> = ({
  items,
  containerWidth,
  locale,
  timeZone,
  headlineLines,
  descriptionLines,
  showDescription,
  showMeta,
  showLocation,
  showOrganizer,
  showAttendees,
  showStatus,
  onClick,
  draggable,
}) => {
  const isMobile = containerWidth > 0 && containerWidth < 480;
  const { masonryRoot, masonryItem } = useEventFeedStyles(containerWidth);
  const localizationContext = useLocalization();
  const resolvedLocale =  locale ?? localizationContext?.locale ?? navigator.language;
  const sharedProps = {
    locale: resolvedLocale,
    timeZone,
    maxWidth: '100%' as const,
    headlineLines,
    descriptionLines,
    showDescription,
    showMeta,
    showLocation,
    showOrganizer,
    showAttendees,
    showStatus,
    onClick,
  };

  if (isMobile) {
    return (
      <Stack direction="vertical" gap="s" width="100%">
        {items.map((item) => (
          <DraggableFeedCard key={item.id} id={item.id} draggable={draggable}>
            <EventCardCompact
              item={item}
              linkUrl={item.linkUrl}
              variant="flat"
              imageWidth={160}
              height={160}
              {...sharedProps}
            />
          </DraggableFeedCard>
        ))}
      </Stack>
    );
  }

  return (
    <div className={masonryRoot}>
      {items.map((item, index) => (
        <DraggableFeedCard key={item.id} id={item.id} draggable={draggable} wrapperClassName={masonryItem}>
          {index % 4 === 0 ? (
            <EventBigCard
              item={item}
              linkUrl={item.linkUrl}
              variant="overlay"
              {...sharedProps}
            />
          ) : (
            <EventCard
              item={item}
              linkUrl={item.linkUrl}
              {...sharedProps}
            />
          )}
        </DraggableFeedCard>
      ))}
    </div>
  );
};
