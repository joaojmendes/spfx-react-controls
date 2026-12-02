import * as React from 'react';
import { Carousel } from '../../Carousel';
import { NewsCard } from '../../NewsCard';
import { INewsFeedLayoutProps } from '../INewsFeedProps';

/**
 * Carousel layout — an Embla-powered carousel of full NewsCard items.
 *
 * The carousel adapts to the container width and supports touch/drag
 * for mobile. Number of visible items scales with container width.
 */
export const NewsFeedCarousel: React.FC<INewsFeedLayoutProps> = ({
  items,
  containerWidth,
  locale,
  timeZone,
  headlineLines,
  bodyLines,
  showBodyText,
  showAuthorDate,
  showStats,
  showComments,
  showShare,
  onShare,
  onClick,
}) => {
  if (!items.length) return null;

  const isMobile = containerWidth > 0 && containerWidth < 480;
  const isTablet = containerWidth > 0 && containerWidth < 768;
  const numberToShow = isMobile ? 1 : isTablet ? 2 : 3;

  const slides = items.map((item) => (
    <NewsCard
      key={item.id}
      item={item}
      linkUrl={item.linkUrl}
      locale={locale}
      timeZone={timeZone}
      maxWidth="100%"
      headlineLines={headlineLines}
      bodyLines={bodyLines}
      showBodyText={showBodyText}
      showAuthorDate={showAuthorDate}
      showStats={showStats}
      showComments={showComments}
      showShare={showShare}
      onShare={onShare}
      onClick={onClick}
    />
  ));

  return (
    <Carousel
      items={slides}
      numberItensToShow={numberToShow}
    />
  );
};
