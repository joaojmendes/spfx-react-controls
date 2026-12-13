import * as React from "react";
import { Button, Link, mergeClasses } from "@fluentui/react-components";
import { Stack } from "../Stack";
import { PhotoAlbumImage } from "./PhotoAlbumImage";
import {
  buildPhotoAlbumImageAttributes,
  mergePhotoAlbumStyles,
  photoAlbumRound,
  resolvePhotoAlbumContextProps,
} from "./photoAlbumUtils";
import { usePhotoAlbumStyles } from "./usePhotoAlbumStyles";
import type {
  PhotoAlbumComponentProps,
  PhotoAlbumLayoutModel,
  PhotoAlbumPhoto,
  PhotoAlbumPhotoContext,
  PhotoAlbumRenderers,
  PhotoAlbumResponsiveSizes,
} from "./PhotoAlbum.types";

export interface PhotoAlbumPhotoItemProps<
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
> {
  context: PhotoAlbumPhotoContext<TPhoto>;
  model: PhotoAlbumLayoutModel<TPhoto>;
  photosCount: number;
  sizes?: PhotoAlbumResponsiveSizes;
  renderers?: PhotoAlbumRenderers<TPhoto>;
  componentsProps?: PhotoAlbumComponentProps<TPhoto>;
  onClick?: React.MouseEventHandler<HTMLElement>;
  wrapperStyle?: React.CSSProperties;
}

export function PhotoAlbumPhotoItem<TPhoto extends PhotoAlbumPhoto>({
  context: rawContext,
  model,
  photosCount,
  sizes,
  renderers = {},
  componentsProps = {},
  onClick,
  wrapperStyle,
}: PhotoAlbumPhotoItemProps<TPhoto>): React.ReactElement {
  const styles = usePhotoAlbumStyles();
  const context: PhotoAlbumPhotoContext<TPhoto> = {
    ...rawContext,
    width: photoAlbumRound(rawContext.width, 3),
    height: photoAlbumRound(rawContext.height, 3),
  };
  const { photo, index } = context;

  if (renderers.photo) {
    return <>{renderers.photo({ onClick }, context)}</>;
  }

  const configuredImageProps = resolvePhotoAlbumContextProps(
    componentsProps.image,
    context,
  );
  const imageAttributes = buildPhotoAlbumImageAttributes(
    photo,
    sizes,
    context,
    model.containerWidth,
    photosCount,
    model.spacing,
    model.padding,
  );
  const imageProps: React.ImgHTMLAttributes<HTMLImageElement> & {
    src: string;
  } = {
    loading: "lazy",
    decoding: "async",
    src: photo.src,
    alt: photo.alt ?? "",
    title: photo.title,
    ...imageAttributes,
    ...configuredImageProps,
    style: mergePhotoAlbumStyles(
      {
        aspectRatio: `${Math.max(context.width, 1)} / ${Math.max(context.height, 1)}`,
      },
      configuredImageProps?.style,
    ),
  };
  const image = (
    <PhotoAlbumImage
      context={context}
      imageProps={imageProps}
      renderImage={renderers.image}
      className={styles.image}
    />
  );
  const extras = renderers.extras?.({}, context);
  const ariaLabel = photo.label ?? photo.alt ?? photo.title;

  let photoContent: React.ReactNode;
  if (photo.href) {
    const configuredLinkProps = resolvePhotoAlbumContextProps(
      componentsProps.link,
      context,
    );
    const linkProps: React.AnchorHTMLAttributes<HTMLAnchorElement> = {
      href: photo.href,
      "aria-label": ariaLabel,
      ...configuredLinkProps,
      className: mergeClasses(
        styles.interactive,
        configuredLinkProps?.className,
      ),
      onClick: onClick as
        | React.MouseEventHandler<HTMLAnchorElement>
        | undefined,
      children: image,
    };
    photoContent = renderers.link ? (
      renderers.link(linkProps, context)
    ) : (
      <Link {...linkProps} />
    );
  } else if (onClick) {
    const configuredButtonProps = resolvePhotoAlbumContextProps(
      componentsProps.button,
      context,
    );
    const buttonProps: React.ButtonHTMLAttributes<HTMLButtonElement> = {
      type: "button",
      "aria-label": ariaLabel,
      ...configuredButtonProps,
      className: mergeClasses(
        styles.interactive,
        configuredButtonProps?.className,
      ),
      onClick: onClick as React.MouseEventHandler<HTMLButtonElement>,
      children: image,
    };
    photoContent = renderers.button ? (
      renderers.button(buttonProps, context)
    ) : (
      <Button {...buttonProps} appearance="transparent" />
    );
  } else {
    photoContent = image;
  }

  const configuredWrapperProps = resolvePhotoAlbumContextProps(
    componentsProps.wrapper,
    context,
  );
  const wrapperProps: React.HTMLAttributes<HTMLDivElement> & {
    "data-photo-index"?: number;
    "data-photo-key"?: string;
  } = {
    ...configuredWrapperProps,
    className: mergeClasses(styles.photo, configuredWrapperProps?.className),
    style: mergePhotoAlbumStyles(
      { padding: model.padding, ...wrapperStyle },
      configuredWrapperProps?.style,
    ),
    "data-photo-index": index,
    "data-photo-key": photo.key,
    children: (
      <>
        {photoContent}
        {extras ? <Stack className={styles.overlay}>{extras}</Stack> : null}
      </>
    ),
  };

  return renderers.wrapper ? (
    <>{renderers.wrapper(wrapperProps, context)}</>
  ) : (
    <Stack {...wrapperProps} />
  );
}
