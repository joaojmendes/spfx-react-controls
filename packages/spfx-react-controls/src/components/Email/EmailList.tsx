import React, { useCallback, useEffect, useRef } from "react";
import {
  Divider,
  mergeClasses,
  Spinner,
  tokens,
} from "@fluentui/react-components";
import { MailRegular } from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { EmailCard } from "./EmailCard";
import { EmailCardSkeleton } from "./EmailCardSkeleton";
import type { IEmailItem } from "./IEmailItem";
import type { IEmailListProps } from "./IEmailListProps";
import { useEmailListStyles } from "./useEmailListStyles";
import { useEmailStrings } from "../../hooks/useLocalizationStrings";

const INFINITE_SCROLL_THRESHOLD_RATIO = 0.8;

/**
 * EmailList renders a scrollable, optionally infinite-scroll list of
 * `EmailCard` components. Prop naming mirrors `ListView` so both components
 * can be driven by the same data-loading patterns.
 */
export const EmailList: React.FC<IEmailListProps> = React.memo(
  ({
    items,
    selectedId,
    onClick,
    onFlagToggle,
    isLoadingData = false,
    isLoadingDataMessage,
    loadingSkeleton,
    enableInfiniteScroll = false,
    onLoadMore,
    hasNextPage = false,
    isLoadingMore = false,
    skeletonCount = 3,
    noItemsMessage,
    onRenderAvatar,
    showPreview = true,
    showCategories = true,
    locale,
    timeZone,
    dateFormatter,
    virtualizedHeight,
    className,
    style,
    onOpen,
  }) => {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const loadingRef = useRef(false);
    const styles = useEmailListStyles();
    const strings = useEmailStrings();
    const resolvedLoadingMessage = isLoadingDataMessage ?? strings.loading;
    const resolvedNoItemsMessage = noItemsMessage ?? strings.noEmails;
    const onLoadMoreRef = useRef(onLoadMore);
    onLoadMoreRef.current = onLoadMore;

    const tryLoadMore = useCallback(
      (onlyWhenContentDoesNotOverflow = false): void => {
        const loadMore = onLoadMoreRef.current;
        if (
          !enableInfiniteScroll ||
          !loadMore ||
          !hasNextPage ||
          isLoadingMore ||
          loadingRef.current
        )
          return;

        const container = scrollContainerRef.current;
        if (!container) return;

        const hasScrollableOverflow =
          container.scrollHeight > container.clientHeight + 1;
        if (onlyWhenContentDoesNotOverflow && hasScrollableOverflow) return;

        if (
          container.scrollTop + container.clientHeight >=
          container.scrollHeight * INFINITE_SCROLL_THRESHOLD_RATIO
        ) {
          loadingRef.current = true;
          loadMore();
        }
      },
      [enableInfiniteScroll, hasNextPage, isLoadingMore],
    );

    const handleScroll = useCallback((): void => {
      tryLoadMore();
    }, [tryLoadMore]);

    useEffect(() => {
      if (!isLoadingMore || !hasNextPage) loadingRef.current = false;
    }, [hasNextPage, isLoadingMore, items.length]);

    useEffect(() => {
      if (!enableInfiniteScroll || virtualizedHeight === undefined) return;
      const frameId = window.requestAnimationFrame(() => tryLoadMore(true));
      return () => window.cancelAnimationFrame(frameId);
    }, [enableInfiniteScroll, items.length, tryLoadMore, virtualizedHeight]);

    const handleClick = useCallback(
      (item: IEmailItem) => {
        const value = onClick?.(item);

        return value ?? false;
      },
      [onClick],
    );

    const handleFlagToggle = useCallback(
      (item: IEmailItem) => onFlagToggle?.(item),
      [onFlagToggle],
    );

    if (isLoadingData && items.length === 0) {
      if (loadingSkeleton) return <>{loadingSkeleton}</>;
      return (
        <Stack justifyContent="center" alignItems="center" gap="m">
          <Spinner size="medium" />
          <TypographyControl fontSize="m">
            {resolvedLoadingMessage}
          </TypographyControl>
        </Stack>
      );
    }

    if (!isLoadingData && items.length === 0) {
      return (
        <Stack
          direction="vertical"
          alignItems="center"
          justifyContent="center"
          gap="s"
          padding="xxl"
        >
          {typeof resolvedNoItemsMessage === "string" ? (
            <>
              <MailRegular
                style={{
                  width: 40,
                  height: 40,
                  color: tokens.colorNeutralForeground4,
                }}
              />
              <TypographyControl
                fontSize="m"
                color={tokens.colorNeutralForeground3}
              >
                {resolvedNoItemsMessage}
              </TypographyControl>
            </>
          ) : (
            resolvedNoItemsMessage
          )}
        </Stack>
      );
    }

    return (
      <div
        ref={scrollContainerRef}
        className={mergeClasses(styles.root, className)}
        onScroll={handleScroll}
        style={{
          ...(virtualizedHeight !== undefined
            ? { height: virtualizedHeight }
            : {}),
          ...style,
        }}
      >
        <Stack direction="vertical" gap="xs">
          {items.map((item) => (
            <React.Fragment
              key={item.id ?? `${item.subject}-${item.receivedDateTime}`}
            >
              <EmailCard
                item={item}
                isSelected={item.id !== undefined && item.id === selectedId}
                onClick={onClick ? handleClick : undefined}
                onFlagToggle={onFlagToggle ? handleFlagToggle : undefined}
                onRenderAvatar={onRenderAvatar}
                showPreview={showPreview}
                showCategories={showCategories}
                locale={locale}
                timeZone={timeZone}
                dateFormatter={dateFormatter}
                onOpen={onOpen ? (item) => onOpen(item) : undefined}
              />
              <Divider />
            </React.Fragment>
          ))}

          {/* Skeleton while loading next page */}
          {isLoadingMore && <EmailCardSkeleton count={skeletonCount} />}
        </Stack>
      </div>
    );
  },
);

EmailList.displayName = "EmailList";
