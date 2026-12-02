import * as React from "react";

import { format } from "date-fns";
import { Divider, tokens } from "@fluentui/react-components";

import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl/TypographyControl";
import { Card } from "../Card";
import { IEventsListProps } from "./IEventsListProps";
import { useCompactCalendarStyles } from "./useCompactCalendarStyles";
import { IEvent } from "../..";

export const EventsList: React.FunctionComponent<IEventsListProps> = (
  props,
) => {
  const {
    events,
    header,
    allDayLabel,
    noEventsLabel,
    onEventClick,
    renderEvent,
    getEventColor,
    locale,
  } = props;

  const { styles } = useCompactCalendarStyles();

  const eventItem = React.useCallback(
    (event: IEvent) => {
      const startTime = format(new Date(event.start), "p", { locale });
      const endTime = format(new Date(event.end), "p", { locale });
      const isAllDay =
        event.isFullDay || (startTime === "00:00" && endTime === "00:00");

      const defaultElement = (
        <React.Fragment key={event.id}>
          <Card
            padding="0px"
            appearance="subtle"
            onClick={(e) =>
              onEventClick?.(event, e as React.MouseEvent<HTMLElement>)
            }
            cardBody={
              <Stack
                direction="horizontal"
                gap="s"
                paddingTop={tokens.spacingVerticalXS}
                paddingBottom={tokens.spacingVerticalXS}
              >
                <div
                  className={styles.eventColor}
                  style={{ backgroundColor: getEventColor(event) }}
                />
                <Stack direction="vertical">
                  <TypographyControl
                    as="span"
                    fontWeight="semibold"
                    fontSize="s"
                  >
                    {event.title}
                  </TypographyControl>
                  <TypographyControl
                    as="span"
                    fontSize="xs"
                    color={styles.eventTimeColor}
                  >
                    {isAllDay ? allDayLabel : `${startTime} – ${endTime}`}
                  </TypographyControl>
                </Stack>
              </Stack>
            }
          />
          <Divider style={{ margin: 0, flex: 0 }} />
        </React.Fragment>
      );

      return defaultElement;
    },
    [allDayLabel, getEventColor, onEventClick, styles],
  );

  return (
    <Stack
      direction="vertical"
      padding={tokens.spacingVerticalS}
      className={styles.eventsList}
    >
      <TypographyControl
        as="span"
        fontWeight="bold"
        marginBottom={tokens.spacingVerticalS}
        marginLeft={tokens.spacingHorizontalS}
        className={styles.eventsHeader}
      >
        {header}
      </TypographyControl>
      <Divider
        style={{
          paddingLeft: tokens.spacingHorizontalS,
          paddingRight: tokens.spacingHorizontalS,
          paddingTop: tokens.spacingVerticalS,
          flex: 0,
        }}
      />
      <Stack
        direction="vertical"
        gap="s"
        className={styles.eventsListScrollable}
        padding="s"
         
      > 
        {events.length > 0 ? (
          events.map((event) =>
            renderEvent
              ? renderEvent(event, eventItem(event))
              : eventItem(event),
          )
        ) : (
          <TypographyControl
            block
            color={tokens.colorNeutralForeground3}
            paddingTop={tokens.spacingVerticalXXL}
            paddingBottom={tokens.spacingVerticalXXL}
            style={{ textAlign: "center" }}
          >
            {noEventsLabel}
          </TypographyControl>
        )}
      </Stack>
    </Stack>
  );
};
