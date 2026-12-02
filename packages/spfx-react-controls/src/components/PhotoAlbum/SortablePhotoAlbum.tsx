'use client';

import * as React from 'react';
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  SortableContext,
} from '@dnd-kit/sortable';
import { PhotoAlbumBase } from './PhotoAlbum';
import { getPhotoAlbumPhotoId, unwrapPhotoAlbumResponsive } from './photoAlbumUtils';
import { SortablePhotoAlbumItem } from './SortablePhotoAlbumItem';
import { usePhotoAlbumStrings } from '../../hooks/useLocalizationStrings';
import type {
  PhotoAlbumPhoto,
  PhotoAlbumRenderers,
  SortablePhotoAlbumProps,
} from './PhotoAlbum.types';

export function SortablePhotoAlbum<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto>({
  photos,
  onPhotosChange,
  getPhotoId = getPhotoAlbumPhotoId,
  disabled = false,
  dragHandleLabel,
  render,
  ...photoAlbumProps
}: SortablePhotoAlbumProps<TPhoto>): React.ReactElement {
  const ids = React.useMemo(
    () => photos.map((photo, index) => getPhotoId(photo, index)),
    [getPhotoId, photos],
  );
  const strings = usePhotoAlbumStrings();
  const resolvedDragHandleLabel = dragHandleLabel ?? strings.sortable;
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = React.useCallback(
    ({ active, over }: DragEndEvent): void => {
      if (!over || active.id === over.id) {
        return;
      }
      const previousIndex = ids.indexOf(String(active.id));
      const nextIndex = ids.indexOf(String(over.id));
      if (previousIndex >= 0 && nextIndex >= 0) {
        onPhotosChange(arrayMove([...photos], previousIndex, nextIndex));
      }
    },
    [ids, onPhotosChange, photos],
  );

  const sortableRender = React.useCallback(
    (containerWidth: number | undefined): PhotoAlbumRenderers<TPhoto> => {
      const resolved = unwrapPhotoAlbumResponsive(render, containerWidth) ?? {};
      return {
        ...resolved,
        wrapper: (wrapperProps, context) => (
          <SortablePhotoAlbumItem
            id={getPhotoId(context.photo, context.index)}
            context={context}
            wrapperProps={wrapperProps}
            renderWrapper={resolved.wrapper}
            disabled={disabled}
            label={resolvedDragHandleLabel}
          />
        ),
      };
    },
    [disabled, getPhotoId, render, resolvedDragHandleLabel],
  );

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={ids} strategy={rectSortingStrategy} disabled={disabled}>
        <PhotoAlbumBase
          {...photoAlbumProps}
          photos={photos}
          render={sortableRender}
          ariaLabel={photoAlbumProps.ariaLabel ?? strings.album}
        />
      </SortableContext>
    </DndContext>
  );
}
