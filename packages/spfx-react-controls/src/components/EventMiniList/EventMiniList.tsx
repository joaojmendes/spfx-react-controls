import * as React from "react";
import { tokens } from "@fluentui/react-components";
import { CalendarMonthRegular } from "@fluentui/react-icons";

import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { EventMiniCard } from "../EventMiniCard";
import { useEventMiniListStyles } from "./useEventMiniListStyles";
import { IEventMiniListProps } from "./IEventMiniListProps";
import { useEventFeedStrings } from "../../hooks/useLocalizationStrings";

export const EventMiniList: React.FC<IEventMiniListProps> = ({
  items,
  maxWidth = 400,
  title,
  locale,
  timeZone,
  onClick,
  emptyStateTitle,
  emptyStateDescription,
  className,
}) => {
  const classes = useEventMiniListStyles();
  const strings = useEventFeedStrings();
  const resolvedEmptyStateTitle = emptyStateTitle ?? strings.noUpcomingEvents;
  const resolvedEmptyStateDescription =
    emptyStateDescription ?? strings.noScheduledEvents;
  const resolvedMaxWidth =
    typeof maxWidth === "number" ? `${maxWidth}px` : maxWidth;

  return (
    <Stack
      direction="vertical"
      gap="s"
      style={{ maxWidth: resolvedMaxWidth, width: "100%" }}
      className={className}
    >
      {title && (
        <TypographyControl
          fontSize={tokens.fontSizeBase400}
          fontWeight="semibold"
          color={tokens.colorNeutralForeground1}
        >
          {title}
        </TypographyControl>
      )}

      {items.length === 0 ? (
        <Stack
          direction="horizontal"
          gap="m"
          alignItems="center"
          paddingTop="m"
          paddingBottom="m"
          paddingLeft="m"
          paddingRight="m"
          className={classes.emptyCard}
        >
          <Stack
            direction="vertical"
            alignItems="center"
            justifyContent="center"
            className={classes.emptyIconBox}
            style={{ width: "88px", height: "88px" }}
          >
            <CalendarMonthRegular
              style={{
                width: "36px",
                height: "36px",
                color: tokens.colorNeutralForegroundOnBrand,
              }}
            />
          </Stack>

          <Stack direction="vertical" gap="xs" style={{ flex: 1, minWidth: 0 }}>
            <TypographyControl
              fontSize={tokens.fontSizeBase400}
              fontWeight="semibold"
              color={tokens.colorNeutralForeground1}
            >
              {resolvedEmptyStateTitle}
            </TypographyControl>
            <TypographyControl
              fontSize={tokens.fontSizeBase200}
              color={tokens.colorNeutralForeground2}
            >
              {resolvedEmptyStateDescription}
            </TypographyControl>
          </Stack>
        </Stack>
      ) : (
        items.map((item) => (
          <EventMiniCard
            key={item.id ?? item.title}
            item={item}
            locale={locale}
            timeZone={timeZone}
            onClick={onClick ? (ev) => onClick(item, ev) : undefined}
          />
        ))
      )}
    </Stack>
  );
};
