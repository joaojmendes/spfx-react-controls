import * as React from "react";
import { mergeClasses, tokens, Link, Badge } from "@fluentui/react-components";

import { AspectRatio } from "../AspectRatio";
import { BackgroundImage } from "../BackgroundImage";
import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl";
import { IEventCardProps } from "./IEventCardProps";
import { useEventCardStyles, OVERDUE_COLOR } from "./useEventCardStyles";
import { EventDateBadge } from "../EventDateBadge";
import { EventCardMeta } from "../EventCardMeta";
import {
  useEventCardStrings,
  useLocalization,
} from "../../hooks/useLocalizationStrings";
import { EventCalendarAction } from "../EventCalendarAction/EventCalendarAction";

export const EventCard: React.FC<IEventCardProps> = (props) => {
  const {
    item,
    linkUrl,
    onClick,
    isOverDue = false,
    variant = "default",
    className,
    styles,
    maxWidth,
    locale,
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone,
    headlineLines = 2,
    descriptionLines = 3,
    showDescription = true,
    showMeta = true,
    showLocation = true,
    showOrganizer = true,
    showAttendees = true,
    showStatus = true,
    showAddToCalendar = true,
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

  const classes = useEventCardStyles(isOverDue);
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
  const localizationContext = useLocalization();
  const resolvedLocale =
    locale ?? localizationContext?.locale ?? navigator.language;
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
        className={classes.settingsButtonWrapper}
      />
    );
  };

  const renderContent = (isOverlay: boolean) => (
    <>
      {/* Category + status row */}
      {(category || (showStatus && statusConfig)) && (
        <Stack
          direction="horizontal"
          justifyContent="space-between"
          alignItems="center"
        >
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
                isOverlay ? classes.overlayCategoryLabel : classes.categoryLabel
              }
            >
              {category}
            </TypographyControl>
          )}
          {showStatus && statusConfig && (
            <Badge appearance="filled" color={statusConfig.color} size="medium">
              {statusConfig.label}
            </Badge>
          )}
        </Stack>
      )}

      {/* Title */}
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
            fontSize="m"
            fontWeight="semibold"
            color={isOverlay ? "white" : tokens.colorNeutralForeground1}
            className={isOverlay ? classes.overlayHeadline : classes.headline}
            numberOfLines={headlineLines}
            block
          >
            {title}
          </TypographyControl>
        </Link>
      ) : (
        <TypographyControl
          fontSize="m"
          fontWeight="semibold"
          color={isOverlay ? "white" : tokens.colorNeutralForeground1}
          className={isOverlay ? classes.overlayHeadline : classes.headline}
          numberOfLines={headlineLines}
          block
        >
          {title}
        </TypographyControl>
      )}

      {/* Description */}
      {showDescription && description && (
        <TypographyControl
          fontSize="xxs"
          color={isOverlay ? "white" : tokens.colorNeutralForeground2}
          numberOfLines={descriptionLines}
          block
          paddingTop="s"
        >
          {description}
        </TypographyControl>
      )}

      {/* Meta */}
      {showMeta && (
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
          timeZone={timeZone}
          className={isOverlay ? classes.overlayMeta : classes.metaStack}
        />
      )}
    </>
  );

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
          maxWidth: maxWidth ?? 280,
          minHeight: 280,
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
            className={classes.overlayImage}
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
            locale={resolvedLocale}
            timezone={timeZone}
          />
        </Stack>
        <Stack
          direction="vertical"
          gap="xs"
          paddingLeft="m"
          paddingRight="m"
          paddingBottom="m"
          className={classes.overlayContentArea}
        >
          {renderContent(true)}
        </Stack>
      </Stack>
    );
  }

  return (
    <Stack
      direction="vertical"
      className={mergeClasses(
        classes.card,
        isInteractive ? classes.interactive : undefined,
        className,
      )}
      style={{
        maxWidth: maxWidth ?? 280,
        ...styles,
      }}
      {...interactiveProps}
    >
      {renderAddToCalendarAction(false)}
      {imageUrl ? (
        <AspectRatio ratio={16 / 9}>
          <img
            src={imageUrl}
            alt={title}
            className={classes.image}
            loading="lazy"
          />
          <div className={classes.imageOverlay} />
          {/* Date badge — centred over image */}
          <Stack
            direction="vertical"
            alignItems="center"
            justifyContent="center"
            className={classes.imageBadgeWrapper}
          >
            <EventDateBadge
              date={startDate}
              size="small"
              isOverlay
              locale={locale}
            />
          </Stack>
        </AspectRatio>
      ) : (
        <AspectRatio ratio={16 / 9}>
          <Stack
            direction="vertical"
            alignItems="center"
            justifyContent="center"
            width="100%"
            height="100%"
            background={tokens.colorBrandBackground}
          >
            <EventDateBadge date={startDate} size="small" locale={locale} />
          </Stack>
        </AspectRatio>
      )}
      <Stack direction="vertical" className={classes.content}>
        {renderContent(false)}
      </Stack>
    </Stack>
  );
};
