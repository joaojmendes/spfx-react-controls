import * as React from "react";
import { tokens, Button, Tooltip } from "@fluentui/react-components";
import {
  CalendarLtr16Regular,
  Location16Regular,
  People16Regular,
  VideoRegular,
} from "@fluentui/react-icons";

import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { useEventCardMetaStyles } from "./useEventCardMetaStyles";
import { useTimeZoneHelper } from "../../hooks/useTimeZoneHelper";
import { useEventCardStrings } from "../../hooks/useLocalizationStrings";

export interface IEventCardMetaProps {
  startDate: string | Date;
  endDate?: string | Date;
  isAllDay?: boolean;
  location?: string;
  isVirtual?: boolean;
  joinUrl?: string;
  organizer?: string;
  attendees?: number;
  maxAttendees?: number;
  status?: "upcoming" | "ongoing" | "past" | "cancelled";
  showLocation?: boolean;
  showOrganizer?: boolean;
  showAttendees?: boolean;
  showStatus?: boolean;
  /** Renders white text for use on dark overlay cards */
  isOverlay?: boolean;
  locale?: string;
  timeZone?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const EventCardMeta: React.FC<IEventCardMetaProps> = ({
  startDate,
  endDate,
  isAllDay = false,
  location,
  isVirtual = false,
  joinUrl,
  organizer,
  attendees,
  maxAttendees,
  showLocation = true,
  showOrganizer = true,
  showAttendees = true,
  isOverlay = false,
  locale = navigator.language,
  timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone,
  className,
  style,
}) => {
  const metaClasses = useEventCardMetaStyles();
  const { formatDate, convertToUserTimeZone } = useTimeZoneHelper(
    timeZone,
    locale,
  );
  const strings = useEventCardStrings();
  const textColor = isOverlay ? "white" : tokens.colorNeutralForeground3;
  const iconClass = isOverlay ? metaClasses.overlayIcon : metaClasses.icon;

  const zonedStart = convertToUserTimeZone(
    startDate instanceof Date ? startDate : new Date(startDate),
  );
  const dateLabel = formatDate(zonedStart, "EEE, MMM d");
  let timeLabel = strings.allDay;
  if (!isAllDay) {
    const startTime = formatDate(zonedStart, "p");
    if (endDate) {
      const zonedEnd = convertToUserTimeZone(
        endDate instanceof Date ? endDate : new Date(endDate),
      );
      timeLabel = `${startTime} – ${formatDate(zonedEnd, "p")}`;
    } else {
      timeLabel = startTime;
    }
  }

  const attendeesLabel = React.useMemo(() => {
    if (attendees === undefined) return undefined;
    return maxAttendees
      ? `${attendees.toLocaleString()} / ${maxAttendees.toLocaleString()}`
      : attendees.toLocaleString();
  }, [attendees, maxAttendees]);

  return (
    <Stack
      direction="vertical"
      gap="xxs"
      paddingTop="s"
      className={className}
      style={style}
    >
      {/* Date & time row */}
      <Stack direction="horizontal" gap="xs" alignItems="flex-start">
        <CalendarLtr16Regular className={iconClass} />
        <TypographyControl fontSize="xxs" color={textColor}>
          {dateLabel} · {timeLabel}
        </TypographyControl>
      </Stack>

      {/* Location row */}
      {showLocation && (location || isVirtual) && (
        <Stack direction="horizontal" gap="xs" alignItems="flex-start">
          {isVirtual ? (
            <VideoRegular className={iconClass} style={{ fontSize: 16 }} />
          ) : (
            <Location16Regular className={iconClass} />
          )}
          <Stack
            direction="horizontal"
            gap="s"
            alignItems="center"
            className={metaClasses.locationRow}
          >
            <TypographyControl fontSize="xxs" color={textColor}>
              {isVirtual ? (location ?? strings.online) : location}
            </TypographyControl>
            {isVirtual && joinUrl && (
              <Button
                appearance="primary"
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(joinUrl, "_blank", "noopener,noreferrer");
                }}
                className={metaClasses.joinButton}
              >
                {strings.join}
              </Button>
            )}
          </Stack>
        </Stack>
      )}

      {/* Organizer & attendees row */}
      {(showOrganizer && organizer) || (showAttendees && attendeesLabel) ? (
        <Stack direction="horizontal" gap="xs" alignItems="flex-start">
          <People16Regular className={iconClass} />
          <Stack direction="horizontal" gap="xxs" alignItems="center">
            {showOrganizer && organizer && (
              <Tooltip
                content={`${strings.organizedBy} ${organizer}`}
                relationship="description"
                withArrow
              >
                <span>
                  <TypographyControl
                    fontSize="xxs"
                    color={textColor}
                    block
                    truncate
                    numberOfLines={1}
                  >
                    {organizer}
                  </TypographyControl>
                </span>
              </Tooltip>
            )}
            {showOrganizer && organizer && showAttendees && attendeesLabel && (
              <TypographyControl fontSize="xxs" color={textColor}>
                &nbsp;·&nbsp;
              </TypographyControl>
            )}
            {showAttendees && attendeesLabel && (
              <Tooltip
                content={`${attendeesLabel} ${strings.attending}`}
                relationship="description"
                withArrow
              >
                <span>
                  <TypographyControl
                    fontSize="xxs"
                    color={textColor}
                    block
                    truncate
                    numberOfLines={1}
                  >
                    {attendeesLabel} {strings.attending}
                  </TypographyControl>
                </span>
              </Tooltip>
            )}
          </Stack>
        </Stack>
      ) : null}
    </Stack>
  );
};
