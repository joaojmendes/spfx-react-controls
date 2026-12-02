import React, { useCallback, useMemo } from "react";
import {  CardHeader, Button, tokens } from "@fluentui/react-components";
import {
  DataTrendingRegular,
  ArrowCounterclockwiseRegular,
} from "@fluentui/react-icons";
import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl";
import { InlineSVG } from "../InlineSVG";
import { ShowMessage } from "../showMessage";
import { EMessageType } from "../../constants/EMessageTypes";
import type { ITrendingInsightsProps } from "./ITrendingInsightsProps";
import type { ITrendingItem } from "./ITrendingItem";
import { TrendingInsightsSkeleton } from "./TrendingInsightsSkeleton";
import { useTrendingInsightsStyles } from "./useTrendingInsightsStyles";
import { useTrendingInsightsStrings } from "../../hooks/useLocalizationStrings";
import { CheckboxVisibility, DetailsList, SelectionMode } from "../DetailsList";
import type { IColumn } from "../DetailsList";

const EMPTY_SELECTED_KEYS: readonly React.Key[] = [];

export const TrendingInsights: React.FC<ITrendingInsightsProps> = React.memo(
  ({
    items = [],
    isLoading = false,
    error,
    onRetry,
    isLoadingMore = false,
    onItemClick,
    title,
    noItemsMessage,
    skeletonCount = 6,
    showTrendingScore = false,
    className,
    style,
    virtualizedItemSize = 72,
    hasNextPage = false,
    onLoadMore,
    virtualizedHeight = 600,
  }) => {
    const loc = useTrendingInsightsStrings();
    const styles = useTrendingInsightsStyles();

    const handleItemClick = useCallback(
      (item: ITrendingItem) => {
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

    const columns: IColumn<ITrendingItem>[] = useMemo(
      () => [
        {
          key: "title",
          name: loc.nameColumn ?? loc.trendingScore,
          minWidth: 200,
          currentWidth: 250,
          isResizable: true,
          onRender: (item) => {
            const subtitle = [item.type, item.containerName]
              .filter(Boolean)
              .join(" • ");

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
                    <DataTrendingRegular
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
                  subtitle ||
                  (showTrendingScore && item.weight !== undefined) ? (
                    <Stack gap="4px">
                      {subtitle && (
                        <TypographyControl
                          fontSize="xs"
                          color={tokens.colorNeutralForeground3}
                        >
                          {subtitle}
                        </TypographyControl>
                      )}
                      {showTrendingScore && item.weight !== undefined && (
                        <TypographyControl
                          fontSize="xs"
                          color={tokens.colorNeutralForeground3}
                        >
                          {loc.trendingScore} {item.weight.toFixed(2)}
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
      [handleItemClick, loc.nameColumn, loc.trendingScore],
    );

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
            <ShowMessage message={error} messageType={EMessageType.INFO} />
            {onRetry && (
              <Button
                appearance="subtle"
                icon={<ArrowCounterclockwiseRegular />}
                onClick={onRetry}
              >
                {loc.retry}
              </Button>
            )}
          </div>
        </Stack>
      );
    }

    return (
      <Stack className={` ${className ? ` ${className}` : ""}`} style={style}>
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
              <TypographyControl fontWeight="semibold" fontSize="m">
                {title}
              </TypographyControl>
            )}
          </Stack>
        )}

        {/* List */}
        <div>
          <Stack gap="s">
            {isLoading && items.length === 0 ? (
              <TrendingInsightsSkeleton count={skeletonCount} />
            ) : (
              <DetailsList<ITrendingItem>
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
                emptyState={
                  <ShowMessage
                    message={noItemsMessage ?? loc.noItems}
                    messageType={EMessageType.INFO}
                  />
                }
                enableInfiniteScroll
                onLoadMore={onLoadMore}
                hasNextPage={hasNextPage}
                isLoadingMore={isLoadingMore}
              />
            )}
          </Stack>
        </div>
      </Stack>
    );
  },
);

TrendingInsights.displayName = "TrendingInsights";
