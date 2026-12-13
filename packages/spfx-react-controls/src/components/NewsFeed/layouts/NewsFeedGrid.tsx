import * as React from "react";
import { Stack } from "../../Stack";
import { NewsCard } from "../../NewsCard";
import { NewsCardCompact } from "../../NewsCardCompact";
import { Grid } from "../../Grid";
import { INewsFeedLayoutProps } from "../INewsFeedProps";
import { DraggableFeedCard } from "../DraggableFeedCard";

/**
 * Grid layout — a responsive CSS grid of news cards.
 *
 * Desktop (≥768px): 3 columns of full NewsCard.
 * Tablet  (480–768px): 2 columns of full NewsCard.
 * Mobile  (<480px): 1 column of NewsCardCompact.
 */
export const NewsFeedGrid: React.FC<INewsFeedLayoutProps> = ({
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

  if (isMobile) {
    return (
      <Stack direction="vertical" gap="s" width="100%">
        {items.map((item, i) => (
          <DraggableFeedCard key={item.id} id={item.id} draggable={draggable}>
            <NewsCardCompact
              item={item}
              linkUrl={item.linkUrl}
              locale={locale}
              timeZone={timeZone}
              variant={i % 4 === 0 ? "overlay" : "flat"}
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
    <Grid
      paddingBottom={"m"}
      minItemWidth={280}
      horizontalSpacing="m"
      verticalSpacing="m"
      styles={{ gridAutoRows: "minmax(400px, auto)" }}
    >
      {items.map((item, i) => (
        <DraggableFeedCard key={item.id} id={item.id} draggable={draggable}>
          <NewsCard
            item={item}
            linkUrl={item.linkUrl}
            locale={locale}
            variant={i % 4 === 0 ? "overlay" : "default"}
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
        </DraggableFeedCard>
      ))}
    </Grid>
  );
};
