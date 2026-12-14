import * as React from "react";
import { mergeClasses, tokens, Link } from "@fluentui/react-components";

import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { useDateUtils } from "../../utils/useDateUtils";
import { useNewsCardInteraction } from "../../hooks/useNewsCardInteraction";
import { INewsCardCompactProps } from "./INewsCardCompactProps";
import {
  useNewsCardCompactStyles,
  OVERDUE_COLOR,
} from "./useNewsCardCompactStyles";
import { NewsCardCompactMeta } from "./NewsCardCompactMeta";
import {
  getResponsiveImageUrl,
  getResponsiveSrcSet,
} from "../NewsCard/getResponsiveImageUrl";

/**
 * NewsCardCompact
 *
 * A horizontal news card optimised for small devices and tight layouts.
 * Thumbnail on the left, category + headline + meta on the right.
 */
export const NewsCardCompact: React.FC<INewsCardCompactProps> = (props) => {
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
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone,
    headlineLines,
    bodyLines,
    showBodyText = true,
    showAuthorDate = true,
    showStats = true,
    showShare = false,
    onShare,
  } = props;

  const {
    category,
    headline,
    bodyText,
    author,
    date,
    imageUrl,
    views,
    likes,
    comments,
  } = item;

  const classes = useNewsCardCompactStyles(
    isOverDue,
    imagePosition,
    variant,
    imageUrl,
  );
  const { formatUtcDate } = useDateUtils(locale, timeZone);

  const { dateText, isInteractive, interactiveProps } = useNewsCardInteraction({
    linkUrl,
    onClick,
    date,
    headline,
    formatUtcDate,
  });

  const renderContent = (isOverlay: boolean) => (
    <>
      {category && (
        <TypographyControl
          fontSize="xs"
          fontWeight="bold"
          color={
            isOverlay
              ? tokens.colorBrandBackground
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
            style={{ lineHeight: tokens.lineHeightBase400 }}
            numberOfLines={headlineLines}
            block
          >
            {headline}
          </TypographyControl>
        </Link>
      ) : (
        <TypographyControl
          fontSize="m"
          fontWeight="semibold"
          color={isOverlay ? "white" : tokens.colorNeutralForeground1}
          style={{ lineHeight: tokens.lineHeightBase400 }}
          numberOfLines={headlineLines}
        >
          {headline}
        </TypographyControl>
      )}

      {showBodyText !== false && bodyText && (
        <div className={classes.bodyTextHideOnMobile}>
          <TypographyControl
            fontSize="s"
            color={isOverlay ? "white" : tokens.colorNeutralForeground2}
            numberOfLines={bodyLines ?? 1}
            block
          >
            {bodyText}
          </TypographyControl>
        </div>
      )}
      <Stack
        direction="vertical"
        gap="xs"
        paddingRight="xl"
        justifyContent="end"
        marginTop="auto"
      >
        <NewsCardCompactMeta
          author={author}
          dateText={dateText}
          views={views}
          likes={likes}
          comments={comments}
          isOverlay={isOverlay}
          isOverDue={isOverDue}
          showAuthorDate={showAuthorDate}
          showStats={showStats}
          showShare={showShare}
          onShare={onShare ? () => onShare(item) : undefined}
        />
      </Stack>
    </>
  );

  if (variant === "overlay") {
    return (
      <Stack
        direction="vertical"
        className={mergeClasses(classes.overlayCard, className)}
        style={{
          maxWidth: maxWidth ?? "100%",
          minHeight: height ?? 160,
          cursor: isInteractive ? "pointer" : undefined,
          ...styles,
        }}
        {...interactiveProps}
      >
        <div className={classes.overlayContent} />
        <div style={{ flex: 1 }} />
        <Stack
          direction="vertical"
          gap="xs"
          paddingLeft="m"
          paddingRight="m"
          paddingBottom="s"
          style={{ position: "relative", zIndex: 1 }}
        >
          {renderContent(true)}
        </Stack>
      </Stack>
    );
  }

  return (
    <Stack
      direction="horizontal"
      className={mergeClasses(classes.card, className)}
      style={{
        maxWidth: maxWidth ?? "100%",
        height: height ?? undefined,
        flexDirection: imagePosition === "right" ? "row-reverse" : "row",
        cursor: isInteractive ? "pointer" : "default",
        ...styles,
      }}
      {...interactiveProps}
    >
      {imageUrl && (
        <div className={classes.imageContainer} style={{ width: imageWidth }}>
          <img
            src={getResponsiveImageUrl(imageUrl, imageWidth, height ?? 120)}
            srcSet={getResponsiveSrcSet(imageUrl, imageWidth)}
            sizes={`${imageWidth}px`}
            alt={headline}
            className={classes.image}
            loading="lazy"
          />
        </div>
      )}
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
