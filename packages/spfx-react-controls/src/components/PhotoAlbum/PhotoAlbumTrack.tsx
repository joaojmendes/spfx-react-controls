import * as React from "react";
import { mergeClasses } from "@fluentui/react-components";
import { Stack } from "../Stack";
import { PhotoAlbumPhotoItem } from "./PhotoAlbumPhotoItem";
import {
  mergePhotoAlbumStyles,
  resolvePhotoAlbumContextProps,
} from "./photoAlbumUtils";
import { usePhotoAlbumStyles } from "./usePhotoAlbumStyles";
import type {
  PhotoAlbumComponentProps,
  PhotoAlbumLayoutModel,
  PhotoAlbumLayoutTrack,
  PhotoAlbumPhoto,
  PhotoAlbumRenderers,
  PhotoAlbumResponsiveSizes,
  PhotoAlbumTrackContext,
} from "./PhotoAlbum.types";

export interface PhotoAlbumTrackProps<
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
> {
  track: PhotoAlbumLayoutTrack<TPhoto>;
  trackIndex: number;
  model: PhotoAlbumLayoutModel<TPhoto>;
  sizes?: PhotoAlbumResponsiveSizes;
  renderers?: PhotoAlbumRenderers<TPhoto>;
  componentsProps?: PhotoAlbumComponentProps<TPhoto>;
  onPhotoClick?: (event: React.MouseEvent<HTMLElement>, index: number) => void;
}

export function PhotoAlbumTrack<TPhoto extends PhotoAlbumPhoto>({
  track,
  trackIndex,
  model,
  sizes,
  renderers = {},
  componentsProps = {},
  onPhotoClick,
}: PhotoAlbumTrackProps<TPhoto>): React.ReactElement {
  const styles = usePhotoAlbumStyles();
  const isRow = model.layout === "rows";
  const context: PhotoAlbumTrackContext<TPhoto> = {
    index: trackIndex,
    photos: track.photos,
    layout: model.layout,
  };
  const configuredTrackProps = resolvePhotoAlbumContextProps(
    componentsProps.track,
    context,
  );
  const trackStyle: React.CSSProperties = isRow
    ? { width: "100%", gap: model.spacing }
    : {
        flex: `${Math.max(track.width ?? 1, 1)} 1 0px`,
        width: 0,
        gap: model.spacing,
      };
  const trackProps: React.HTMLAttributes<HTMLDivElement> & {
    "data-photo-album-track"?: number;
  } = {
    ...configuredTrackProps,
    className: mergeClasses(styles.track, configuredTrackProps?.className),
    style: mergePhotoAlbumStyles(trackStyle, configuredTrackProps?.style),
    "data-photo-album-track": trackIndex,
    children: track.photos.map((photo) => (
      <PhotoAlbumPhotoItem
        key={photo.photo.key ?? `${photo.photo.src}-${photo.index}`}
        context={photo}
        model={model}
        photosCount={isRow ? track.photos.length : model.tracks.length}
        sizes={sizes}
        renderers={renderers}
        componentsProps={componentsProps}
        onClick={
          onPhotoClick ? (event) => onPhotoClick(event, photo.index) : undefined
        }
        wrapperStyle={
          isRow
            ? { flex: `${Math.max(photo.width, 1)} 1 0px` }
            : { width: "100%" }
        }
      />
    )),
  };

  return renderers.track ? (
    <>{renderers.track(trackProps, context)}</>
  ) : (
    <Stack direction={isRow ? "horizontal" : "vertical"} {...trackProps} />
  );
}
