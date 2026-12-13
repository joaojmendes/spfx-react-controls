import * as React from "react";
import { Button, Image, tokens, Tooltip } from "@fluentui/react-components";
import {
  EyeRegular,
  CommentRegular,
  ShareRegular,
} from "@fluentui/react-icons";
import { useNewsStatsStyles } from "./useNewsStatsStyles";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { useFluentEmoji } from "../../hooks/useFluentEmoji";
import { formatCount } from "../../utils/formatCount";
import { useNewsStatsStrings } from "../../hooks/useLocalizationStrings";

export interface INewsStatsProps {
  views?: number;
  likes?: number;
  /** Number of comments to display */
  comments?: number;
  /** Show the comments count. @default true */
  showComments?: boolean;
  color: string;
  isOverDue?: boolean;
  iconSize?: number;
  heartSize?: number;
  paddingTop?: string;
  /** Show a share icon-button. @default false */
  showShare?: boolean;
  /** Called when the user clicks the share button. */
  onShare?: () => void;
}

export const NewsStats: React.FC<INewsStatsProps> = ({
  views,
  likes,
  comments,
  showComments = true,
  color,
  isOverDue = false,
  iconSize = 20,
  heartSize = 16,
  paddingTop,
  showShare = false,
  onShare,
}) => {
  const getEmojiUrl = useFluentEmoji();
  const strings = useNewsStatsStrings();
  const heartUrl = getEmojiUrl.getEmoji("heart");
  const viewsColor = isOverDue ? tokens.colorStatusWarningForeground1 : color;
  const styles = useNewsStatsStyles(color, viewsColor, iconSize);

  if (
    views === undefined &&
    (likes === undefined || likes <= 0) &&
    (!showComments || comments === undefined || comments <= 0) &&
    !showShare
  )
    return null;

  const chipStyle: React.CSSProperties = {
    backgroundColor: tokens.colorNeutralBackgroundAlpha,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    backdropFilter: "blur(6px)",
  };

  const numberViewsFormated = React.useMemo(() => {
    return views !== undefined ? formatCount(views) : undefined;
  }, [views]);
  const numberLikesFormated = React.useMemo(
    () => (likes !== undefined ? formatCount(likes) : undefined),
    [likes],
  );
  const numberCommentsFormated = React.useMemo(
    () => (comments !== undefined ? formatCount(comments) : undefined),
    [comments],
  );
  return (
    <Stack
      direction="horizontal"
      gap="xs"
      alignItems="flex-start"
      style={paddingTop ? { paddingTop } : undefined}
    >
      {views !== undefined && (
        <Stack direction="vertical" alignItems="center" gap="0px">
          <Tooltip
            content={`${numberViewsFormated} ${strings.views}`}
            relationship="label"
            withArrow
          >
            <div>
              <Button
                appearance="subtle"
                shape="circular"
                size="small"
                icon={<EyeRegular className={styles.viewIcon} aria-hidden />}
                aria-label={strings.views}
                style={{ cursor: "default", ...chipStyle }}
              />
            </div>
          </Tooltip>
          <TypographyControl
            fontSize="10px"
            color={viewsColor}
            fontWeight="semibold"
            style={{ textAlign: "center" }}
          >
            {numberViewsFormated}
          </TypographyControl>
        </Stack>
      )}
      {likes !== undefined && likes > 0 && (
        <Stack direction="vertical" alignItems="center" gap="0px">
          {heartUrl && (
            <Tooltip
              content={`${numberLikesFormated} ${strings.likes}`}
              relationship="label"
              withArrow
            >
              <div>
                <Button
                  appearance="subtle"
                  shape="circular"
                  size="small"
                  icon={
                    <Image
                      src={heartUrl}
                      alt=""
                      aria-hidden={true}
                      width={heartSize}
                      height={heartSize}
                    />
                  }
                  aria-label={strings.likes}
                  style={{ cursor: "default", ...chipStyle }}
                />
              </div>
            </Tooltip>
          )}
          <TypographyControl
            fontSize="10px"
            color={color}
            fontWeight="semibold"
            style={{ textAlign: "center" }}
          >
            {numberLikesFormated}
          </TypographyControl>
        </Stack>
      )}
      {showComments && comments !== undefined && comments > 0 && (
        <Stack direction="vertical" alignItems="center" gap="0px">
          <Tooltip
            content={`${numberCommentsFormated} ${strings.comments}`}
            relationship="label"
            withArrow
          >
            <div>
              <Button
                appearance="subtle"
                shape="circular"
                size="small"
                icon={<CommentRegular className={styles.commentIcon} />}
                aria-label={strings.comments}
                style={{ cursor: "default", ...chipStyle }}
              />
            </div>
          </Tooltip>
          <TypographyControl
            fontSize="10px"
            color={color}
            fontWeight="semibold"
            style={{ textAlign: "center" }}
          >
            {numberCommentsFormated}
          </TypographyControl>
        </Stack>
      )}
      {showShare && (
        <Stack direction="vertical" alignItems="center" gap="0px">
          <Tooltip content={strings.share} relationship="label" withArrow>
            <Button
              appearance="subtle"
              shape="circular"
              size="small"
              icon={<ShareRegular className={styles.buttonIcon} />}
              aria-label={strings.share}
              style={{ ...chipStyle }}
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onShare?.();
              }}
            />
          </Tooltip>
        </Stack>
      )}
    </Stack>
  );
};
