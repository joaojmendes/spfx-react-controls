import * as React from "react";
import { tokens } from "@fluentui/react-components";
import { css } from "@emotion/css";
import { Stack } from "../../Stack";
import { NewsCard } from "../../NewsCard";
import { NewsBigCard } from "../../NewsBigCard";
import { NewsCardCompact } from "../../NewsCardCompact";
import { INewsFeedLayoutProps } from "../INewsFeedProps";
import { DraggableFeedCard } from "../DraggableFeedCard";

/**
 * Feature layout — alternating rows on a 7-column CSS grid.
 *
 * Desktop (≥576px) — 7 equal columns, items placed with explicit spans:
 *   Row A: BigCard overlay  cols 1–3 (span 3) | NewsCard cols 4–5 (span 2) | NewsCard cols 6–7 (span 2)
 *   Row B: NewsCard cols 1–2 (span 2) | NewsCard cols 3–4 (span 2) | BigCard overlay cols 5–7 (span 3)
 *
 * Mobile (<576px): vertical list of compact cards.
 */
export const NewsFeedFeature: React.FC<INewsFeedLayoutProps> = ({
  items,
  containerWidth,
  locale,
  timeZone,
  height,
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
  const isMobile = containerWidth > 0 && containerWidth < 576;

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

  const chunkGrid = css({
    display: "grid",
    gridTemplateColumns: "repeat(7, 1fr)",
    gridTemplateRows: "auto auto",
    gap: tokens.spacingHorizontalM,
    width: "100%",
  });

  // Chunk items into groups of 6 — each chunk maps to one pair of grid rows.
  const chunks: (typeof items)[] = [];
  for (let i = 0; i < items.length; i += 6) {
    chunks.push(items.slice(i, i + 6));
  }

  return (
    <Stack direction="vertical" gap="m" width="100%">
      {chunks.map((chunk, chunkIdx) => {
        const [i0, i1, i2, i3, i4, i5] = chunk;
        return (
          <div key={chunkIdx} className={chunkGrid}>
            {/* Row A — BigCard on the left */}
            {i0 && (
              <DraggableFeedCard
                id={i0.id}
                draggable={draggable}
                wrapperStyle={{
                  gridColumn: "1 / span 3",
                  gridRow: 1,
                  minWidth: 0,
                }}
              >
                <NewsBigCard
                  item={i0}
                  variant="overlay"
                  onClick={onClick}
                  linkUrl={i0.linkUrl}
                  locale={locale}
                  timeZone={timeZone}
                  maxWidth="100%"
                  height={height}
                  styles={{ minHeight: "100%" }}
                  headlineLines={headlineLines}
                  bodyLines={bodyLines}
                  showBodyText={showBodyText}
                  showAuthorDate={showAuthorDate}
                  showStats={showStats}
                  showComments={showComments}
                  showShare={showShare}
                  onShare={onShare}
                />
              </DraggableFeedCard>
            )}
            {i1 && (
              <DraggableFeedCard
                id={i1.id}
                draggable={draggable}
                wrapperStyle={{
                  gridColumn: "4 / span 2",
                  gridRow: 1,
                  minWidth: 0,
                }}
              >
                <NewsCard
                  item={i1}
                  linkUrl={i1.linkUrl}
                  onClick={onClick}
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
                />
              </DraggableFeedCard>
            )}
            {i2 && (
              <DraggableFeedCard
                id={i2.id}
                draggable={draggable}
                wrapperStyle={{
                  gridColumn: "6 / span 2",
                  gridRow: 1,
                  minWidth: 0,
                }}
              >
                <NewsCard
                  item={i2}
                  linkUrl={i2.linkUrl}
                  onClick={onClick}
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
                />
              </DraggableFeedCard>
            )}

            {/* Row B — BigCard on the right */}
            {i3 && (
              <DraggableFeedCard
                id={i3.id}
                draggable={draggable}
                wrapperStyle={{
                  gridColumn: "1 / span 2",
                  gridRow: 2,
                  minWidth: 0,
                }}
              >
                <NewsCard
                  item={i3}
                  linkUrl={i3.linkUrl}
                  onClick={onClick}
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
                />
              </DraggableFeedCard>
            )}
            {i4 && (
              <DraggableFeedCard
                id={i4.id}
                draggable={draggable}
                wrapperStyle={{
                  gridColumn: "3 / span 2",
                  gridRow: 2,
                  minWidth: 0,
                }}
              >
                <NewsCard
                  item={i4}
                  linkUrl={i4.linkUrl}
                  onClick={onClick}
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
                />
              </DraggableFeedCard>
            )}
            {i5 && (
              <DraggableFeedCard
                id={i5.id}
                draggable={draggable}
                wrapperStyle={{
                  gridColumn: "5 / span 3",
                  gridRow: 2,
                  minWidth: 0,
                }}
              >
                <NewsBigCard
                  item={i5}
                  variant="overlay"
                  onClick={onClick}
                  linkUrl={i5.linkUrl}
                  locale={locale}
                  timeZone={timeZone}
                  maxWidth="100%"
                  height={height}
                  styles={{ minHeight: "100%" }}
                  headlineLines={headlineLines}
                  bodyLines={bodyLines}
                  showBodyText={showBodyText}
                  showAuthorDate={showAuthorDate}
                  showStats={showStats}
                  showComments={showComments}
                  showShare={showShare}
                  onShare={onShare}
                />
              </DraggableFeedCard>
            )}
          </div>
        );
      })}
    </Stack>
  );
};
