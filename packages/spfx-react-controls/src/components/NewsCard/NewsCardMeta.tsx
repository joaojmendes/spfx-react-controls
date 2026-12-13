import * as React from "react";
import { tokens } from "@fluentui/react-components";

import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { NewsStats } from "../NewsStats";
import { OVERDUE_COLOR } from "./useNewsCardStyles";

export interface INewsCardMetaProps {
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
 * Shared meta section for all news card variants.
 *
 * Layout (vertical, gap-free):
 *   Row 1 — author (if present)
 *   Row 2 — date (left)  ·  stats (right)
 */
export const NewsCardMeta: React.FC<INewsCardMetaProps> = ({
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
  const hasAuthor = showAuthorDate && !!author;
  const hasDate = showAuthorDate && !!dateText;
  const hasStats =
    (showStats && (views !== undefined || likes !== undefined)) ||
    (showComments && comments !== undefined) ||
    showShare;

  if (!hasAuthor && !hasDate && !hasStats) return null;

  const authorColor = isOverlay ? "white" : tokens.colorNeutralForeground2;

  const dateColor = isOverDue
    ? OVERDUE_COLOR
    : isOverlay
      ? "white"
      : tokens.colorNeutralForeground3;

  const statsColor = isOverlay ? "white" : tokens.colorNeutralForeground3;

  return (
    <Stack
      direction="vertical"
      gap="0px"
      className={className}
      style={{ ...style }}
      paddingTop="s"
    >
      <Stack direction="horizontal" gap="0px" justifyContent="space-between">
        {/* Left column: author pinned to top, date pinned to bottom */}
        <Stack direction="vertical" gap="0px" justifyContent="end">
          {hasAuthor && (
            <TypographyControl
              fontWeight="semibold"
              fontSize="12px"
              color={authorColor}
              style={{ lineHeight: "1.3" }}
            >
              {author}
            </TypographyControl>
          )}
          {hasDate && (
            <TypographyControl
              fontSize="11px"
              color={dateColor}
              style={{ lineHeight: "1.2" }}
            >
              {dateText}
            </TypographyControl>
          )}
        </Stack>
        {/* Right column: stats (icon on top, number on bottom per stat) */}
        {hasStats && (
          <NewsStats
            views={showStats ? views : undefined}
            likes={showStats ? likes : undefined}
            comments={comments}
            showComments={showComments}
            color={statsColor}
            isOverDue={isOverDue}
            showShare={showShare}
            onShare={onShare}
          />
        )}
      </Stack>
    </Stack>
  );
};
