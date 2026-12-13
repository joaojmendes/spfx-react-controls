import * as React from "react";
import {
  Button,
  Divider,
  mergeClasses,
  Tooltip,
} from "@fluentui/react-components";
import { ArrowRight16Regular } from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { AspectRatio } from "../AspectRatio";
import { INewsTrendingFeedProps } from "./INewsTrendingFeedProps";
import { useNewsTrendingFeedStyles } from "./useNewsTrendingFeedStyles";
import { useNewsTrendingFeedStrings } from "../../hooks/useLocalizationStrings";

/**
 * NewsTrendingFeed
 *
 * A self-contained "Trending News" widget card.
 * Renders a titled card with an optional "view all" arrow button and a clean
 * vertical list of compact news items — thumbnail + category + headline,
 * separated by inset dividers.
 *
 * @example
 * ```tsx
 * <NewsTrendingFeed title="Trending News" items={myItems} onViewAll={() => navigate('/news')} />
 * ```
 */
export const NewsTrendingFeed: React.FC<INewsTrendingFeedProps> = ({
  items,
  title,
  imageSize = 64,
  maxItems,
  onViewAll,
  height,
  className,
}) => {
  const classes = useNewsTrendingFeedStyles(imageSize, height);
  const strings = useNewsTrendingFeedStrings();
  const displayTitle = title ?? strings.defaultTitle;
  const visibleItems = maxItems != null ? items.slice(0, maxItems) : items;

  return (
    <Stack
      direction="vertical"
      className={mergeClasses(classes.root, className)}
    >
      {/*   Header  */}
      <Stack
        direction="horizontal"
        alignItems="center"
        justifyContent="space-between"
        paddingLeft="l"
        paddingRight="l"
        paddingTop="m"
        paddingBottom="m"
      >
        <TypographyControl fontSize="l" fontWeight="semibold">
          {displayTitle}
        </TypographyControl>

        {onViewAll && (
          <Tooltip content={strings.viewAll} relationship="label" withArrow>
            <Button
              className={classes.viewAllButton}
              icon={<ArrowRight16Regular />}
              appearance="subtle"
              shape="circular"
              size="small"
              onClick={onViewAll}
            />
          </Tooltip>
        )}
      </Stack>

      <Divider className={classes.divider} />

      {/*   List   */}
      <Stack
        direction="vertical"
        paddingTop="xs"
        paddingBottom="xs"
        className={classes.list}
      >
        {visibleItems.map((item, index) => {
          const handleClick = () => {
            if (item.linkUrl)
              window.open(item.linkUrl, "_blank", "noopener,noreferrer");
          };
          const isInteractive = Boolean(item.linkUrl);

          return (
            <React.Fragment key={item.id ?? index}>
              <Stack
                direction="horizontal"
                alignItems="center"
                gap="m"
                paddingLeft="l"
                paddingRight="l"
                paddingTop="s"
                paddingBottom="s"
                className={mergeClasses(
                  classes.item,
                  isInteractive ? classes.itemInteractive : undefined,
                )}
                onClick={isInteractive ? handleClick : undefined}
                onKeyDown={(e: React.KeyboardEvent) => {
                  if (isInteractive && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    handleClick();
                  }
                }}
                role={isInteractive ? "button" : undefined}
                tabIndex={isInteractive ? 0 : undefined}
                aria-label={isInteractive ? item.headline : undefined}
              >
                {/* Thumbnail */}
                <div className={classes.thumbnail}>
                  {item.imageUrl ? (
                    <AspectRatio
                      ratio={1}
                      maxWidth={imageSize}
                      maxHeight={imageSize}
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.headline}
                        className={classes.thumbnailImage}
                        loading="lazy"
                      />
                    </AspectRatio>
                  ) : (
                    <div className={classes.thumbnailPlaceholder} />
                  )}
                </div>

                {/* Text */}
                <Stack
                  direction="vertical"
                  gap="xs"
                  className={classes.content}
                >
                  {item.category && (
                    <TypographyControl
                      fontSize="xs"
                      fontWeight="semibold"
                      className={classes.category}
                    >
                      {item.category}
                    </TypographyControl>
                  )}
                  <Tooltip
                    content={item.headline}
                    relationship="description"
                    withArrow
                  >
                    <TypographyControl
                      fontSize="s"
                      fontWeight="semibold"
                      numberOfLines={2}
                      block
                    >
                      {item.headline}
                    </TypographyControl>
                  </Tooltip>
                </Stack>
              </Stack>

              {index < visibleItems.length - 1 && (
                <div className={classes.itemSeparator} />
              )}
            </React.Fragment>
          );
        })}
      </Stack>
    </Stack>
  );
};
