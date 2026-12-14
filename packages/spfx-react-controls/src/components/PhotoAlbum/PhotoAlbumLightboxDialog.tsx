"use client";

import * as React from "react";
import {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  Image,
  mergeClasses,
  Toolbar,
  ToolbarButton,
  ToolbarDivider,
  Tooltip,
} from "@fluentui/react-components";
import {
  ArrowResetRegular,
  ChevronLeftRegular,
  ChevronRightRegular,
  DismissRegular,
  FullScreenMaximizeRegular,
  FullScreenMinimizeRegular,
  PauseRegular,
  PlayRegular,
  ZoomInRegular,
  ZoomOutRegular,
} from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { PhotoAlbumImage } from "./PhotoAlbumImage";
import { clampPhotoAlbumIndex } from "./photoAlbumUtils";
import { useCenteredPhotoAlbumThumbnails } from "./useCenteredPhotoAlbumThumbnails";
import { usePhotoAlbumStyles } from "./usePhotoAlbumStyles";
import { usePhotoAlbumStrings } from "../../hooks/useLocalizationStrings";
import type {
  PhotoAlbumLightboxDialogProps,
  PhotoAlbumPhoto,
  PhotoAlbumPhotoContext,
} from "./PhotoAlbum.types";

export function PhotoAlbumLightboxDialog<
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
>({
  photos,
  open,
  index,
  onOpenChange,
  onIndexChange,
  renderImage,
  className,
  ariaLabel,
  showThumbnails = true,
  showZoom = true,
  showSlideshow = true,
  showFullscreen = true,
  slideshowInterval = 3000,
  minZoom = 1,
  maxZoom = 4,
  zoomStep = 0.25,
}: PhotoAlbumLightboxDialogProps<TPhoto>): React.ReactElement {
  const styles = usePhotoAlbumStyles();
  const strings = usePhotoAlbumStrings();
  const resolvedAriaLabel = ariaLabel ?? strings.viewer;
  const surfaceRef = React.useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = React.useState(1);
  const [playing, setPlaying] = React.useState(false);
  const [fullscreen, setFullscreen] = React.useState(false);
  const normalizedIndex = clampPhotoAlbumIndex(index, photos.length);
  const photo = photos[normalizedIndex];
  const thumbnailsRef = useCenteredPhotoAlbumThumbnails({
    activeIndex: normalizedIndex,
    enabled: showThumbnails && photos.length > 1,
    open,
  });

  const move = React.useCallback(
    (increment: number): void => {
      onIndexChange(
        clampPhotoAlbumIndex(normalizedIndex + increment, photos.length),
      );
    },
    [normalizedIndex, onIndexChange, photos.length],
  );

  React.useEffect(() => {
    setZoom(1);
  }, [normalizedIndex]);

  React.useEffect(() => {
    if (!open || !playing || photos.length < 2) {
      return undefined;
    }
    const timer = window.setInterval(
      () => move(1),
      Math.max(500, slideshowInterval),
    );
    return () => window.clearInterval(timer);
  }, [move, open, photos.length, playing, slideshowInterval]);

  React.useEffect(() => {
    if (!open) {
      return undefined;
    }
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "ArrowLeft") {
        move(-1);
      } else if (event.key === "ArrowRight") {
        move(1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [move, open]);

  React.useEffect(() => {
    if (typeof document === "undefined") {
      return undefined;
    }
    const handleFullscreenChange = (): void =>
      setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const toggleFullscreen = React.useCallback(async (): Promise<void> => {
    if (typeof document === "undefined") {
      return;
    }
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await surfaceRef.current?.requestFullscreen?.();
    }
  }, []);

  const updateZoom = React.useCallback(
    (increment: number): void => {
      setZoom((current) =>
        Math.min(maxZoom, Math.max(minZoom, current + increment)),
      );
    },
    [maxZoom, minZoom],
  );

  const context: PhotoAlbumPhotoContext<TPhoto> | undefined = photo
    ? {
        photo,
        index: normalizedIndex,
        width: photo.width,
        height: photo.height,
      }
    : undefined;

  return (
    <Dialog
      open={open && Boolean(photo)}
      modalType="modal"
      onOpenChange={(_event, data) => onOpenChange(data.open)}
    >
      <DialogSurface
        ref={surfaceRef}
        className={mergeClasses(styles.lightboxSurface, className)}
        aria-label={resolvedAriaLabel}
      >
        <DialogBody className={styles.lightboxBody}>
          <DialogTitle
            action={{
              children: (
                <Tooltip content={strings.close} relationship="label">
                  <Button
                    appearance="subtle"
                    size="small"
                    icon={<DismissRegular />}
                    aria-label={strings.close}
                    onClick={() => onOpenChange(false)}
                  />
                </Tooltip>
              ),
            }}
          >
            <TypographyControl fontWeight="semibold">
              {photo?.title ??
                photo?.alt ??
                strings.photo.replace("{0}", String(normalizedIndex + 1))}
            </TypographyControl>
          </DialogTitle>
          <DialogContent className={styles.lightboxContent}>
            <Stack direction="vertical" gap="s" height="100%">
              <Toolbar
                size="small"
                aria-label={strings.controls}
                className={styles.lightboxToolbar}
              >
                <Tooltip content={strings.previous} relationship="label">
                  <ToolbarButton
                    icon={<ChevronLeftRegular />}
                    aria-label={strings.previous}
                    disabled={photos.length < 2}
                    onClick={() => move(-1)}
                  />
                </Tooltip>
                <TypographyControl className={styles.lightboxCounter}>
                  {normalizedIndex + 1} of {photos.length}
                </TypographyControl>
                <Tooltip content={strings.next} relationship="label">
                  <ToolbarButton
                    icon={<ChevronRightRegular />}
                    aria-label={strings.next}
                    disabled={photos.length < 2}
                    onClick={() => move(1)}
                  />
                </Tooltip>
                {showZoom ? (
                  <>
                    <ToolbarDivider />
                    <Tooltip content={strings.zoomOut} relationship="label">
                      <ToolbarButton
                        icon={<ZoomOutRegular />}
                        aria-label={strings.zoomOut}
                        disabled={zoom <= minZoom}
                        onClick={() => updateZoom(-zoomStep)}
                      />
                    </Tooltip>
                    <Tooltip content={strings.resetZoom} relationship="label">
                      <ToolbarButton
                        icon={<ArrowResetRegular />}
                        aria-label={strings.resetZoom}
                        onClick={() => setZoom(1)}
                      />
                    </Tooltip>
                    <Tooltip content={strings.zoomIn} relationship="label">
                      <ToolbarButton
                        icon={<ZoomInRegular />}
                        aria-label={strings.zoomIn}
                        disabled={zoom >= maxZoom}
                        onClick={() => updateZoom(zoomStep)}
                      />
                    </Tooltip>
                  </>
                ) : null}
                {showSlideshow ? (
                  <Tooltip
                    content={
                      playing ? strings.stopSlideshow : strings.startSlideshow
                    }
                    relationship="label"
                  >
                    <ToolbarButton
                      icon={playing ? <PauseRegular /> : <PlayRegular />}
                      aria-label={
                        playing ? strings.stopSlideshow : strings.startSlideshow
                      }
                      disabled={photos.length < 2}
                      onClick={() => setPlaying((current) => !current)}
                    />
                  </Tooltip>
                ) : null}
                {showFullscreen ? (
                  <Tooltip
                    content={
                      fullscreen ? strings.exitFullscreen : strings.fullscreen
                    }
                    relationship="label"
                  >
                    <ToolbarButton
                      icon={
                        fullscreen ? (
                          <FullScreenMinimizeRegular />
                        ) : (
                          <FullScreenMaximizeRegular />
                        )
                      }
                      aria-label={
                        fullscreen ? strings.exitFullscreen : strings.fullscreen
                      }
                      onClick={() => void toggleFullscreen()}
                    />
                  </Tooltip>
                ) : null}
              </Toolbar>

              <Stack
                direction="horizontal"
                alignItems="center"
                justifyContent="center"
                className={styles.lightboxStage}
                onWheel={(event) => {
                  if (showZoom) {
                    event.preventDefault();
                    updateZoom(event.deltaY < 0 ? zoomStep : -zoomStep);
                  }
                }}
              >
                {context ? (
                  <PhotoAlbumImage
                    context={context}
                    imageProps={{
                      src: context.photo.src,
                      alt: context.photo.alt ?? "",
                      title: context.photo.title,
                      srcSet: context.photo.srcSet
                        ?.map((source) => `${source.src} ${source.width}w`)
                        .join(", "),
                      className: styles.lightboxImage,
                      style: { transform: `scale(${zoom})` },
                    }}
                    renderImage={renderImage}
                  />
                ) : null}
              </Stack>

              {showThumbnails && photos.length > 1 ? (
                <Stack
                  ref={thumbnailsRef}
                  direction="horizontal"
                  gap="xs"
                  alignItems="center"
                  className={styles.lightboxThumbnails}
                  role="list"
                  aria-label={strings.thumbnails}
                >
                  {photos.map((thumbnail, thumbnailIndex) => (
                    <Button
                      key={
                        thumbnail.key ?? `${thumbnail.src}-${thumbnailIndex}`
                      }
                      appearance="transparent"
                      className={mergeClasses(
                        styles.lightboxThumbnail,
                        thumbnailIndex === normalizedIndex &&
                          styles.lightboxThumbnailActive,
                      )}
                      aria-label={strings.viewPhoto.replace(
                        "{0}",
                        String(thumbnailIndex + 1),
                      )}
                      aria-current={
                        thumbnailIndex === normalizedIndex ? "true" : undefined
                      }
                      data-photo-album-thumbnail-index={thumbnailIndex}
                      role="listitem"
                      onClick={() => onIndexChange(thumbnailIndex)}
                    >
                      <Image src={thumbnail.src} alt="" />
                    </Button>
                  ))}
                </Stack>
              ) : null}
            </Stack>
          </DialogContent>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
}
