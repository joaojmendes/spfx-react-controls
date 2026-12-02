import React, { useCallback, useMemo } from "react";
import {
  AvatarGroup,
  AvatarGroupItem,
  AvatarGroupPopover,
 
  CardHeader,
  Button,
  Tooltip,
  tokens,
} from "@fluentui/react-components";
import {
  ShareRegular,
  ArrowCounterclockwiseRegular,
} from "@fluentui/react-icons";
import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl";
import { InlineSVG } from "../InlineSVG";
import { ShowMessage } from "../showMessage";
import { EMessageType } from "../../constants/EMessageTypes";
import type { IRecentlySharedInsightsProps } from "./IRecentlySharedInsightsProps";
import type { IRecentlySharedItem } from "./IRecentlySharedItem";
import { RecentlySharedInsightsSkeleton } from "./RecentlySharedInsightsSkeleton";
import { useRecentlySharedInsightsStyles } from "./useRecentlySharedInsightsStyles";
import { useRecentlySharedInsightsStrings } from "../../hooks/useLocalizationStrings";
import { useTimeZoneHelper } from "../..";
import { CheckboxVisibility, DetailsList, SelectionMode } from "../DetailsList";
import type { IColumn } from "../DetailsList";
 
const EMPTY_SELECTED_KEYS: readonly React.Key[] = [];

export const RecentlySharedInsights: React.FC<IRecentlySharedInsightsProps> =
  React.memo(
    ({
      items = [],
      isLoading = false,
      error,
      onRetry,
      onItemClick,
      title,
      noItemsMessage,
      skeletonCount = 6,
      renderAvatar,
      maxAvatars = 5,
      className,
      style,
      locale = navigator.language,
      timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone,
      hasNextPage = false,
      onLoadMore,
      isLoadingMore = false,
      virtualizedHeight = 600,
      virtualizedItemSize = 100,
    }) => {
      const localizationString = useRecentlySharedInsightsStrings();
      const styles = useRecentlySharedInsightsStyles();
      const { formatDate } = useTimeZoneHelper(timeZone, locale);

      const handleItemClick = useCallback(
        (item: IRecentlySharedItem) => {
          if (onItemClick) {
            onItemClick(item);
            return;
          }
          if (item.url) {
            window.open(item.url, "_blank", "noopener,noreferrer");
          }
        },
        [onItemClick],
      );

      const columns: IColumn<IRecentlySharedItem>[] = useMemo(
        () => [
          {
            key: "title",
            name: localizationString.nameColumn,
            minWidth: 200,
            currentWidth: 250,
            isResizable: true,
            onRender: (item) => {
              const sharedInfo = buildSharedInfo(item);
              const hasDescription =
                item.subtitle || sharedInfo || item.sharedWith?.length;
              return (
                <CardHeader
                  image={
                    item.iconUrl ? (
                      <InlineSVG
                        src={item.iconUrl}
                        width={32}
                        height={32}
                        title={item.title}
                        className={styles.cardIcon}
                      />
                    ) : (
                      <ShareRegular
                        style={{ width: 32, height: 32 }}
                        className={styles.cardIcon}
                      />
                    )
                  }
                  header={
                    <TypographyControl
                      fontWeight="semibold"
                      fontSize="s"
                      className={styles.cardTitle}
                    >
                      {item.title}
                    </TypographyControl>
                  }
                  description={
                    hasDescription ? (
                      <Stack gap="4px">
                        {item.subtitle && (
                          <TypographyControl
                            fontSize="xs"
                            
                          >
                            {item.subtitle}
                          </TypographyControl>
                        )}
                        {sharedInfo && (
                          <TypographyControl
                            fontSize="xs"
                            
                          >
                            {sharedInfo}
                          </TypographyControl>
                        )}
                        {renderSharedWith(item)}
                      </Stack>
                    ) : undefined
                  }
                />
              );
            },
          },
        ],
        [
          localizationString.nameColumn,
          styles.cardIcon,
          styles.cardTitle,
        ],
      );

      const buildSharedInfo = useCallback(
        (item: IRecentlySharedItem): string | undefined => {
          const parts: string[] = [];
          if (item.lastSharedDateTime) {
            parts.push(`${localizationString.shared} ${formatDate(item.lastSharedDateTime, "P")}`);
          }
          if (item.sharedBy) {
            parts.push(`${localizationString.by} ${item.sharedBy}`);
          }
          return parts.length > 0 ? parts.join(" ") : undefined;
        },
        [formatDate, localizationString.by, localizationString.shared],
      );

      const renderSharedWith = useCallback(
        (item: IRecentlySharedItem): React.ReactNode => {
          const users = item.sharedWith;
          if (!users?.length) return null;

          // Consumer-supplied renderer: each call returns one avatar element
          if (renderAvatar) {
            return (
              <Stack
                direction="horizontal"
                alignItems="center"
                gap="xs"
                paddingTop="xs"
              >
                {users.map((user, idx) => (
                  <React.Fragment key={user.id ?? idx}>
                    {renderAvatar(user, idx)}
                  </React.Fragment>
                ))}
              </Stack>
            );
          }

          // Default: Fluent UI AvatarGroup with overflow popover
          const inlineUsers = users.slice(0, maxAvatars);
          const overflowUsers = users.slice(maxAvatars);
          return (
            <Stack direction="horizontal" alignItems="center" paddingTop="xs">
              <AvatarGroup layout="stack" size={24}>
                {inlineUsers.map((user, idx) => (
                  <Tooltip
                    key={user.id ?? idx}
                    content={user.displayName}
                    relationship="label"
                  >
                    <AvatarGroupItem
                      name={user.displayName}
                      image={user.imageUrl ? { src: user.imageUrl } : undefined}
                    />
                  </Tooltip>
                ))}
                {overflowUsers.length > 0 && (
                  <AvatarGroupPopover>
                    {overflowUsers.map((user, idx) => (
                      <AvatarGroupItem
                        key={user.id ?? maxAvatars + idx}
                        name={user.displayName}
                        image={
                          user.imageUrl ? { src: user.imageUrl } : undefined
                        }
                      />
                    ))}
                  </AvatarGroupPopover>
                )}
              </AvatarGroup>
            </Stack>
          );
        },
        [renderAvatar, maxAvatars],
      );

      // Loading state
      if (isLoading) {
        return (
          <Stack
            className={` ${className ? ` ${className}` : ""}`}
            style={style}
          >
            {title && (
              <Stack
                direction="horizontal"
                justifyContent="space-between"
                alignItems="center"
                paddingTop="m"
                paddingRight="m"
                paddingLeft="m"
              >
                <TypographyControl fontWeight="semibold" fontSize="m">
                  {title}
                </TypographyControl>
              </Stack>
            )}
            <div >
              <RecentlySharedInsightsSkeleton count={skeletonCount} />
            </div>
          </Stack>
        );
      }

      // Error state
      if (error) {
        return (
          <Stack
            className={` ${className ? ` ${className}` : ""}`}
            style={style}
            justifyContent="center"
            alignItems="center"
          >
            <div className={styles.errorContainer}>
              <ShowMessage message={error} messageType={EMessageType.ERROR} />
              {onRetry && (
                <Button
                  appearance="subtle"
                  icon={<ArrowCounterclockwiseRegular />}
                  onClick={onRetry}
                >
                  {localizationString.retry}
                </Button>
              )}
            </div>
          </Stack>
        );
      }

      return (
        <Stack
          className={` ${className ? ` ${className}` : ""}`}
          style={style}
        >
          {/* Header */}
          {title && (
            <Stack
              direction="horizontal"
              justifyContent="space-between"
              alignItems="center"
              paddingTop="m"
              paddingRight="m"
              paddingLeft="m"
            >
              {title && (
                <TypographyControl
                  fontWeight="semibold"
                  fontSize="m"
                  marginBottom="l"
                >
                  {title}
                </TypographyControl>
              )}
            </Stack>
          )}

          {/* List */}
          <div  >
            {items.length > 0 ? (
              <Stack gap="s">
                <DetailsList<IRecentlySharedItem>
                  items={items}
                  columns={columns}
                  getKey={(item, index) => item.id ?? index}
                  height={virtualizedHeight}
                  rowHeight={virtualizedItemSize}
                  selectionMode={SelectionMode.single}
                  checkboxVisibility={CheckboxVisibility.hidden}
                  selectedKeys={EMPTY_SELECTED_KEYS}
                  onSelectionChanged={({ selectedItems }) => {
                    const selectedItem = selectedItems[0];
                    if (selectedItem) {
                      handleItemClick(selectedItem);
                    }
                  }}
                  enableInfiniteScroll
                  onLoadMore={onLoadMore}
                  hasNextPage={hasNextPage}
                  isLoadingMore={isLoadingMore}
                />
              </Stack>
            ) : (
              <div className={styles.emptyState}>
                <ShareRegular className={styles.emptyStateIcon} />
                <TypographyControl
                  fontSize="s"
                  color={tokens.colorNeutralForeground3}
                >
                  {noItemsMessage ?? localizationString.noItems}
                </TypographyControl>
              </div>
            )}
          </div>
        </Stack>
      );
    },
  );

RecentlySharedInsights.displayName = "RecentlySharedInsights";
