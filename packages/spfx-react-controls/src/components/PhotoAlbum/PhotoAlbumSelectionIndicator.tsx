"use client";

import * as React from "react";
import { Checkbox, Radio } from "@fluentui/react-components";
import { Stack } from "../Stack";
import { usePhotoAlbumSelectionStyles } from "./usePhotoAlbumSelectionStyles";
import type { PhotoAlbumPhoto } from "./PhotoAlbum.types";
import type { PhotoAlbumSelectionIndicatorProps } from "./PhotoAlbumSelection.types";

function getDefaultSelectionLabel<TPhoto extends PhotoAlbumPhoto>({
  mode,
  photo,
  selected,
}: Pick<
  PhotoAlbumSelectionIndicatorProps<TPhoto>,
  "mode" | "photo" | "selected"
>): string {
  const photoLabel = photo.alt ?? photo.title ?? "photo";
  if (mode === "single" && selected) {
    return `${photoLabel} selected`;
  }
  return `${selected ? "Deselect" : "Select"} ${photoLabel}`;
}

export function PhotoAlbumSelectionIndicator<
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
>({
  mode,
  photo,
  photoId,
  index,
  selected,
  disabled = false,
  radioGroupName,
  getAriaLabel,
  onSelect,
  onToggle,
}: PhotoAlbumSelectionIndicatorProps<TPhoto>): React.ReactElement {
  const styles = usePhotoAlbumSelectionStyles();
  const ariaLabel =
    getAriaLabel?.({
      mode,
      photo,
      photoId,
      index,
      selected,
    }) ?? getDefaultSelectionLabel({ mode, photo, selected });
  const stopPropagation = (event: React.SyntheticEvent): void => {
    event.stopPropagation();
  };

  return (
    <Stack
      className={styles.indicator}
      onClick={stopPropagation}
      onPointerDown={stopPropagation}
    >
      {mode === "single" ? (
        <Radio
          className={styles.control}
          name={radioGroupName}
          value={photoId}
          checked={selected}
          disabled={disabled}
          aria-label={ariaLabel}
          data-photo-album-selector="single"
          data-photo-id={photoId}
          onChange={(event) => {
            event.stopPropagation();
            onSelect();
          }}
        />
      ) : (
        <Checkbox
          className={styles.control}
          shape="circular"
          checked={selected}
          disabled={disabled}
          aria-label={ariaLabel}
          data-photo-album-selector="multiple"
          data-photo-id={photoId}
          onChange={(event) => {
            event.stopPropagation();
            onToggle();
          }}
        />
      )}
    </Stack>
  );
}
