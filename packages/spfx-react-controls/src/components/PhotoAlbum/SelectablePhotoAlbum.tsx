'use client';

import * as React from 'react';
import { useId } from '@fluentui/react-components';
import { PhotoAlbumBase } from './PhotoAlbum';
import { PhotoAlbumSelectionIndicator } from './PhotoAlbumSelectionIndicator';
import { getPhotoAlbumSelectionId } from './photoAlbumSelectionUtils';
import { unwrapPhotoAlbumResponsive } from './photoAlbumUtils';
import { usePhotoAlbumSelection } from './usePhotoAlbumSelection';
import type { PhotoAlbumPhoto, PhotoAlbumRenderers } from './PhotoAlbum.types';
import type { SelectablePhotoAlbumProps } from './PhotoAlbumSelection.types';

function SelectablePhotoAlbumInner<TPhoto extends PhotoAlbumPhoto>(
  {
    photos,
    selectionMode = 'multiple',
    selectedPhotoIds,
    defaultSelectedPhotoIds,
    getPhotoId,
    onSelectionChange,
    selectionDisabled = false,
    selectionGroupName,
    getSelectionAriaLabel,
    render,
    ...photoAlbumProps
  }: SelectablePhotoAlbumProps<TPhoto>,
  ref: React.ForwardedRef<HTMLDivElement>,
): React.ReactElement {
  const radioGroupName = useId('photo-album-selection-', selectionGroupName);
  const selection = usePhotoAlbumSelection({
    photos,
    mode: selectionMode,
    selectedPhotoIds,
    defaultSelectedPhotoIds,
    getPhotoId,
    onSelectionChange,
  });
  const selectableRender = React.useCallback((
    containerWidth: number | undefined,
  ): PhotoAlbumRenderers<TPhoto> => {
    const resolvedRender = unwrapPhotoAlbumResponsive(render, containerWidth) ?? {};
    return {
      ...resolvedRender,
      extras: (extrasProps, context) => {
        const photoId = getPhotoAlbumSelectionId(context.photo, context.index, getPhotoId);
        const selected = selection.isSelected(context.photo, context.index);
        return (
          <>
            {resolvedRender.extras?.(extrasProps, context)}
            <PhotoAlbumSelectionIndicator
              mode={selectionMode}
              photo={context.photo}
              photoId={photoId}
              index={context.index}
              selected={selected}
              disabled={selectionDisabled}
              radioGroupName={radioGroupName}
              getAriaLabel={getSelectionAriaLabel}
              onSelect={() => selection.selectPhoto(context.photo, context.index)}
              onToggle={() => selection.togglePhoto(context.photo, context.index)}
            />
          </>
        );
      },
    };
  }, [
    getPhotoId,
    getSelectionAriaLabel,
    radioGroupName,
    render,
    selection,
    selectionDisabled,
    selectionMode,
  ]);

  return (
    <PhotoAlbumBase
      {...photoAlbumProps}
      ref={ref}
      photos={photos}
      render={selectableRender}
    />
  );
}

export const SelectablePhotoAlbum = React.forwardRef(SelectablePhotoAlbumInner) as <
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
>(
  props: SelectablePhotoAlbumProps<TPhoto> & { ref?: React.Ref<HTMLDivElement> },
) => React.ReactElement;
