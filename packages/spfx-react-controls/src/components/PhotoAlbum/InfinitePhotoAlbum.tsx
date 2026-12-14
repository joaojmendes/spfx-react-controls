"use client";

import * as React from "react";
import {
  Button,
  MessageBar,
  MessageBarActions,
  MessageBarBody,
  Spinner,
} from "@fluentui/react-components";
import { ArrowClockwiseRegular } from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { PhotoAlbumBase } from "./PhotoAlbum";
import { SortablePhotoAlbum } from "./SortablePhotoAlbum";
import { useInfinitePhotoAlbumScroll } from "./useInfinitePhotoAlbumScroll";
import { useInfinitePhotoAlbumViewport } from "./useInfinitePhotoAlbumViewport";
import { usePhotoAlbumStyles } from "./usePhotoAlbumStyles";
import { usePhotoAlbumStrings } from "../../hooks/useLocalizationStrings";
import type {
  InfinitePhotoAlbumProps,
  PhotoAlbumPhoto,
} from "./PhotoAlbum.types";

export function InfinitePhotoAlbum<
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
>({
  photos,
  hasMore,
  loadMore,
  sortable = false,
  onPhotosChange,
  getPhotoId,
  disabled,
  dragHandleLabel,
  infiniteScrollMode = "container",
  scrollAreaHeight,
  scrollAreaAriaLabel,
  loading = false,
  error,
  loadingContent,
  errorContent,
  completeContent,
  retryLabel,
  ...photoAlbumProps
}: InfinitePhotoAlbumProps<TPhoto>): React.ReactElement {
  const styles = usePhotoAlbumStyles();
  const strings = usePhotoAlbumStrings();
  const resolvedScrollAreaAriaLabel =
    scrollAreaAriaLabel ?? strings.infiniteScrollArea;
  const resolvedRetryLabel = retryLabel ?? strings.retry;
  const usesViewport: boolean = infiniteScrollMode === "viewport";
  const sentinelRef = React.useRef<HTMLDivElement>(null);
  const handleScroll = useInfinitePhotoAlbumScroll({
    hasMore,
    loading,
    error,
    loadMore,
  });
  const viewportObserverUnavailable = useInfinitePhotoAlbumViewport({
    enabled: usesViewport,
    sentinelRef,
    hasMore,
    loading,
    error,
    loadMore,
  });

  const album =
    sortable && onPhotosChange ? (
      <SortablePhotoAlbum
        {...photoAlbumProps}
        photos={photos}
        onPhotosChange={onPhotosChange}
        getPhotoId={getPhotoId}
        disabled={disabled}
        dragHandleLabel={dragHandleLabel}
      />
    ) : (
      <PhotoAlbumBase {...photoAlbumProps} photos={photos} />
    );

  return (
    <Stack
      direction="vertical"
      width="100%"
      height={usesViewport ? undefined : scrollAreaHeight}
      // Keep consumer geometry on the wrapper introduced by infinite mode.
      style={photoAlbumProps.style}
      className={
        usesViewport ? styles.infiniteViewportArea : styles.infiniteScrollArea
      }
      role="region"
      aria-label={resolvedScrollAreaAriaLabel}
      tabIndex={usesViewport ? undefined : 0}
      onScroll={usesViewport ? undefined : handleScroll}
      data-photo-album-scroll-area={usesViewport ? undefined : "true"}
      data-photo-album-infinite-mode={infiniteScrollMode}
    >
      {album}
      {usesViewport && hasMore ? (
        <Stack
          ref={sentinelRef}
          className={styles.infiniteSentinel}
          aria-hidden="true"
          data-photo-album-sentinel="true"
        />
      ) : null}
      {loading
        ? (loadingContent ?? (
            <Stack className={styles.infiniteState} role="status">
              <Spinner label={strings.loading} />
            </Stack>
          ))
        : null}
      {error
        ? (errorContent ?? (
            <MessageBar intent="error" className={styles.infiniteState}>
              <MessageBarBody>{error.message}</MessageBarBody>
              <MessageBarActions
                containerAction={
                  <Button
                    appearance="transparent"
                    icon={<ArrowClockwiseRegular />}
                    onClick={() => void loadMore()}
                  >
                    {resolvedRetryLabel}
                  </Button>
                }
              />
            </MessageBar>
          ))
        : null}
      {!hasMore && !loading && !error
        ? (completeContent ?? (
            <Stack className={styles.infiniteState} role="status">
              <TypographyControl>{strings.complete}</TypographyControl>
            </Stack>
          ))
        : null}
      {usesViewport &&
      hasMore &&
      !loading &&
      !error &&
      viewportObserverUnavailable ? (
        <Button appearance="secondary" onClick={() => void loadMore()}>
          {strings.loadMore}
        </Button>
      ) : null}
    </Stack>
  );
}
