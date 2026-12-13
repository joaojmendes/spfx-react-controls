import * as React from "react";
import { tokens } from "@fluentui/react-components";

import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { NewsStats } from "../NewsStats";
import { OVERDUE_COLOR } from "./useNewsCardCompactStyles";

export interface INewsCardCompactMetaProps {
  author?: string;
  dateText?: string;
  views?: number;
  likes?: number;
  comments?: number;
  /** Show the comments count. @default true */
  showComments?: boolean;
  /** Renders white text for use on dark overlay cards */
  isOverlay?: boolean;
  isOverDue?: boolean;
  showAuthorDate?: boolean;
  showStats?: boolean;
  /** Show a share icon-button in the stats row. @default false */
  showShare?: boolean;
  /** Called when the user clicks the share button. */
  onShare?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Meta section for compact news card variants.
 *
 * Overlay — single row: "author · date" on the left, stats on the right (all white).
 * Default — inline row: author (bold) · date (muted), stats on the right.
 */
export const NewsCardCompactMeta: React.FC<INewsCardCompactMetaProps> = ({
  author,
  dateText,
  views,
  likes,
  comments,
  showComments = true,
  isOverlay = false,
  isOverDue = false,
  showAuthorDate = true,
  showStats = true,
  showShare = false,
  onShare,
  className,
  style,
}) => {
  const hasAuthorDate = showAuthorDate && (!!author || !!dateText);
  const hasStats =
    (showStats && (views !== undefined || likes !== undefined)) ||
    (showComments && comments !== undefined) ||
    showShare;

  if (!hasAuthorDate && !hasStats) return null;

  if (isOverlay) {
    return (
      <Stack
        direction="horizontal"
        gap="0px"
        justifyContent="space-between"
        alignItems="center"
        className={className}
        style={style}
      >
        {hasAuthorDate && (
          <TypographyControl fontSize="xs" color={"white"}>
            {[author, dateText].filter(Boolean).join(" · ")}
          </TypographyControl>
        )}
        {hasStats && (
          <NewsStats
            views={showStats ? views : undefined}
            likes={showStats ? likes : undefined}
            comments={comments}
            showComments={showComments}
            color={"white"}
            iconSize={14}
            heartSize={11}
            showShare={showShare}
            onShare={onShare}
          />
        )}
      </Stack>
    );
  }

  return (
    <Stack
      direction="vertical"
      gap="0px"
      marginTop="auto"
      className={className}
      style={style}
    >
      <Stack
        direction="horizontal"
        gap="0px"
        justifyContent="space-between"
        alignItems="center"
      >
        {hasAuthorDate && (
          <Stack direction="horizontal" gap="xs" wrap>
            {author && (
              <TypographyControl
                fontSize="12px"
                fontWeight="semibold"
                color={
                  isOverDue ? OVERDUE_COLOR : tokens.colorNeutralForeground2
                }
                style={{ lineHeight: tokens.lineHeightBase200 }}
              >
                {author}
              </TypographyControl>
            )}
            {author && dateText && (
              <TypographyControl
                fontSize="12px"
                fontWeight="semibold"
                color={tokens.colorNeutralForeground3}
                style={{ lineHeight: tokens.lineHeightBase200 }}
              >
                ·
              </TypographyControl>
            )}
            {dateText && (
              <TypographyControl
                fontSize="12px"
                color={
                  isOverDue ? OVERDUE_COLOR : tokens.colorNeutralForeground3
                }
                style={{ lineHeight: tokens.lineHeightBase200 }}
              >
                {dateText}
              </TypographyControl>
            )}
          </Stack>
        )}
        {hasStats && (
          <NewsStats
            views={showStats ? views : undefined}
            likes={showStats ? likes : undefined}
            comments={comments}
            showComments={showComments}
            color={tokens.colorNeutralForeground3}
            isOverDue={isOverDue}
            iconSize={20}
            heartSize={16}
            paddingTop="4px"
            showShare={showShare}
            onShare={onShare}
          />
        )}
      </Stack>
    </Stack>
  );
};
