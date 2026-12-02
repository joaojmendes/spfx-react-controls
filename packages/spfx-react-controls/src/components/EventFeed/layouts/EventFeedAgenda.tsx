import * as React from "react";
import { tokens } from "@fluentui/react-components";
import { css } from "@emotion/css";
import { isToday, isTomorrow } from "date-fns";

import { Stack } from "../../stack";
import { TypographyControl } from "../../typographyControl";
import { EventCardCompact } from "../../EventCardCompact";
import { IEventFeedLayoutProps, IEventFeedItem } from "../IEventFeedProps";
import { useEventFeedStrings, useLocalization } from "../../../hooks/useLocalizationStrings";
import { useTimeZoneHelper } from "../../../hooks/useTimeZoneHelper";

interface IAgendaGroup {
  dateKey: string;
  date: Date;
  label: string;
  isCurrentDay: boolean;
  items: IEventFeedItem[];
}

function buildAgendaGroups(
  items: IEventFeedItem[],
  todayLabel: string,
  tomorrowLabel: string,
  formatDate: (d: Date, fmt: string) => string,
): IAgendaGroup[] {
  const sorted = [...items].sort((a, b) => {
    const aDate =
      a.startDate instanceof Date
        ? a.startDate
        : new Date(a.startDate as string);
    const bDate =
      b.startDate instanceof Date
        ? b.startDate
        : new Date(b.startDate as string);
    return aDate.getTime() - bDate.getTime();
  });

  const groupMap = new Map<string, IAgendaGroup>();
  for (const item of sorted) {
    const parsedDate =
      item.startDate instanceof Date
        ? item.startDate
        : new Date(item.startDate as string);
    const dateKey = `${parsedDate.getFullYear()}-${parsedDate.getMonth()}-${parsedDate.getDate()}`;

    if (!groupMap.has(dateKey)) {
      const currentDay = isToday(parsedDate);
      const label = currentDay
        ? todayLabel
        : isTomorrow(parsedDate)
          ? tomorrowLabel
          : formatDate(parsedDate, "EEE, d MMM");
      groupMap.set(dateKey, {
        dateKey,
        date: parsedDate,
        label,
        isCurrentDay: currentDay,
        items: [],
      });
    }
    groupMap.get(dateKey)!.items.push(item);
  }

  return Array.from(groupMap.values());
}

/**
 * Agenda layout — events grouped by calendar day.
 *
 * Each group shows a branded date header (circle + label + count badge) above a
 * bordered list of compact event cards. "Today" and "Tomorrow" use localised labels;
 * further dates show a locale-aware formatted day string (e.g. "Wed, 15 Sep").
 */
export const EventFeedAgenda: React.FC<IEventFeedLayoutProps> = ({
  items,
  containerWidth,
  locale,
  timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone,
  headlineLines,
  descriptionLines,
  showDescription,
  showMeta,
  showLocation,
  showOrganizer,
  showAttendees,
  showStatus,
  onClick,
}) => {
  const localizationContext = useLocalization();
  const resolvedLocale = locale ?? localizationContext?.locale;
  const strings = useEventFeedStrings();

  const { formatDate } = useTimeZoneHelper(timeZone, resolvedLocale);
  const isMobile = containerWidth > 0 && containerWidth < 576;
  const groups = React.useMemo(
    () => buildAgendaGroups(items, strings.today, strings.tomorrow, formatDate),
    [items, strings.today, strings.tomorrow, formatDate],
  );

  const cardListClass = css({
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    overflow: "hidden",
  });

  const sharedCardProps = {
    locale: resolvedLocale,
    timeZone,
    variant: "flat" as const,
    maxWidth: "100%" as const,
    imageWidth: isMobile ? 130 : 130,
    height: isMobile ? 130 : 130,
    leftPanelContent: "time" as const,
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

  if (!groups.length) return null;

  return (
    <Stack direction="vertical" gap="xl" width="100%">
      {groups.map((group) => {
        const dayNum = formatDate(group.date, "d");
        const monthStr = formatDate(group.date, "LLL").toUpperCase();

        return (
          <Stack
            key={group.dateKey}
            direction="vertical"
            gap="s"
            width="100%"
          >
            {/* Date header */}
            <Stack
              direction="horizontal"
              alignItems="center"
              gap="m"
              paddingLeft="m"
              paddingTop="xs"
              paddingBottom="xs"
              style={{ borderLeft: `3px solid ${tokens.colorBrandBackground}` }}
            >
              {!isMobile && (
                <Stack
                  alignItems="center"
                  justifyContent="center"
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: tokens.borderRadiusCircular,
                    backgroundColor: tokens.colorBrandBackground,
                    flexShrink: 0,
                  }}
                >
                  <TypographyControl
                    fontSize={tokens.fontSizeBase300}
                    fontWeight="bold"
                    color="white"
                  >
                    {dayNum}
                  </TypographyControl>
                </Stack>
              )}

              <Stack direction="vertical" gap="0px" style={{ flex: 1 }}>
                <Stack direction="horizontal" gap="xs" alignItems="center">
                  <TypographyControl
                    fontSize={tokens.fontSizeBase400}
                    fontWeight="semibold"
                    color={
                      group.isCurrentDay
                        ? tokens.colorBrandForeground1
                        : tokens.colorNeutralForeground1
                    }
                    style={{ lineHeight: 1 }}
                  >
                    {group.label}
                  </TypographyControl>
                  <TypographyControl
                    fontSize={tokens.fontSizeBase400}
                    color={tokens.colorBrandForeground1}
                     paddingLeft="s"
                    style={{ lineHeight: 1 }}
                  >
                    ( {group.items.length} )
                  </TypographyControl>
                </Stack>
                {!isMobile && (
                  <TypographyControl
                    fontSize={tokens.fontSizeBase200}
                    color={tokens.colorNeutralForeground3}
                  >
                    {monthStr}
                  </TypographyControl>
                )}
              </Stack>
            </Stack>

            {/* Cards */}
            <div className={cardListClass}>
              {group.items.map((item) => (
                <EventCardCompact
                  key={item.id}
                  item={item}
                  linkUrl={item.linkUrl}
                  {...sharedCardProps}
                />
              ))}
            </div>
          </Stack>
        );
      })}
    </Stack>
  );
};
