import * as React from "react";
import { mergeClasses, tokens, Link, Badge } from "@fluentui/react-components";

import { BackgroundImage } from "../BackgroundImage";
import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl";
import { EventDateBadge } from "../EventDateBadge";
import { EventCalendarAction } from "../EventCalendarAction/EventCalendarAction";
import { EventCardMeta } from "../EventCardMeta";
import { IEventBigCardProps } from "./IEventBigCardProps";
import { useEventBigCardStyles, OVERDUE_COLOR } from "./useEventBigCardStyles";
import { useEventCardStrings } from "../../hooks/useLocalizationStrings";

export const EventBigCard: React.FC<IEventBigCardProps> = (props) => {
  const {
    item,
    imageWidth = 320,
    cardHeight = 340,
    variant = "default",
    linkUrl,
    onClick,
    isOverDue = false,
    className,
    styles,
    maxWidth,
    locale = navigator.language,
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone,
    headlineLines,
    descriptionLines,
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

  const classes = useEventBigCardStyles(isOverDue);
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
                  ? isOverDue
                    ? OVERDUE_COLOR
                    : "white"
                  : isOverDue
                    ? OVERDUE_COLOR
                    : tokens.colorBrandForeground1
              }
              className={classes.categoryLabel}
            >
              {category}
            </TypographyControl>
          )}
          {showStatus && statusConfig && (
            <Badge
              appearance="filled"
              color={statusConfig.color}
              size="medium"
            >
              {statusConfig.label}
            </Badge>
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
            fontSize={isOverlay ? "l" : "xl"}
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
          fontSize={isOverlay ? "l" : "xl"}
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
        <TypographyControl
          fontSize={isOverlay ? "s" : "m"}
          color={isOverlay ? "white" : tokens.colorNeutralForeground2}
          className={
            isOverlay
              ? classes.descriptionPaddingOverlay
              : classes.descriptionPaddingDefault
          }
          numberOfLines={descriptionLines}
          block
        >
          {description}
        </TypographyControl>
      )}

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
          className={isOverlay ? classes.metaOverlay : classes.metaStack}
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
          maxWidth: maxWidth ?? "100%",
          minHeight: cardHeight,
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
        {/* Date badge pinned top-left over the image */}
        <Stack
          direction="horizontal"
          paddingLeft="xl"
          paddingTop="xl"
          className={classes.overlayDateBadgeRow}
        >
          <EventDateBadge
            date={startDate}
            size="large"
            isOverlay
            locale={locale}
          />
        </Stack>
        <div className={classes.overlaySpacer} />
        <Stack
          direction="vertical"
          gap="xs"
          paddingLeft="xl"
          paddingRight="xl"
          paddingBottom="xl"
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
      className={mergeClasses(
        classes.card,
        isInteractive ? classes.interactive : undefined,
        className,
      )}
      style={{
        maxWidth: maxWidth ?? "100%",
        height: cardHeight,
        ...styles,
      }}
      {...interactiveProps}
    >
      {renderAddToCalendarAction(false)}
      {/* Left panel: image with badge overlaid, or standalone date-badge block */}
      {imageUrl ? (
        <div className={classes.imageContainer} style={{ width: imageWidth }}>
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
              size="large"
              isOverlay
              locale={locale}
            />
          </Stack>
        </div>
      ) : (
        <div className={classes.dateBadgePanel} style={{ width: imageWidth }}>
          <EventDateBadge date={startDate} size="large" locale={locale} />
        </div>
      )}

      {/* Right content */}
      <Stack
        direction="vertical"
        gap="s"
        paddingTop="xl"
        paddingBottom="xl"
        paddingLeft="xl"
        paddingRight="xl"
        className={classes.contentArea}
      >
        {renderContent(false)}
      </Stack>
    </Stack>
  );
};
