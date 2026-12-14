import * as React from "react";
import { tokens } from "@fluentui/react-components";
import { css } from "@emotion/css";
import { Stack } from "../../Stack";
import { EventCard } from "../../EventCard";
import { EventBigCard } from "../../EventBigCard";
import { EventCardCompact } from "../../EventCardCompact";
import { IEventFeedLayoutProps } from "../IEventFeedProps";
import { DraggableFeedCard } from "../../NewsFeed/DraggableFeedCard";
import { useLocalization } from "../../../localization";

/**
 * Feature layout — alternating rows on a 7-column CSS grid.
 *
 * Desktop (≥576px) — 7 equal columns, items placed with explicit spans:
 *   Row A: EventBigCard overlay  cols 1–3 (span 3) | EventCard cols 4–5 (span 2) | EventCard cols 6–7 (span 2)
 *   Row B: EventCard cols 1–2 (span 2) | EventCard cols 3–4 (span 2) | EventBigCard overlay cols 5–7 (span 3)
 *
 * Mobile (<576px): vertical list of compact cards.
 */
export const EventFeedFeature: React.FC<IEventFeedLayoutProps> = ({
  items,
  containerWidth,
  locale,
  timeZone,
  height,
  headlineLines,
  descriptionLines,
  showDescription,
  showMeta,
  showLocation,
  showOrganizer,
  showAttendees,
  showStatus,
  onClick,
  draggable,
}) => {
  const isMobile = containerWidth > 0 && containerWidth < 576;
  const localizationContext = useLocalization();
  const resolvedLocale =
    locale ?? localizationContext?.locale ?? navigator.language;
  if (isMobile) {
    return (
      <Stack direction="vertical" gap="s" width="100%">
        {items.map((item) => (
          <DraggableFeedCard key={item.id} id={item.id} draggable={draggable}>
            <EventCardCompact
              item={item}
              linkUrl={item.linkUrl}
              locale={resolvedLocale}
              timeZone={timeZone}
              variant="flat"
              maxWidth="100%"
              imageWidth={160}
              height={160}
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

  const sharedEventCardProps = {
    locale: resolvedLocale,
    timeZone,
    maxWidth: "100%" as const,
    headlineLines,
    descriptionLines,
    showDescription,
    showMeta,
    showLocation,
    showOrganizer,
    showAttendees,
    showStatus,
    onClick,
  };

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
                <EventBigCard
                  item={i0}
                  variant="overlay"
                  linkUrl={i0.linkUrl}
                  cardHeight={height as number | undefined}
                  {...sharedEventCardProps}
                  styles={{ minHeight: "100%" }}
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
                <EventCard
                  item={i1}
                  linkUrl={i1.linkUrl}
                  {...sharedEventCardProps}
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
                <EventCard
                  item={i2}
                  linkUrl={i2.linkUrl}
                  {...sharedEventCardProps}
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
                <EventCard
                  item={i3}
                  linkUrl={i3.linkUrl}
                  {...sharedEventCardProps}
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
                <EventCard
                  item={i4}
                  linkUrl={i4.linkUrl}
                  {...sharedEventCardProps}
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
                <EventBigCard
                  item={i5}
                  variant="overlay"
                  linkUrl={i5.linkUrl}
                  cardHeight={height as number | undefined}
                  {...sharedEventCardProps}
                  styles={{ minHeight: "100%" }}
                />
              </DraggableFeedCard>
            )}
          </div>
        );
      })}
    </Stack>
  );
};
