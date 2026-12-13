import * as React from "react";

import {
  Caption1,
  Caption1Strong,
  Card,
  Popover,
  PopoverSurface,
  PopoverTrigger,
  mergeClasses,
  tokens,
  useId,
} from "@fluentui/react-components";

import { EventDetailsPopover } from "./EventDetailsPopover";
import { IEvent } from "./models/IEvents";
import { IEventPopoverCardStrings } from "./models/IStrings";
import { Stack as Stack } from "../Stack";
import { useWeekViewStyles } from "./hooks/useWeekViewStyles";
import { css } from "@emotion/css";
import { useCalendarStrings } from "../../hooks/useLocalizationStrings";
import type { Locale } from "date-fns";
import { formatCalendarEventDate } from "./calendarControlUtils";

interface EventPopoverCardProps {
  event: IEvent;
  colors: { backgroundColor: string; hoverColor: string };
  spanSlots: number;
  rowHeight: number;
  eventIndex: number;
  eventCount: number;
  // Optional strings prop for localization
  strings?: IEventPopoverCardStrings;
  locale: Locale;
  timeZone: string;
}

export const EventPopoverCard: React.FC<EventPopoverCardProps> = ({
  event,
  colors,
  spanSlots,
  rowHeight,
  eventIndex,
  eventCount,
  strings: propStrings,
  locale,
  timeZone,
}) => {
  const calendarStrings = useCalendarStrings();
  const strings = propStrings ?? calendarStrings.eventPopoverCard;
  const headerId = useId();
  const { styles, applyEventHouverColorClass, appyDynamicStyles } =
    useWeekViewStyles();
  const cardRef = React.useRef<HTMLDivElement>(null);

  const cardContent = React.useMemo(
    () => (
      <div>
        <Stack columnGap="4px" justifyContent="center">
          <Caption1Strong className={styles.eventTitle}>
            {event.title}
          </Caption1Strong>
          <Stack
            columnGap="4px"
            direction="horizontal"
            alignItems="center"
            justifyContent="flex-start"
          >
            <Caption1>
              {formatCalendarEventDate(event.start, timeZone, "p", locale)}
            </Caption1>
            {strings.timeSeparator}
            <Caption1>
              {formatCalendarEventDate(event.end, timeZone, "p", locale)}
            </Caption1>
          </Stack>
        </Stack>
      </div>
    ),
    [event, locale, strings, styles.eventTitle, timeZone],
  );

  return (
    <Card
      ref={cardRef}
      key={event.id}
      className={mergeClasses(
        styles.eventCard,
        css({
          color:
            event.color || event.hexColor
              ? tokens.colorNeutralForegroundInverted
              : tokens.colorNeutralForeground1,
        }),

        applyEventHouverColorClass(
          colors.backgroundColor,
          colors.backgroundColor,
        ),
        appyDynamicStyles(eventIndex, eventCount, rowHeight, spanSlots),
      )}
    >
      {event.enableOnHouver ? (
        <Popover
          withArrow
          mouseLeaveDelay={50}
          closeOnScroll={true}
          closeOnIframeFocus={true}
          openOnHover
        >
          <PopoverTrigger>{cardContent}</PopoverTrigger>
          <PopoverSurface
            aria-labelledby={headerId}
            className={mergeClasses(styles.popoverContent)}
          >
            <EventDetailsPopover
              event={event}
              strings={calendarStrings.eventDetailsPopover}
              locale={locale}
              timeZone={timeZone}
            />
          </PopoverSurface>
        </Popover>
      ) : (
        cardContent
      )}
    </Card>
  );
};
