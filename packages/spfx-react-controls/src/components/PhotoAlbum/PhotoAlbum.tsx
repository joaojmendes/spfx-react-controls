'use client';

import * as React from 'react';
import { PhotoAlbumContent } from './PhotoAlbumContent';
import { PhotoAlbumLightboxDialog } from './PhotoAlbumLightboxDialog';
import { PhotoAlbumSSR } from './PhotoAlbumSSR';
import { SelectablePhotoAlbum } from './SelectablePhotoAlbum';
import { SortablePhotoAlbum } from './SortablePhotoAlbum';
import { InfinitePhotoAlbum } from './InfinitePhotoAlbum';
import { usePhotoAlbumLayout } from './usePhotoAlbumLayout';
import { usePhotoAlbumLightbox } from './usePhotoAlbumLightbox';
import { unwrapPhotoAlbumResponsive } from './photoAlbumUtils';
import type {
  PhotoAlbumPhoto,
  PhotoAlbumProps,
} from './PhotoAlbum.types';

type PhotoAlbumBaseProps<TPhoto extends PhotoAlbumPhoto> = Omit<
  PhotoAlbumProps<TPhoto>,
  | 'ssr'
  | 'ssrBreakpoints'
  | 'infinite'
  | 'hasMore'
  | 'loadMore'
  | 'infiniteScrollMode'
  | 'scrollAreaHeight'
  | 'scrollAreaAriaLabel'
  | 'loading'
  | 'error'
  | 'loadingContent'
  | 'errorContent'
  | 'completeContent'
  | 'retryLabel'
  | 'sortable'
  | 'onPhotosChange'
  | 'getPhotoId'
  | 'disabled'
  | 'dragHandleLabel'
  | 'selectionMode'
  | 'selectedPhotoIds'
  | 'defaultSelectedPhotoIds'
  | 'onSelectionChange'
  | 'selectionDisabled'
  | 'selectionGroupName'
  | 'getSelectionAriaLabel'
>;

function PhotoAlbumBaseInner<TPhoto extends PhotoAlbumPhoto>(
  props: PhotoAlbumBaseProps<TPhoto>,
  ref: React.ForwardedRef<HTMLDivElement>,
): React.ReactElement {
  const {
    lightbox = false,
    open,
    index,
    defaultIndex,
    onOpenChange,
    onIndexChange,
    showThumbnails,
    showZoom,
    showSlideshow,
    showFullscreen,
    slideshowInterval,
    minZoom,
    maxZoom,
    zoomStep,
    lightboxClassName,
    render,
    onClick,
    ...photoAlbumProps
  } = props;
  const { model, maxWidth, containerRef, containerWidth } = usePhotoAlbumLayout(
    { ...photoAlbumProps, render },
    ref,
  );
  const lightboxState = usePhotoAlbumLightbox({
    photoCount: props.photos.length,
    open,
    index,
    defaultIndex,
    onOpenChange,
    onIndexChange,
  });
  const resolvedRender = unwrapPhotoAlbumResponsive(
    render,
    containerWidth ?? props.defaultContainerWidth ?? 1200,
  );
  const handleClick: PhotoAlbumProps<TPhoto>['onClick'] = lightbox
    ? (context) => {
        context.event.preventDefault();
        lightboxState.openAt(context.index);
        onClick?.(context);
      }
    : onClick;

  return (
    <>
      <PhotoAlbumContent
        {...photoAlbumProps}
        render={render}
        onClick={handleClick}
        model={model}
        containerWidth={containerWidth}
        containerRef={containerRef}
        style={{ maxWidth, ...props.style }}
      />
      {lightbox ? (
        <PhotoAlbumLightboxDialog
          photos={props.photos}
          open={lightboxState.open}
          index={lightboxState.index}
          onOpenChange={lightboxState.setOpen}
          onIndexChange={lightboxState.setIndex}
          renderImage={resolvedRender?.image}
          className={lightboxClassName}
          showThumbnails={showThumbnails}
          showZoom={showZoom}
          showSlideshow={showSlideshow}
          showFullscreen={showFullscreen}
          slideshowInterval={slideshowInterval}
          minZoom={minZoom}
          maxZoom={maxZoom}
          zoomStep={zoomStep}
        />
      ) : null}
    </>
  );
}

export const PhotoAlbumBase = React.forwardRef(PhotoAlbumBaseInner) as <
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
>(
  props: PhotoAlbumBaseProps<TPhoto> & { ref?: React.Ref<HTMLDivElement> },
) => React.ReactElement;

function PhotoAlbumInner<TPhoto extends PhotoAlbumPhoto>(
  props: PhotoAlbumProps<TPhoto>,
  ref: React.ForwardedRef<HTMLDivElement>,
): React.ReactElement {
  const {
    ssr = false,
    ssrBreakpoints,
    infinite = false,
    hasMore,
    loadMore,
    infiniteScrollMode,
    scrollAreaHeight,
    scrollAreaAriaLabel,
    loading,
    error,
    loadingContent,
    errorContent,
    completeContent,
    retryLabel,
    sortable = false,
    onPhotosChange,
    getPhotoId,
    disabled,
    dragHandleLabel,
    selectionMode,
    selectedPhotoIds,
    defaultSelectedPhotoIds,
    onSelectionChange,
    selectionDisabled,
    selectionGroupName,
    getSelectionAriaLabel,
    ...baseProps
  } = props;

  if (ssr) {
    return (
      <PhotoAlbumSSR
        {...baseProps}
        breakpoints={ssrBreakpoints ?? baseProps.breakpoints}
      />
    );
  }

  if (infinite && hasMore !== undefined && loadMore) {
    return (
      <InfinitePhotoAlbum
        {...baseProps}
        hasMore={hasMore}
        loadMore={loadMore}
        infiniteScrollMode={infiniteScrollMode}
        sortable={sortable}
        onPhotosChange={onPhotosChange}
        getPhotoId={getPhotoId}
        disabled={disabled}
        dragHandleLabel={dragHandleLabel}
        scrollAreaHeight={scrollAreaHeight}
        scrollAreaAriaLabel={scrollAreaAriaLabel}
        loading={loading}
        error={error}
        loadingContent={loadingContent}
        errorContent={errorContent}
        completeContent={completeContent}
        retryLabel={retryLabel}
      />
    );
  }

  if (sortable && onPhotosChange) {
    return (
      <SortablePhotoAlbum
        {...baseProps}
        onPhotosChange={onPhotosChange}
        getPhotoId={getPhotoId}
        disabled={disabled}
        dragHandleLabel={dragHandleLabel}
      />
    );
  }

  if (
    selectionMode !== undefined
    || selectedPhotoIds !== undefined
    || defaultSelectedPhotoIds !== undefined
    || onSelectionChange !== undefined
  ) {
    return (
      <SelectablePhotoAlbum
        {...baseProps}
        selectionMode={selectionMode}
        selectedPhotoIds={selectedPhotoIds}
        defaultSelectedPhotoIds={defaultSelectedPhotoIds}
        getPhotoId={getPhotoId}
        onSelectionChange={onSelectionChange}
        selectionDisabled={selectionDisabled}
        selectionGroupName={selectionGroupName}
        getSelectionAriaLabel={getSelectionAriaLabel}
        ref={ref}
      />
    );
  }

  return <PhotoAlbumBase {...baseProps} ref={ref} />;
}

export const PhotoAlbum = React.forwardRef(PhotoAlbumInner) as <
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
>(
  props: PhotoAlbumProps<TPhoto> & { ref?: React.Ref<HTMLDivElement> },
) => React.ReactElement;

export const PhotoAlgum = PhotoAlbum;
