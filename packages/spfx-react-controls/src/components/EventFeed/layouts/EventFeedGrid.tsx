import * as React from "react";
import { Stack } from "../../Stack";
import { EventCard } from "../../EventCard";
import { EventCardCompact } from "../../EventCardCompact";
import { Grid } from "../../Grid";
import { IEventFeedLayoutProps } from "../IEventFeedProps";
import { DraggableFeedCard } from "../../NewsFeed/DraggableFeedCard";
import { useLocalization } from "../../..";

/**
 * Grid layout — a responsive CSS grid of event cards.
 *
 * Desktop (≥768px): 3 columns of full EventCard.
 * Tablet  (480–768px): 2 columns of full EventCard.
 * Mobile  (<480px): 1 column of EventCardCompact.
 */
export const EventFeedGrid: React.FC<IEventFeedLayoutProps> = ({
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
  draggable,
}) => {
  const isMobile = containerWidth > 0 && containerWidth < 480;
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

  return (
    <Grid
      paddingBottom="m"
      minItemWidth={280}
      horizontalSpacing="m"
      verticalSpacing="m"
      styles={{ gridAutoRows: "minmax(360px, auto)" }}
    >
      {items.map((item, i) => (
        <DraggableFeedCard key={item.id} id={item.id} draggable={draggable}>
          <EventCard
            item={item}
            linkUrl={item.linkUrl}
            locale={resolvedLocale}
            variant={i % 4 === 0 ? "overlay" : "default"}
            timeZone={timeZone}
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
        </DraggableFeedCard>
      ))}
    </Grid>
  );
};
