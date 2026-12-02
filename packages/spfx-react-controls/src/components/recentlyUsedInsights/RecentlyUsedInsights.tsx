import React, { useCallback, useMemo } from "react";
import {
 
  CardHeader,
  Button,
  tokens,
  Tooltip,
   
 
 
} from "@fluentui/react-components";
import {
  DocumentRegular,
  ArrowCounterclockwiseRegular,
} from "@fluentui/react-icons";
import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl";
import { InlineSVG } from "../InlineSVG";
import { ShowMessage } from "../showMessage";
import { EMessageType } from "../../constants/EMessageTypes";
import type { IRecentlyUsedInsightsProps } from "./IRecentlyUsedInsightsProps";
import type { IRecentlyUsedItem } from "./IRecentlyUsedItem";
import { RecentlyUsedInsightsSkeleton } from "./RecentlyUsedInsightsSkeleton";
import { useRecentlyUsedInsightsStyles } from "./useRecentlyUsedInsightsStyles";
import { useRecentlyUsedInsightsStrings } from "../../hooks/useLocalizationStrings";
import { useFileTypeIcons } from "../../hooks/useFileTypeIcons";
import { useTimeZoneHelper } from "../../hooks/useTimeZoneHelper";
import { CheckboxVisibility, DetailsList, SelectionMode } from "../DetailsList";
import type { IColumn } from "../DetailsList";

const EMPTY_SELECTED_KEYS: readonly React.Key[] = [];

export const RecentlyUsedInsights: React.FC<IRecentlyUsedInsightsProps> =
  React.memo(
    ({
      items = [],
      error,
      onRetry,
      hasNextPage,
      isLoading = false,
      isLoadingMore = false,
      onLoadMore,
      onItemClick,
      title,
      noItemsMessage,
      skeletonCount = 6,
      className,
      style,
      locale = navigator.language,
      timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone,
      virtualizedHeight = 600,
      virtualizedItemSize = 75,
    }) => {
      const localizationString = useRecentlyUsedInsightsStrings();
      const styles = useRecentlyUsedInsightsStyles();
      const { getInsightIcon } = useFileTypeIcons();
      const { formatDate } = useTimeZoneHelper(timeZone, locale);
      const handleItemClick = useCallback(
        (item: IRecentlyUsedItem) => {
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

      const columns: IColumn<IRecentlyUsedItem>[] = useMemo(
        () => [
          {
            key: "title",
            name: localizationString.nameColumn,
            minWidth: 200,
            currentWidth: 250,
            isResizable: true,
            onRender: (item) => {
              const iconSrc = getInsightIcon(item);
              const isSvgIcon = iconSrc?.endsWith(".svg");
              const insight = item;
              return (
                <CardHeader
                  image={
                    iconSrc ? (
                      isSvgIcon ? (
                        <InlineSVG
                          src={iconSrc}
                          width={32}
                          height={32}
                          title={insight.title}
                          className={styles.cardIcon}
                        />
                      ) : (
                        <img
                          src={iconSrc}
                          width={32}
                          height={32}
                          alt=""
                          aria-hidden="true"
                          className={styles.cardIcon}
                        />
                      )
                    ) : (
                      <DocumentRegular
                        style={{ width: 32, height: 32 }}
                        className={styles.cardIcon}
                      />
                    )
                  }
                  header={
                    <Tooltip content={insight.title} relationship="label">
                      <div>
                        <TypographyControl
                          fontWeight="semibold"
                          fontSize="s"
                          numberOfLines={1}
                          block
                          truncate
                        >
                          {insight.title}
                        </TypographyControl>
                      </div>
                    </Tooltip>
                  }
                  description={
                    insight.subtitle || insight.lastAccessedDateTime ? (
                      <Stack gap="4px">
                        {insight.subtitle && (
                          <TypographyControl
                            fontSize="xs"
                            
                          >
                            {insight.subtitle}
                          </TypographyControl>
                        )}
                        {insight.lastAccessedDateTime && (
                          <TypographyControl
                            fontSize="xs"
                            
                          >
                            {localizationString.accessed}{" "}
                            {formatDate(insight.lastAccessedDateTime, "P")}
                          </TypographyControl>
                        )}
                      </Stack>
                    ) : undefined
                  }
                />
              );
            },
          },
        ],
        [
          formatDate,
          getInsightIcon,
          localizationString.accessed,
          localizationString.nameColumn,
          styles.cardIcon,
        ],
      );

      /*  const renderCard = useCallback(
        (insight: IRecentlyUsedItem, index: number) => {
          const iconSrc = getInsightIcon(insight);
          const isSvgIcon =
            iconSrc.startsWith("data:image/svg") ||
            iconSrc.includes("<svg") ||
            iconSrc.toLowerCase().endsWith(".svg");

          return (
            <Card
              key={insight.id ?? index}
              className={styles.card}
              onClick={() => handleItemClick(insight)}
            >
              <CardHeader
                image={
                  iconSrc ? (
                    isSvgIcon ? (
                      <InlineSVG
                        src={iconSrc}
                        width={32}
                        height={32}
                        title={insight.title}
                        className={styles.cardIcon}
                      />
                    ) : (
                      <img
                        src={iconSrc}
                        width={32}
                        height={32}
                        alt=""
                        aria-hidden="true"
                        className={styles.cardIcon}
                      />
                    )
                  ) : (
                    <DocumentRegular
                      style={{ width: 32, height: 32 }}
                      className={styles.cardIcon}
                    />
                  )
                }
                header={
                  <Tooltip content={insight.title} relationship="label">
                    <div>
                      <TypographyControl
                        fontWeight="semibold"
                        fontSize="s"
                        numberOfLines={1}
                        block
                        truncate
                      >
                        {insight.title}
                      </TypographyControl>
                    </div>
                  </Tooltip>
                }
                description={
                  insight.subtitle || insight.lastAccessedDateTime ? (
                    <Stack gap="4px">
                      {insight.subtitle && (
                        <TypographyControl
                          fontSize="xs"
                          color={tokens.colorNeutralForeground3}
                        >
                          {insight.subtitle}
                        </TypographyControl>
                      )}
                      {insight.lastAccessedDateTime && (
                        <TypographyControl
                          fontSize="xs"
                          color={tokens.colorNeutralForeground3}
                        >
                          {localizationString.accessed}{" "}
                          {formatDate(insight.lastAccessedDateTime, "P")}
                        </TypographyControl>
                      )}
                    </Stack>
                  ) : undefined
                }
              />
            </Card>
          );
        },
        [
          styles,
          getInsightIcon,
          handleItemClick,
          localizationString.accessed,
          formatDate,
        ],
      ); */

      if (isLoading && items.length === 0) {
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
                <TypographyControl
                  fontWeight="semibold"
                  fontSize="m"
                  marginBottom="l"
                >
                  {title}
                </TypographyControl>
              </Stack>
            )}
            <div>
              <RecentlyUsedInsightsSkeleton count={skeletonCount} />
            </div>
          </Stack>
        );
      }

      // Error state
      if (error) {
        return (
          <Stack
            className={`${styles.container}${className ? ` ${className}` : ""}`}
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
                <DetailsList<IRecentlyUsedItem>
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
                <DocumentRegular className={styles.emptyStateIcon} />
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

RecentlyUsedInsights.displayName = "RecentlyUsedInsights";
