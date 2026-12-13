import * as React from "react";
import { Button, mergeClasses, Tooltip } from "@fluentui/react-components";
import { CalendarAdd20Regular } from "@fluentui/react-icons";

import { useEventCardStrings } from "../../hooks/useLocalizationStrings";
import { IEventItem } from "../../models/IEventItem";
import { Stack } from "../Stack";
import { useEventCalendarActionStyles } from "./useEventCalendarActionStyles";

export interface IEventCalendarActionProps {
  item: IEventItem;
  isOverlay?: boolean;
  className?: string;
}

const ICS_MIME_TYPE = "text/calendar;charset=utf-8";
const TIMED_EVENT_FALLBACK_DURATION_MS = 60 * 60 * 1000;
const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const getIcsDateValue = (date: Date): string => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");

  return `${year}${month}${day}`;
};

const getIcsDateTimeValue = (date: Date): string => {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
};

const parseEventDate = (value: string | Date): Date => {
  if (value instanceof Date) {
    return value;
  }

  if (DATE_ONLY_PATTERN.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  return new Date(value);
};

const addDays = (date: Date, days: number): Date => {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);

  return nextDate;
};

const escapeIcsText = (value: string): string => {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
};

const sanitizeFileName = (value: string): string => {
  const fileName = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return fileName || "event";
};

const foldIcsLine = (line: string): string => {
  const maxLineLength = 75;

  if (line.length <= maxLineLength) {
    return line;
  }

  const lines: string[] = [];
  let remainingLine = line;

  while (remainingLine.length > maxLineLength) {
    lines.push(remainingLine.slice(0, maxLineLength));
    remainingLine = ` ${remainingLine.slice(maxLineLength)}`;
  }

  lines.push(remainingLine);

  return lines.join("\r\n");
};

const getCalendarFileName = (title: string): string =>
  `${sanitizeFileName(title)}.ics`;

const getCalendarFileContent = (item: IEventItem): string | undefined => {
  const startDate = parseEventDate(item.startDate);

  if (Number.isNaN(startDate.getTime())) {
    return undefined;
  }

  const fallbackEndDate = item.isAllDay
    ? addDays(startDate, 1)
    : new Date(startDate.getTime() + TIMED_EVENT_FALLBACK_DURATION_MS);
  const parsedEndDate = item.endDate
    ? parseEventDate(item.endDate)
    : fallbackEndDate;
  const validEndDate = Number.isNaN(parsedEndDate.getTime())
    ? fallbackEndDate
    : parsedEndDate;
  const endDate =
    item.isAllDay && item.endDate ? addDays(validEndDate, 1) : validEndDate;
  const body = [item.description, item.joinUrl].filter(Boolean).join("\n\n");
  const eventId = item.id ?? `${item.title}-${startDate.toISOString()}`;
  const dateStart = item.isAllDay
    ? `DTSTART;VALUE=DATE:${getIcsDateValue(startDate)}`
    : `DTSTART:${getIcsDateTimeValue(startDate)}`;
  const dateEnd = item.isAllDay
    ? `DTEND;VALUE=DATE:${getIcsDateValue(endDate)}`
    : `DTEND:${getIcsDateTimeValue(endDate)}`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SPTeck//React Controls//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${escapeIcsText(eventId)}@spteck-react-controls`,
    `DTSTAMP:${getIcsDateTimeValue(new Date())}`,
    dateStart,
    dateEnd,
    `SUMMARY:${escapeIcsText(item.title)}`,
    item.location ? `LOCATION:${escapeIcsText(item.location)}` : undefined,
    body ? `DESCRIPTION:${escapeIcsText(body)}` : undefined,
    item.status === "cancelled" ? "STATUS:CANCELLED" : undefined,
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter((line): line is string => Boolean(line));

  return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
};

const downloadCalendarFile = (fileContent: string, fileName: string): void => {
  const blob = new Blob([fileContent], { type: ICS_MIME_TYPE });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
};

export const EventCalendarAction: React.FC<IEventCalendarActionProps> = ({
  item,
  isOverlay = false,
  className,
}) => {
  const classes = useEventCalendarActionStyles();
  const strings = useEventCardStrings();
  const addToCalendarLabel = strings.addToCalendar;
  const calendarFileContent = React.useMemo(
    () => getCalendarFileContent(item),
    [item],
  );

  const handleClick = React.useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();

      if (calendarFileContent) {
        downloadCalendarFile(
          calendarFileContent,
          getCalendarFileName(item.title),
        );
      }
    },
    [calendarFileContent, item.title],
  );

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      e.stopPropagation();
    },
    [],
  );

  if (!calendarFileContent) {
    return null;
  }

  return (
    <Stack
      direction="horizontal"
      className={mergeClasses(classes.wrapper, className)}
    >
      <Tooltip
        content={addToCalendarLabel}
        relationship="label"
        positioning="above"
        withArrow
      >
        <Button
          appearance="subtle"
          aria-label={addToCalendarLabel}
          className={mergeClasses(
            classes.button,
            isOverlay ? classes.overlayButton : undefined,
          )}
          icon={<CalendarAdd20Regular />}
          shape="circular"
          size="small"
          onClick={handleClick}
          onKeyDown={handleKeyDown}
        />
      </Tooltip>
    </Stack>
  );
};
