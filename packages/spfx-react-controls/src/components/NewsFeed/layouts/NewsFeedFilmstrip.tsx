import * as React from 'react';
import { NewsCard } from '../../NewsCard';
import { INewsFeedLayoutProps } from '../INewsFeedProps';
import { useNewsFeedStrings } from '../../../hooks/useLocalizationStrings';
import { useNewsFeedStyles } from '../useNewsFeedStyles';

/**
 * Filmstrip layout — a horizontally scrollable strip of NewsCard items.
 *
 * Each card has a fixed width with scroll-snap so users can swipe / drag
 * through the items. The strip adapts card width on mobile.
 * Works naturally on all screen widths.
 */
export const NewsFeedFilmstrip: React.FC<INewsFeedLayoutProps> = ({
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
  const { filmstripRoot, filmstripItem } = useNewsFeedStyles(containerWidth);
  const strings = useNewsFeedStrings();

  if (!items.length) return null;

  return (
    <div className={filmstripRoot} role="region" aria-label={strings.filmstripAriaLabel}>
      {items.map((item, index) => (
        <div key={item.id} className={filmstripItem}>
          <NewsCard
            item={item}
            linkUrl={item.linkUrl}
            variant={index % 4 === 0 ? "overlay" : "default"}
            locale={locale}
            timeZone={timeZone}
            headlineLines={headlineLines}
            bodyLines={bodyLines}
            showBodyText={showBodyText}
            showAuthorDate={showAuthorDate}
            showStats={showStats}
            showComments={showComments}
            showShare={showShare}
            onShare={onShare}
            onClick={onClick}
            maxWidth="100%"
            
          />
        </div>
      ))}
    </div>
  );
};
