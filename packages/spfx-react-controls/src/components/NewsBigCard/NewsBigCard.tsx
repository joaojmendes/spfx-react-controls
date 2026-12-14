import * as React from "react";
import { mergeClasses, tokens, Link } from "@fluentui/react-components";

import { BackgroundImage } from "../BackgroundImage";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { useDateUtils } from "../../utils/useDateUtils";
import { useNewsCardInteraction } from "../../hooks/useNewsCardInteraction";
import { INewsBigCardProps } from "./INewsBigCardProps";
import { useNewsBigCardStyles, OVERDUE_COLOR } from "./useNewsBigCardStyles";
import { NewsCardMeta } from "../NewsCard/NewsCardMeta";
import {
  getResponsiveImageUrl,
  getResponsiveSrcSet,
} from "../NewsCard/getResponsiveImageUrl";

/**
 * NewsBigCard
 *
 * A large horizontal news card with a prominent image on the left and rich
 * content on the right — category, headline, body text, author and date.
 * Follows the same interaction and style patterns as NewsCard.
 */
export const NewsBigCard: React.FC<INewsBigCardProps> = (props) => {
  const {
    item,
    imageWidth = 320,
    height = 340,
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
    showComments = true,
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

  const classes = useNewsBigCardStyles(isOverDue);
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
            style={{ lineHeight: tokens.lineHeightBase400 }}
            numberOfLines={headlineLines}
            block
          >
            {headline}
          </TypographyControl>
        </Link>
      ) : (
        <TypographyControl
          fontSize={isOverlay ? "l" : "xl"}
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
        <div
          style={{
            paddingTop: isOverlay
              ? tokens.spacingHorizontalM
              : tokens.spacingHorizontalS,
          }}
        >
          <TypographyControl
            fontSize={isOverlay ? "s" : "m"}
            color={isOverlay ? "white" : tokens.colorNeutralForeground2}
            numberOfLines={bodyLines}
            block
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
        style={
          isOverlay
            ? { paddingTop: tokens.spacingVerticalS }
            : { paddingTop: tokens.spacingVerticalL }
        }
      />
    </>
  );

  if (variant === "overlay") {
    return (
      <Stack
        direction="vertical"
        className={mergeClasses(classes.overlayCard, className)}
        style={{
          maxWidth: maxWidth ?? "100%",
          minHeight: height ?? 340,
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
              typeof maxWidth === "number" ? maxWidth : 800,
              (height as number) ?? 340,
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
          paddingLeft="xl"
          paddingRight="xl"
          paddingBottom="xl"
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
        height,
        ...styles,
      }}
    >
      {imageUrl && (
        <div className={classes.imageContainer} style={{ width: imageWidth }}>
          <img
            src={getResponsiveImageUrl(
              imageUrl,
              imageWidth,
              (height as number) ?? 340,
            )}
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
