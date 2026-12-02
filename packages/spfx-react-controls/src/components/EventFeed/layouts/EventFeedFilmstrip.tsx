import * as React from 'react';
import { EventCard } from '../../EventCard';
import { IEventFeedLayoutProps } from '../IEventFeedProps';
import { useEventFeedStyles } from '../useEventFeedStyles';
import { useEventFeedStrings, useLocalization } from '../../..';

/**
 * Filmstrip layout — a horizontally scrollable strip of EventCard items.
 *
 * Each card has a fixed width with scroll-snap so users can swipe / drag
 * through the items. Works naturally on all screen widths.
 */
export const EventFeedFilmstrip: React.FC<IEventFeedLayoutProps> = ({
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
}) => {
  const { filmstripRoot, filmstripItem } = useEventFeedStyles(containerWidth);
  const strings = useEventFeedStrings();
  const localizationContext = useLocalization();
  const resolvedLocale =  locale ?? localizationContext?.locale ?? navigator.language;
  if (!items.length) return null;

  return (
    <div className={filmstripRoot} role="region" aria-label={strings.filmstripAriaLabel}>
      {items.map((item, index) => (
        <div key={item.id} className={filmstripItem}>
          <EventCard
            item={item}
            linkUrl={item.linkUrl}
            variant={index % 4 === 0 ? 'overlay' : 'default'}
            locale={resolvedLocale}
            timeZone={timeZone}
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
        </div>
      ))}
    </div>
  );
};
