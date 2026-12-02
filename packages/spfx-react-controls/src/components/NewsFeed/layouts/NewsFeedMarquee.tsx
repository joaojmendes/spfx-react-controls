import * as React from 'react';
import { Marquee } from '../../Marquee';
import { NewsCard } from '../../NewsCard';
import { NewsCardCompact } from '../../NewsCardCompact';
import { INewsFeedLayoutProps } from '../INewsFeedProps';
import { useNewsFeedStyles } from '../useNewsFeedStyles';

/**
 * Marquee layout — an auto-scrolling strip of news cards.
 *
 * - `vertical`   (default): compact cards scroll upward.
 * - `horizontal`: full NewsCards scroll sideways.
 */
export const NewsFeedMarquee: React.FC<INewsFeedLayoutProps> = ({
  items,
  containerWidth,
  locale,
  timeZone,
  marqueeDirection = 'vertical',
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
  const { marqueeRoot, marqueeItem, marqueeItemHorizontal } = useNewsFeedStyles(containerWidth);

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
              <NewsCard
                item={item}
                linkUrl={item.linkUrl}
                variant={index % 4 === 0 ? "overlay" : "default"}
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
            ) : (
              <NewsCardCompact
                item={item}
                linkUrl={item.linkUrl}
                variant={"flat"}
                locale={locale}
                timeZone={timeZone}
                maxWidth="100%"
                imageWidth={180}
                height={180}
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
            )}
          </div>
        ))}
      </Marquee>
    </div>
  );
};
