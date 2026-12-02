import * as React from 'react';
import { EventCardCompact } from '../../EventCardCompact';
import { IEventFeedLayoutProps } from '../IEventFeedProps';
import { useEventFeedStyles } from '../useEventFeedStyles';
import { DraggableFeedCard } from '../../NewsFeed/DraggableFeedCard';
import { useLocalization } from '../../../localization';

/**
 * List layout — a clean vertical list of compact event cards.
 * Always uses EventCardCompact regardless of screen width.
 * Best for sidebars, dashboards, or any narrow container.
 */
export const EventFeedList: React.FC<IEventFeedLayoutProps> = ({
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
  const { listRoot } = useEventFeedStyles(containerWidth);
  const localizationContext = useLocalization();
  const resolvedLocale =  locale ?? localizationContext?.locale ?? navigator.language;
  if (!items.length) return null;

  return (
    <div className={listRoot}>
      {items.map((item) => (
        <DraggableFeedCard key={item.id} id={item.id} draggable={draggable}>
          <EventCardCompact
            item={item}
            linkUrl={item.linkUrl}
            locale={resolvedLocale}
            timeZone={timeZone}
            imageWidth={160}
            height={160}
            variant="flat"
            maxWidth="100%"
            headlineLines={headlineLines}
            descriptionLines={descriptionLines}
            showDescription={showDescription}
            showMeta={showMeta}
            showLocation={showLocation}
            showOrganizer={showOrganizer}
            showAttendees={showAttendees}
            showStatus={showStatus}
            onClick={onClick}
          />
        </DraggableFeedCard>
      ))}
    </div>
  );
};
