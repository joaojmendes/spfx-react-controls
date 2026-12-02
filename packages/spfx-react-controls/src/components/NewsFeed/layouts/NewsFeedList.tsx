import * as React from "react";
import { NewsCardCompact } from "../../NewsCardCompact";
import { INewsFeedLayoutProps } from "../INewsFeedProps";
import { useNewsFeedStyles } from "../useNewsFeedStyles";
import { DraggableFeedCard } from "../DraggableFeedCard";

/**
 * List layout — a clean vertical list of compact news cards.
 * Always uses NewsCardCompact regardless of screen width.
 * Best for sidebars, dashboards, or any narrow container.
 */
export const NewsFeedList: React.FC<INewsFeedLayoutProps> = ({
  items,
  locale,
  timeZone,
  containerWidth,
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
  if (!items.length) return null;

  const { listRoot } = useNewsFeedStyles(containerWidth);

  return (
    <div className={listRoot}>
      {items.map((item) => (
        <DraggableFeedCard key={item.id} id={item.id} draggable={draggable}>
          <NewsCardCompact
            item={item}
            imageWidth={180}
            height={180}
            linkUrl={item.linkUrl}
            variant="flat"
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
        </DraggableFeedCard>
      ))}
    </div>
  );
};
