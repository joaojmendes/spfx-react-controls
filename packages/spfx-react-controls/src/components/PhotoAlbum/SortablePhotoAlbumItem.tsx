"use client";

import * as React from "react";
import { mergeClasses } from "@fluentui/react-components";
import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";
import { Stack } from "../Stack";
import { mergePhotoAlbumStyles } from "./photoAlbumUtils";
import { usePhotoAlbumStyles } from "./usePhotoAlbumStyles";
import type {
  PhotoAlbumPhoto,
  PhotoAlbumPhotoContext,
  PhotoAlbumRenderers,
} from "./PhotoAlbum.types";

export interface SortablePhotoAlbumItemProps<
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
> {
  id: string;
  context: PhotoAlbumPhotoContext<TPhoto>;
  wrapperProps: React.HTMLAttributes<HTMLDivElement>;
  renderWrapper?: PhotoAlbumRenderers<TPhoto>["wrapper"];
  disabled?: boolean;
  label: string;
}

export function SortablePhotoAlbumItem<TPhoto extends PhotoAlbumPhoto>({
  id,
  context,
  wrapperProps,
  renderWrapper,
  disabled,
  label,
}: SortablePhotoAlbumItemProps<TPhoto>): React.ReactElement {
  const styles = usePhotoAlbumStyles();
  const sortable = useSortable({ id, disabled });
  const enhancedProps: React.HTMLAttributes<HTMLDivElement> & {
    ref?: React.Ref<HTMLDivElement>;
    "data-sortable-photo-id"?: string;
  } = {
    ...sortable.attributes,
    ...sortable.listeners,
    ...wrapperProps,
    ref: sortable.setNodeRef,
    role: sortable.attributes.role ?? "button",
    "aria-label":
      wrapperProps["aria-label"] ??
      `${label}: ${context.photo.alt ?? context.index + 1}`,
    "data-sortable-photo-id": id,
    className: mergeClasses(
      wrapperProps.className,
      styles.sortablePhoto,
      sortable.isDragging && styles.sortableDragging,
    ),
    style: mergePhotoAlbumStyles(wrapperProps.style, {
      transform: CSS.Transform.toString(sortable.transform),
      transition: sortable.transition,
    }),
  };

  return renderWrapper ? (
    <>{renderWrapper(enhancedProps, context)}</>
  ) : (
    <Stack {...enhancedProps} />
  );
}
