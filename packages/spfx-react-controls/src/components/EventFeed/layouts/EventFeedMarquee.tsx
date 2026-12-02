import * as React from 'react';
import { Marquee } from '../../Marquee';
import { EventCard } from '../../EventCard';
import { EventCardCompact } from '../../EventCardCompact';
import { IEventFeedLayoutProps } from '../IEventFeedProps';
import { useEventFeedStyles } from '../useEventFeedStyles';
import { useLocalization } from '../../../localization';

/**
 * Marquee layout — an auto-scrolling strip of event cards.
 *
 * - `vertical`   (default): compact cards scroll upward.
 * - `horizontal`: full EventCards scroll sideways.
 */
export const EventFeedMarquee: React.FC<IEventFeedLayoutProps> = ({
  items,
  containerWidth,
  locale,
  timeZone,
  marqueeDirection = 'vertical',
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
  const { marqueeRoot, marqueeItem, marqueeItemHorizontal } = useEventFeedStyles(containerWidth);
  const localizationContext = useLocalization();
  const resolvedLocale =  locale ??  localizationContext?.locale ?? navigator.language;
  if (!items.length) return null;

  const isHorizontal = marqueeDirection === 'horizontal';

  return (
    <div className={marqueeRoot}>
      <Marquee
        orientation={isHorizontal ? 'horizontal' : 'vertical'}
        duration={isHorizontal ? 40000 : 30000}
        pauseOnHover
        repeat={2}
        gap="0px"
        fadeEdgeSize="6%"
      >
        {items.map((item, index) => (
          <div key={item.id} className={isHorizontal ? marqueeItemHorizontal : marqueeItem}>
            {isHorizontal ? (
              <EventCard
                item={item}
                linkUrl={item.linkUrl}
                locale={resolvedLocale}
                timeZone={timeZone}
                variant={index % 4 === 0 ? 'overlay' : 'default'}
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
            ) : (
              <EventCardCompact
                item={item}
                linkUrl={item.linkUrl}
                locale={resolvedLocale}
                timeZone={timeZone}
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
            )}
          </div>
        ))}
      </Marquee>
    </div>
  );
};
