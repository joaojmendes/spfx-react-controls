import * as React from "react";
import { mergeClasses, tokens, Link } from "@fluentui/react-components";

import { AspectRatio } from "../AspectRatio";
import { BackgroundImage } from "../BackgroundImage";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { useDateUtils } from "../../utils/useDateUtils";
import { useNewsCardInteraction } from "../../hooks/useNewsCardInteraction";
import { INewsCardProps } from "./INewsCardProps";
import { useNewsCardStyles, OVERDUE_COLOR } from "./useNewsCardStyles";
import { NewsCardMeta } from "./NewsCardMeta";
import {
  getResponsiveImageUrl,
  getResponsiveSrcSet,
} from "./getResponsiveImageUrl";

export const NewsCard: React.FC<INewsCardProps> = (props) => {
  const {
    item,
    linkUrl,
    onClick,
    isOverDue = false,
    variant = "default",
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
    showComments = true,
    showShare = false,
    onShare,
    imageHeight,
  } = props;

  const activeVariant = variant ?? "default";
  const resolvedMaxWidth = maxWidth ?? 280;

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

  const classes = useNewsCardStyles(isOverDue);
  const { formatUtcDate } = useDateUtils(locale, timeZone);

  const { dateText, isInteractive } = useNewsCardInteraction({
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
          fontWeight={isOverlay ? "bold" : "semibold"}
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
          className={isOverlay ? classes.overlayHeadline : classes.headline}
          style={{ lineHeight: tokens.lineHeightBase400 }}
          numberOfLines={headlineLines}
          block
        >
          {headline}
        </TypographyControl>
      )}

      {showBodyText !== false && bodyText && (
        <div className={classes.bodyTextHideOnMobile}>
          <TypographyControl
            fontSize="xxs"
            color={isOverlay ? "white" : tokens.colorNeutralForeground2}
            numberOfLines={bodyLines}
            block
            paddingTop="s"
          >
            {bodyText}
          </TypographyControl>
        </div>
      )}

      <NewsCardMeta
        author={author}
        dateText={dateText}
        views={views}
        likes={likes}
        comments={comments}
        isOverlay={isOverlay}
        isOverDue={isOverDue}
        showAuthorDate={showAuthorDate}
        showStats={showStats}
        showComments={showComments}
        showShare={showShare}
        onShare={onShare ? () => onShare(item) : undefined}
        className={isOverlay ? undefined : classes.metaStack}
        style={isOverlay ? { marginTop: tokens.spacingVerticalM } : undefined}
      />
    </>
  );

  if (activeVariant === "overlay") {
    return (
      <Stack
        direction="vertical"
        className={mergeClasses(classes.overlayCard, className)}
        style={{
          maxWidth: maxWidth ?? 280,
          minHeight: 280,
          backgroundColor: !imageUrl
            ? tokens.colorNeutralBackground3
            : undefined,
          ...styles,
        }}
      >
        {imageUrl && (
          <BackgroundImage
            src={getResponsiveImageUrl(
              imageUrl,
              resolvedMaxWidth as number,
              280,
            )}
            alt={headline}
            loading="lazy"
            className={classes.overlayImage}
          />
        )}
        <div className={classes.overlayContent} />
        <div style={{ flex: 1 }} />
        <Stack
          direction="vertical"
          gap="xs"
          paddingLeft="m"
          paddingRight="m"
          paddingBottom="m"
          style={{ position: "relative", zIndex: 1 }}
        >
          {renderContent(true)}
        </Stack>
      </Stack>
    );
  }

  return (
    <Stack
      direction="vertical"
      className={mergeClasses(classes.card, className)}
      style={{
        maxWidth: maxWidth ?? 280,
        ...styles,
      }}
    >
      {imageUrl && (
        <AspectRatio ratio={16 / 9}>
          <img
            src={getResponsiveImageUrl(
              imageUrl,
              resolvedMaxWidth as number,
              imageHeight ?? 210,
            )}
            srcSet={getResponsiveSrcSet(imageUrl, resolvedMaxWidth as number)}
            sizes={`${resolvedMaxWidth}px`}
            alt={headline}
            className={classes.image}
            loading="lazy"
          />
        </AspectRatio>
      )}
      <Stack direction="vertical" className={classes.content}>
        {renderContent(false)}
      </Stack>
    </Stack>
  );
};
