import * as React from "react";
import { tokens, Link, mergeClasses } from "@fluentui/react-components";

import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { useEventMiniCardStyles } from "./useEventMiniCardStyles";
import { useTimeZoneHelper } from "../../hooks/useTimeZoneHelper";
import { IEventMiniCardProps } from "./IEventMiniCardProps";
import { useEventCardStrings } from "../../hooks/useLocalizationStrings";

export const EventMiniCard: React.FC<IEventMiniCardProps> = ({
  item,
  onClick,
  linkUrl,
  headlineLines = 1,
  locale = navigator.language,
  timeZone,
  className,
}) => {
  const { title, startDate, endDate, isAllDay, imageUrl } = item;
  const strings = useEventCardStrings();
  const { formatDate } = useTimeZoneHelper(timeZone, locale);

  const parsedStartDate = React.useMemo(
    () =>
      startDate instanceof Date ? startDate : new Date(startDate as string),
    [startDate],
  );

  const parsedEndDate = React.useMemo(
    () =>
      endDate
        ? endDate instanceof Date
          ? endDate
          : new Date(endDate as string)
        : undefined,
    [endDate],
  );

  const { month, day, weekday, startTime, endTime } = React.useMemo(
    () => ({
      month: formatDate(parsedStartDate, "MMM").toUpperCase(),
      day: formatDate(parsedStartDate, "d"),
      weekday: formatDate(parsedStartDate, "EEEE"),
      startTime: formatDate(parsedStartDate, "p"),
      endTime: parsedEndDate ? formatDate(parsedEndDate, "p") : undefined,
    }),
    [parsedStartDate, parsedEndDate, formatDate],
  );

  const timeLabel = isAllDay
    ? strings.allDay
    : endTime
      ? `${weekday} ${startTime} – ${endTime}`
      : `${weekday} ${startTime}`;

  const classes = useEventMiniCardStyles();
  const isInteractive = !!(linkUrl || onClick);

  return (
    <Stack
      direction="horizontal"
      gap="m"
      alignItems="center"
      paddingTop="s"
      paddingBottom="s"
      paddingLeft="m"
      paddingRight="m"
      className={`${classes.card}${className ? ` ${className}` : ""}`}
    >
      {/* Left panel: image fills it OR brand-colour background — always flush, same size */}
      <div
        className={`${classes.imagePanel}${imageUrl ? "" : ` ${classes.imagePanelBrand}`}`}
      >
        {imageUrl && (
          <>
            <img
              src={imageUrl}
              alt={title}
              loading="lazy"
              className={classes.image}
            />
            <div className={classes.imageOverlay} />
          </>
        )}
        <div className={classes.imageBadgeWrapper}>
          <TypographyControl
            fontSize={tokens.fontSizeBase200}
            fontWeight="semibold"
            color="white"
            className={classes.badgeMonth}
          >
            {month}
          </TypographyControl>
          <TypographyControl
            fontSize={tokens.fontSizeHero700}
            fontWeight="bold"
            color="white"
            className={classes.badgeDay}
          >
            {day}
          </TypographyControl>
        </div>
      </div>

      {/* Content */}
      <Stack direction="vertical" gap="xs" className={classes.contentArea}>
        {isInteractive ? (
          <Link
            className={classes.headlineLink}
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              if (linkUrl) {
                window.open(linkUrl, "_blank", "noopener,noreferrer");
              } else if (onClick) {
                onClick(e as unknown as React.MouseEvent<HTMLDivElement>);
              }
            }}
          >
            <TypographyControl
              fontSize={tokens.fontSizeBase300}
              fontWeight="semibold"
              color={tokens.colorNeutralForeground1}
              className={mergeClasses(classes.headlineHover)}
              numberOfLines={headlineLines}
              block
              truncate
            >
              {title}
            </TypographyControl>
          </Link>
        ) : (
          <TypographyControl
            fontSize={tokens.fontSizeBase300}
            fontWeight="semibold"
            color={tokens.colorNeutralForeground1}
            numberOfLines={headlineLines}
            block
            truncate
          >
            {title}
          </TypographyControl>
        )}
        <TypographyControl
          fontSize={tokens.fontSizeBase200}
          color={tokens.colorNeutralForeground2}
        >
          {timeLabel}
        </TypographyControl>
      </Stack>
    </Stack>
  );
};
