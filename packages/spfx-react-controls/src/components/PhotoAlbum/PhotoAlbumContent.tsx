import * as React from "react";
import { mergeClasses } from "@fluentui/react-components";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { PhotoAlbumTrack } from "./PhotoAlbumTrack";
import {
  mergePhotoAlbumStyles,
  resolvePhotoAlbumComponentProps,
  resolvePhotoAlbumRenderers,
} from "./photoAlbumUtils";
import { usePhotoAlbumStyles } from "./usePhotoAlbumStyles";
import { usePhotoAlbumStrings } from "../../hooks/useLocalizationStrings";
import type {
  PhotoAlbumPhoto,
  PhotoAlbumStaticContentProps,
} from "./PhotoAlbum.types";

export function PhotoAlbumContent<TPhoto extends PhotoAlbumPhoto>({
  model,
  containerWidth: measuredContainerWidth,
  sizes,
  onClick,
  render,
  componentsProps,
  skeleton,
  emptyContent,
  className,
  style,
  ariaLabel,
  id,
  containerRef,
}: PhotoAlbumStaticContentProps<TPhoto>): React.ReactElement {
  const styles = usePhotoAlbumStyles();
  const strings = usePhotoAlbumStrings();
  const resolvedAriaLabel = ariaLabel ?? strings.album;
  const containerWidth = model?.containerWidth ?? measuredContainerWidth;
  const resolvedRenderers = resolvePhotoAlbumRenderers(render, containerWidth);
  const resolvedComponentsProps = resolvePhotoAlbumComponentProps(
    componentsProps,
    containerWidth,
  );
  const configuredContainerProps = resolvedComponentsProps.container ?? {};
  const direction = model?.layout === "rows" ? "vertical" : "horizontal";

  let content: React.ReactNode = skeleton ?? null;
  if (model) {
    content = model.tracks.length
      ? model.tracks.map((track, trackIndex) => (
          <PhotoAlbumTrack
            key={trackIndex}
            track={track}
            trackIndex={trackIndex}
            model={model}
            sizes={sizes}
            renderers={resolvedRenderers}
            componentsProps={resolvedComponentsProps}
            onPhotoClick={
              onClick
                ? (event, index) => {
                    const photo = model.tracks
                      .flatMap((item) => item.photos)
                      .find((item) => item.index === index);
                    if (photo) {
                      onClick({ event, ...photo });
                    }
                  }
                : undefined
            }
          />
        ))
      : (emptyContent ?? (
          <Stack className={styles.state} role="status">
            <TypographyControl>{strings.empty}</TypographyControl>
          </Stack>
        ));
  }

  const containerProps: React.HTMLAttributes<HTMLDivElement> & {
    ref?: React.Ref<HTMLDivElement>;
    "data-photo-album-layout"?: string;
    "data-photo-album-width"?: number;
  } = {
    ...configuredContainerProps,
    ref: containerRef,
    id: id ?? configuredContainerProps.id,
    role: configuredContainerProps.role ?? "group",
    "aria-label": configuredContainerProps["aria-label"] ?? resolvedAriaLabel,
    className: mergeClasses(
      styles.root,
      configuredContainerProps.className,
      className,
    ),
    style: mergePhotoAlbumStyles(
      {
        gap: model?.spacing,
        flexDirection: direction === "vertical" ? "column" : "row",
        ...style,
      },
      configuredContainerProps.style,
    ),
    "data-photo-album-layout": model?.layout,
    "data-photo-album-width": model?.containerWidth,
    children: content,
  };

  return resolvedRenderers.container ? (
    <>{resolvedRenderers.container(containerProps)}</>
  ) : (
    <Stack {...containerProps} />
  );
}
