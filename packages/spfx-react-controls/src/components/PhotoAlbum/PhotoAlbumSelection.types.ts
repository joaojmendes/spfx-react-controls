import type { PhotoAlbumPhoto, PhotoAlbumProps } from './PhotoAlbum.types';

export type PhotoAlbumSelectionMode = 'single' | 'multiple';

export type PhotoAlbumPhotoIdGetter<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto> = (
  photo: TPhoto,
  index: number,
) => string;

export interface PhotoAlbumSelectionChangeContext<
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
> {
  mode: PhotoAlbumSelectionMode;
  photo: TPhoto;
  photoId: string;
  selected: boolean;
  selectedPhotoIds: readonly string[];
  selectedPhotos: readonly TPhoto[];
}

export interface PhotoAlbumSelectionLabelContext<
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
> {
  mode: PhotoAlbumSelectionMode;
  photo: TPhoto;
  photoId: string;
  index: number;
  selected: boolean;
}

export interface UsePhotoAlbumSelectionOptions<
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
> {
  photos: readonly TPhoto[];
  mode: PhotoAlbumSelectionMode;
  selectedPhotoIds?: readonly string[];
  defaultSelectedPhotoIds?: readonly string[];
  getPhotoId?: PhotoAlbumPhotoIdGetter<TPhoto>;
  onSelectionChange?: (
    selectedPhotoIds: readonly string[],
    context: PhotoAlbumSelectionChangeContext<TPhoto>,
  ) => void;
}

export interface UsePhotoAlbumSelectionResult<
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
> {
  selectedPhotoIds: readonly string[];
  selectedPhotos: readonly TPhoto[];
  isSelected: (photo: TPhoto, index: number) => boolean;
  selectPhoto: (photo: TPhoto, index: number) => void;
  togglePhoto: (photo: TPhoto, index: number) => void;
}

export interface PhotoAlbumSelectionIndicatorProps<
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
> {
  mode: PhotoAlbumSelectionMode;
  photo: TPhoto;
  photoId: string;
  index: number;
  selected: boolean;
  disabled?: boolean;
  radioGroupName?: string;
  getAriaLabel?: (
    context: PhotoAlbumSelectionLabelContext<TPhoto>,
  ) => string;
  onSelect: () => void;
  onToggle: () => void;
}

export interface SelectablePhotoAlbumProps<
  TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto,
> extends Omit<
  PhotoAlbumProps<TPhoto>,
  | 'photos'
  | 'selectionMode'
  | 'selectedPhotoIds'
  | 'defaultSelectedPhotoIds'
  | 'onSelectionChange'
  | 'selectionDisabled'
  | 'selectionGroupName'
  | 'getSelectionAriaLabel'
  | 'ssr'
  | 'ssrBreakpoints'
> {
  photos: readonly TPhoto[];
  selectionMode?: PhotoAlbumSelectionMode;
  selectedPhotoIds?: readonly string[];
  defaultSelectedPhotoIds?: readonly string[];
  getPhotoId?: PhotoAlbumPhotoIdGetter<TPhoto>;
  onSelectionChange?: (
    selectedPhotoIds: readonly string[],
    context: PhotoAlbumSelectionChangeContext<TPhoto>,
  ) => void;
  selectionDisabled?: boolean;
  selectionGroupName?: string;
  getSelectionAriaLabel?: (
    context: PhotoAlbumSelectionLabelContext<TPhoto>,
  ) => string;
}
