import * as React from "react";
import { Stack } from "../../Stack";
import { NewsCard } from "../../NewsCard";
import { NewsCardCompact } from "../../NewsCardCompact";
import { INewsFeedLayoutProps } from "../INewsFeedProps";
import { useNewsFeedStyles } from "../useNewsFeedStyles";
import { NewsBigCard } from "../../NewsBigCard";
import { DraggableFeedCard } from "../DraggableFeedCard";

/**
 * Masonry layout — CSS-columns masonry grid where every card renders at its
 * natural height. Cards flow top-to-bottom within each column with no
 * whitespace gaps between them, creating a Pinterest-like staggered grid.
 *
 * Desktop (≥768px): 3 columns.
 * Tablet  (480–768px): 2 columns.
 * Mobile  (<480px): 1 column of compact cards.
 */
export const NewsFeedMasonry: React.FC<INewsFeedLayoutProps> = ({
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
  draggable,
}) => {
  const isMobile = containerWidth > 0 && containerWidth < 480;
  const { masonryRoot, masonryItem } = useNewsFeedStyles(containerWidth);

  if (isMobile) {
    return (
      <Stack direction="vertical" gap="s" width="100%">
        {items.map((item) => (
          <DraggableFeedCard key={item.id} id={item.id} draggable={draggable}>
            <NewsCardCompact
              item={item}
              linkUrl={item.linkUrl}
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
          </DraggableFeedCard>
        ))}
      </Stack>
    );
  }

  return (
    <div className={masonryRoot}>
      {items.map((item, index) => (
        <DraggableFeedCard
          key={item.id}
          id={item.id}
          draggable={draggable}
          wrapperClassName={masonryItem}
        >
          {index % 4 === 0 ? (
            <NewsBigCard
              item={item}
              linkUrl={item.linkUrl}
              variant="overlay"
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
              height={"500px"}
            />
          ) : (
            <NewsCard
              item={item}
              linkUrl={item.linkUrl}
              variant={index % 6 === 0 ? "overlay" : "default"}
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
          )}
        </DraggableFeedCard>
      ))}
    </div>
  );
};
