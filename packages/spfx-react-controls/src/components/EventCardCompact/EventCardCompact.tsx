import * as React from "react";
import { mergeClasses, tokens, Link, Badge } from "@fluentui/react-components";

import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { BackgroundImage } from "../BackgroundImage";
import { EventDateBadge } from "../EventDateBadge";
import { EventCalendarAction } from "../EventCalendarAction/EventCalendarAction";
import { EventCardMeta } from "../EventCardMeta";
import { IEventCardCompactProps } from "./IEventCardCompactProps";
import {
  useEventCardCompactStyles,
  OVERDUE_COLOR,
} from "./useEventCardCompactStyles";
import { useEventCardStrings } from "../../hooks/useLocalizationStrings";
import { useTimeZoneHelper } from "../../hooks/useTimeZoneHelper";

export const EventCardCompact: React.FC<IEventCardCompactProps> = (props) => {
  const {
    item,
    imageWidth = 120,
    height,
    imagePosition = "left",
    variant = "default",
    linkUrl,
    onClick,
    isOverDue = false,
    className,
    styles,
    maxWidth,
    locale = navigator.language,
    timeZone,
    headlineLines = 2,
    descriptionLines = 1,
    showDescription = false,
    showMeta = true,
    showLocation = true,
    showOrganizer = false,
    showAttendees = false,
    showStatus = true,
    showAddToCalendar = true,
    leftPanelContent = "date",
  } = props;

  const {
    title,
    category,
    description,
    startDate,
    endDate,
    isAllDay,
    location,
    isVirtual,
    joinUrl,
    organizer,
    imageUrl,
    attendees,
    maxAttendees,
    status,
  } = item;

  const { timeZone: resolvedTimeZone, formatDate } = useTimeZoneHelper(
    timeZone,
    locale,
  );
  const parsedStartDate = React.useMemo(
    () =>
      startDate instanceof Date ? startDate : new Date(startDate as string),
    [startDate],
  );
  const formattedStartTime = React.useMemo(
    () => formatDate(parsedStartDate, "p"),
    [parsedStartDate, formatDate],
  );
  const formattedWeekday = React.useMemo(
    () => formatDate(parsedStartDate, "EEE").toUpperCase(),
    [parsedStartDate, formatDate],
  );

  const classes = useEventCardCompactStyles(isOverDue, imagePosition, variant);
  const isInteractive = !!(linkUrl || onClick);
  const strings = useEventCardStrings();
  const statusConfig = React.useMemo(() => {
    if (!status || status === "upcoming") return undefined;
    const config = {
      ongoing: { label: strings.statusLive, color: "success" as const },
      cancelled: { label: strings.statusCancelled, color: "danger" as const },
      past: { label: strings.statusOverdue, color: "warning" as const },
    };
    return config[status];
  }, [status, strings]);
  const handleClick = React.useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (linkUrl) {
        window.open(linkUrl, "_blank", "noopener,noreferrer");
      } else if (onClick) {
        onClick(e);
      }
    },
    [linkUrl, onClick],
  );

  const timeBadge =
    leftPanelContent === "time" ? (
      isAllDay ? (
        <Stack
          direction="vertical"
          alignItems="center"
          justifyContent="center"
          gap="0px"
        >
          <TypographyControl
            fontSize={tokens.fontSizeBase200}
            fontWeight="bold"
            color="white"
            style={{ letterSpacing: "0.12em" }}
          >
            {strings.allDay}
          </TypographyControl>
        </Stack>
      ) : (
        <Stack
          direction="vertical"
          alignItems="center"
          justifyContent="center"
          gap="xs"
        >
          <TypographyControl
            fontSize={tokens.fontSizeBase200}
            fontWeight="semibold"
            color="white"
            style={{ letterSpacing: "0.12em" }}
          >
            {formattedWeekday}
          </TypographyControl>
          <TypographyControl
            fontSize={tokens.fontSizeBase600}
            fontWeight="bold"
            color="white"
            style={{
              fontVariantNumeric: "tabular-nums",
              letterSpacing: "0.04em",
            }}
          >
            {formattedStartTime}
          </TypographyControl>
        </Stack>
      )
    ) : null;

  const interactiveProps = React.useMemo(
    () =>
      isInteractive
        ? {
            onClick: handleClick,
            role: "button" as const,
            tabIndex: 0,
            onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleClick(e as unknown as React.MouseEvent<HTMLDivElement>);
              }
            },
          }
        : {},
    [isInteractive, handleClick],
  );

  const renderAddToCalendarAction = (isOverlay: boolean): React.ReactNode => {
    if (!showAddToCalendar) {
      return null;
    }

    return (
      <EventCalendarAction
        item={item}
        isOverlay={isOverlay}
        className={isOverlay ? classes.settingsButtonWrapper : undefined}
      />
    );
  };

  const renderContent = (isOverlay: boolean) => {
    const showInlineCalendarAction = !isOverlay && showAddToCalendar;
    const showStatusBadge = showStatus && statusConfig;

    return (
      <>
        {/* Category + status row */}
        {(category || showStatusBadge || showInlineCalendarAction) && (
          <Stack direction="horizontal" alignItems="center">
            {category && (
              <TypographyControl
                fontSize="xs"
                fontWeight="bold"
                color={
                  isOverlay
                    ? "white"
                    : isOverDue
                      ? OVERDUE_COLOR
                      : tokens.colorBrandForeground1
                }
                className={
                  isOverlay
                    ? classes.overlayCategoryLabel
                    : classes.categoryLabel
                }
              >
                {category}
              </TypographyControl>
            )}
            {(showStatusBadge || showInlineCalendarAction) && (
              <Stack
                direction="horizontal"
                alignItems="center"
                gap="s"
                marginLeft="auto"
              >
                {showStatusBadge && (
                  <Badge
                    appearance="filled"
                    color={showStatusBadge.color}
                    size="medium"
                  >
                    {showStatusBadge.label}
                  </Badge>
                )}
                {showInlineCalendarAction && renderAddToCalendarAction(false)}
              </Stack>
            )}
          </Stack>
        )}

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
              fontSize="s"
              fontWeight="semibold"
              color={isOverlay ? "white" : tokens.colorNeutralForeground1}
              className={
                isOverlay
                  ? classes.overlayHeadline
                  : mergeClasses(classes.headline, classes.headlineHover)
              }
              numberOfLines={headlineLines}
              block
            >
              {title}
            </TypographyControl>
          </Link>
        ) : (
          <TypographyControl
            fontSize="s"
            fontWeight="semibold"
            color={isOverlay ? "white" : tokens.colorNeutralForeground1}
            className={isOverlay ? classes.overlayHeadline : classes.headline}
            numberOfLines={headlineLines}
            block
          >
            {title}
          </TypographyControl>
        )}

        {showDescription && description && (
          <div className={classes.descriptionHideOnMobile}>
            <TypographyControl
              fontSize="xxs"
              color={isOverlay ? "white" : tokens.colorNeutralForeground2}
              numberOfLines={descriptionLines}
              block
            >
              {description}
            </TypographyControl>
          </div>
        )}

        {showMeta && (
          <Stack
            direction="vertical"
            gap="xs"
            paddingRight="xs"
            justifyContent="end"
            marginTop="auto"
          >
            <EventCardMeta
              startDate={startDate}
              endDate={endDate}
              isAllDay={isAllDay}
              location={location}
              isVirtual={isVirtual}
              joinUrl={joinUrl}
              organizer={organizer}
              attendees={attendees}
              maxAttendees={maxAttendees}
              status={status}
              showLocation={showLocation}
              showOrganizer={showOrganizer}
              showAttendees={showAttendees}
              showStatus={showStatus}
              isOverlay={isOverlay}
              locale={locale}
              timeZone={resolvedTimeZone}
            />
          </Stack>
        )}
      </>
    );
  };

  if (variant === "overlay") {
    return (
      <Stack
        direction="vertical"
        className={mergeClasses(
          classes.overlayCard,
          isInteractive ? classes.interactive : undefined,
          className,
        )}
        style={{
          maxWidth: maxWidth ?? "100%",
          minHeight: height ?? 120,
          backgroundColor: !imageUrl ? tokens.colorBrandBackground : undefined,
          ...styles,
        }}
        {...interactiveProps}
      >
        {renderAddToCalendarAction(true)}
        {imageUrl && (
          <BackgroundImage
            src={imageUrl}
            alt={title}
            loading="lazy"
            style={{ position: "absolute", inset: 0, zIndex: 0 }}
          />
        )}
        <div className={classes.overlayContent} />
        {/* Date badge pinned bottom-left over the image */}
        <Stack
          direction="horizontal"
          paddingLeft="m"
          paddingBottom="m"
          className={classes.overlayDateBadgeRow}
        >
          <EventDateBadge
            date={startDate}
            size="small"
            isOverlay
            locale={locale}
          />
        </Stack>
        <Stack
          direction="vertical"
          gap="xs"
          paddingLeft="m"
          paddingRight="m"
          paddingBottom="s"
          className={classes.overlayContentArea}
        >
          {renderContent(true)}
        </Stack>
      </Stack>
    );
  }

  return (
    <Stack
      direction="horizontal"
      gap="m"
      className={mergeClasses(
        classes.card,
        isInteractive ? classes.interactive : undefined,
        className,
      )}
      style={{
        maxWidth: maxWidth ?? "100%",
        minHeight: height ?? undefined,
        ...styles,
      }}
      {...interactiveProps}
    >
      <div
        className={mergeClasses(
          classes.leftPanel,
          !imageUrl ? classes.leftPanelBrandBg : undefined,
        )}
        style={{ width: imageWidth }}
      >
        {imageUrl ? (
          <>
            <img
              src={imageUrl}
              alt={title}
              loading="lazy"
              className={classes.image}
            />
            <div className={classes.imageOverlay} />
            {/* Date/time badge — centred over image */}
            <Stack
              direction="vertical"
              alignItems="center"
              justifyContent="center"
              className={classes.imageBadgeWrapper}
            >
              {timeBadge ?? (
                <EventDateBadge
                  date={startDate}
                  size="small"
                  isOverlay
                  locale={locale}
                />
              )}
            </Stack>
          </>
        ) : (
          <div className={classes.badgeCenteredWrapper}>
            {timeBadge ?? (
              <EventDateBadge date={startDate} size="small" locale={locale} />
            )}
          </div>
        )}
      </div>

      <Stack
        direction="vertical"
        gap="xs"
        paddingTop="m"
        paddingBottom="m"
        paddingLeft="l"
        paddingRight="l"
        className={classes.contentArea}
      >
        {renderContent(false)}
      </Stack>
    </Stack>
  );
};
