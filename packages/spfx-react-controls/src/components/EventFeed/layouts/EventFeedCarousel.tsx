import * as React from 'react';
import { Carousel } from '../../Carousel';
import { EventCard } from '../../EventCard';
import { IEventFeedLayoutProps } from '../IEventFeedProps';
import { useLocalization } from '../../..';

/**
 * Carousel layout — an Embla-powered carousel of full EventCard items.
 *
 * Number of visible items scales with container width:
 * Mobile: 1 · Tablet: 2 · Desktop: 3
 */
export const EventFeedCarousel: React.FC<IEventFeedLayoutProps> = ({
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
  if (!items.length) return null;

  const isMobile = containerWidth > 0 && containerWidth < 480;
  const isTablet = containerWidth > 0 && containerWidth < 768;
  const numberToShow = isMobile ? 1 : isTablet ? 2 : 3;
  const localizationContext = useLocalization();
  const resolvedLocale =  locale ?? localizationContext?.locale ?? navigator.language;
  const slides = items.map((item, index) => (
    <EventCard
      key={item.id}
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
  ));

  return <Carousel items={slides} numberItensToShow={numberToShow} />;
};
