import type * as React from 'react';
import type {
  PhotoAlbumSelectionChangeContext,
  PhotoAlbumSelectionLabelContext,
  PhotoAlbumSelectionMode,
} from './PhotoAlbumSelection.types';

export type PhotoAlbumLayout = 'rows' | 'columns' | 'masonry';

export type PhotoAlbumInfiniteScrollMode = 'container' | 'viewport';

export interface PhotoAlbumImageSource {
  src: string;
  width: number;
  height: number;
}

export interface PhotoAlbumPhoto extends PhotoAlbumImageSource {
  key?: string;
  alt?: string;
  title?: string;
  href?: string;
  label?: string;
  srcSet?: readonly PhotoAlbumImageSource[];
}

export type PhotoAlbumResponsive<
  Value = number,
  ContainerWidth extends number | undefined = number,
> = Value | ((containerWidth: ContainerWidth) => Value);

export interface PhotoAlbumResponsiveSizes {
  size: string;
  sizes?: readonly {
    viewport: string;
    size: string;
  }[];
}

export interface PhotoAlbumRowConstraints {
  minPhotos?: number;
  maxPhotos?: number;
  singleRowMaxHeight?: number;
}

export interface PhotoAlbumPhotoContext<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto> {
  photo: TPhoto;
  index: number;
  width: number;
  height: number;
}

export interface PhotoAlbumTrackContext<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto> {
  index: number;
  photos: readonly PhotoAlbumLayoutPhoto<TPhoto>[];
  layout: PhotoAlbumLayout;
}

export interface PhotoAlbumClickContext<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto>
  extends PhotoAlbumPhotoContext<TPhoto> {
  event: React.MouseEvent<HTMLElement>;
}

export type PhotoAlbumContextAware<Props, Context> = Props | ((context: Context) => Props | undefined);

export type PhotoAlbumDataAttributes = {
  [Attribute in `data-${string}`]?: string | number | boolean | undefined;
};

export type PhotoAlbumNativeProps<Props> = Props & PhotoAlbumDataAttributes;

export interface PhotoAlbumComponentProps<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto> {
  container?: PhotoAlbumNativeProps<React.HTMLAttributes<HTMLDivElement>>;
  track?: PhotoAlbumContextAware<PhotoAlbumNativeProps<React.HTMLAttributes<HTMLDivElement>>, PhotoAlbumTrackContext<TPhoto>>;
  wrapper?: PhotoAlbumContextAware<PhotoAlbumNativeProps<React.HTMLAttributes<HTMLDivElement>>, PhotoAlbumPhotoContext<TPhoto>>;
  link?: PhotoAlbumContextAware<PhotoAlbumNativeProps<React.AnchorHTMLAttributes<HTMLAnchorElement>>, PhotoAlbumPhotoContext<TPhoto>>;
  button?: PhotoAlbumContextAware<PhotoAlbumNativeProps<React.ButtonHTMLAttributes<HTMLButtonElement>>, PhotoAlbumPhotoContext<TPhoto>>;
  image?: PhotoAlbumContextAware<PhotoAlbumNativeProps<React.ImgHTMLAttributes<HTMLImageElement>>, PhotoAlbumPhotoContext<TPhoto>>;
}

export interface PhotoAlbumRenderContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  ref?: React.Ref<HTMLDivElement>;
}

export interface PhotoAlbumRenderPhotoProps {
  onClick?: React.MouseEventHandler<HTMLElement>;
}

export type PhotoAlbumRenderExtrasProps = Record<string, never>;

export interface PhotoAlbumRenderers<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto> {
  container?: (props: PhotoAlbumRenderContainerProps) => React.ReactNode;
  track?: (
    props: React.HTMLAttributes<HTMLDivElement>,
    context: PhotoAlbumTrackContext<TPhoto>,
  ) => React.ReactNode;
  wrapper?: (
    props: React.HTMLAttributes<HTMLDivElement>,
    context: PhotoAlbumPhotoContext<TPhoto>,
  ) => React.ReactNode;
  link?: (
    props: React.AnchorHTMLAttributes<HTMLAnchorElement>,
    context: PhotoAlbumPhotoContext<TPhoto>,
  ) => React.ReactNode;
  button?: (
    props: React.ButtonHTMLAttributes<HTMLButtonElement>,
    context: PhotoAlbumPhotoContext<TPhoto>,
  ) => React.ReactNode;
  image?: (
    props: React.ImgHTMLAttributes<HTMLImageElement> & { src: string },
    context: PhotoAlbumPhotoContext<TPhoto>,
  ) => React.ReactNode;
  photo?: (props: PhotoAlbumRenderPhotoProps, context: PhotoAlbumPhotoContext<TPhoto>) => React.ReactNode;
  extras?: (
    props: PhotoAlbumRenderExtrasProps,
    context: PhotoAlbumPhotoContext<TPhoto>,
  ) => React.ReactNode;
}

export interface PhotoAlbumLayoutPhoto<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto>
  extends PhotoAlbumPhotoContext<TPhoto> {}

export interface PhotoAlbumLayoutTrack<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto> {
  photos: readonly PhotoAlbumLayoutPhoto<TPhoto>[];
  width?: number;
}

export interface PhotoAlbumLayoutModel<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto> {
  layout: PhotoAlbumLayout;
  spacing: number;
  padding: number;
  containerWidth: number;
  tracks: readonly PhotoAlbumLayoutTrack<TPhoto>[];
}

export interface PhotoAlbumLightboxOptions {
  showThumbnails?: boolean;
  showZoom?: boolean;
  showSlideshow?: boolean;
  showFullscreen?: boolean;
  slideshowInterval?: number;
  minZoom?: number;
  maxZoom?: number;
  zoomStep?: number;
}

export interface PhotoAlbumProps<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto>
  extends PhotoAlbumLightboxOptions {
  photos: readonly TPhoto[];
  layout?: PhotoAlbumLayout;
  spacing?: PhotoAlbumResponsive<number>;
  padding?: PhotoAlbumResponsive<number>;
  targetRowHeight?: PhotoAlbumResponsive<number>;
  rowConstraints?: PhotoAlbumResponsive<PhotoAlbumRowConstraints>;
  columns?: PhotoAlbumResponsive<number>;
  sizes?: PhotoAlbumResponsiveSizes;
  breakpoints?: readonly number[];
  defaultContainerWidth?: number;
  onClick?: (context: PhotoAlbumClickContext<TPhoto>) => void;
  render?: PhotoAlbumResponsive<PhotoAlbumRenderers<TPhoto>, number | undefined>;
  componentsProps?: PhotoAlbumResponsive<PhotoAlbumComponentProps<TPhoto>, number | undefined>;
  skeleton?: React.ReactNode;
  emptyContent?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
  id?: string;
  ssr?: boolean;
  ssrBreakpoints?: readonly number[];
  lightbox?: boolean;
  open?: boolean;
  index?: number;
  defaultIndex?: number;
  onOpenChange?: (open: boolean) => void;
  onIndexChange?: (index: number) => void;
  lightboxClassName?: string;
  infinite?: boolean;
  hasMore?: boolean;
  loadMore?: () => Promise<void> | void;
  /** Uses the album's scrollbar or a viewport sentinel to request more photos. Defaults to container. */
  infiniteScrollMode?: PhotoAlbumInfiniteScrollMode;
  scrollAreaHeight?: React.CSSProperties['height'];
  scrollAreaAriaLabel?: string;
  loading?: boolean;
  error?: Error;
  loadingContent?: React.ReactNode;
  errorContent?: React.ReactNode;
  completeContent?: React.ReactNode;
  retryLabel?: string;
  sortable?: boolean;
  onPhotosChange?: (photos: readonly TPhoto[]) => void;
  getPhotoId?: (photo: TPhoto, index: number) => string;
  disabled?: boolean;
  dragHandleLabel?: string;
  selectionMode?: PhotoAlbumSelectionMode;
  selectedPhotoIds?: readonly string[];
  defaultSelectedPhotoIds?: readonly string[];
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

export interface PhotoAlbumStaticContentProps<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto>
  extends Pick<
    PhotoAlbumProps<TPhoto>,
    | 'photos'
    | 'sizes'
    | 'onClick'
    | 'render'
    | 'componentsProps'
    | 'skeleton'
    | 'emptyContent'
    | 'className'
    | 'style'
    | 'ariaLabel'
    | 'id'
  > {
  model?: PhotoAlbumLayoutModel<TPhoto>;
  containerWidth?: number;
  containerRef?: React.Ref<HTMLDivElement>;
}

export interface PhotoAlbumSSRProps<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto>
  extends Omit<PhotoAlbumProps<TPhoto>, 'defaultContainerWidth' | 'breakpoints' | 'ssr' | 'ssrBreakpoints'> {
  /** Container-query breakpoints used to pre-render deterministic SSR variants. */
  breakpoints?: readonly number[];
  /** @deprecated Use breakpoints. Retained for compatibility with early PhotoAlbum previews. */
  ssrBreakpoints?: readonly number[];
}

export interface SortablePhotoAlbumProps<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto>
  extends Omit<PhotoAlbumProps<TPhoto>, 'photos' | 'sortable' | 'infinite' | 'hasMore' | 'loadMore' | 'ssr' | 'ssrBreakpoints'> {
  photos: readonly TPhoto[];
  onPhotosChange: (photos: readonly TPhoto[]) => void;
  getPhotoId?: (photo: TPhoto, index: number) => string;
  disabled?: boolean;
  dragHandleLabel?: string;
}

export type InfinitePhotoAlbumStatus = 'idle' | 'loading' | 'error' | 'complete';

export interface UseInfinitePhotoAlbumOptions<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto> {
  initialPhotos?: readonly TPhoto[];
  loadMore: (context: {
    offset: number;
    photos: readonly TPhoto[];
    signal: AbortSignal;
  }) => Promise<readonly TPhoto[]>;
  hasMore?: (context: { photos: readonly TPhoto[]; lastBatch: readonly TPhoto[] }) => boolean;
}

export interface UseInfinitePhotoAlbumResult<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto> {
  photos: readonly TPhoto[];
  status: InfinitePhotoAlbumStatus;
  error?: Error;
  hasMore: boolean;
  loadMore: () => Promise<void>;
  reset: () => void;
}

export interface InfinitePhotoAlbumProps<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto>
  extends Omit<PhotoAlbumProps<TPhoto>, 'photos' | 'infinite' | 'hasMore' | 'loadMore' | 'ssr' | 'ssrBreakpoints'> {
  photos: readonly TPhoto[];
  hasMore: boolean;
  loadMore: () => Promise<void> | void;
  /** Enables drag-and-drop reordering inside the infinite gallery. */
  sortable?: boolean;
  /** Receives the reordered photo list when sortable is enabled. */
  onPhotosChange?: (photos: readonly TPhoto[]) => void;
  /** Returns the stable identifier used by the sortable photo items. */
  getPhotoId?: (photo: TPhoto, index: number) => string;
  /** Disables drag-and-drop interactions when sorting is enabled. */
  disabled?: boolean;
  /** Accessible label applied to each photo's sorting interaction. */
  dragHandleLabel?: string;
  /** Fixed or responsive CSS height for the control's internal scroll area. */
  scrollAreaHeight?: React.CSSProperties['height'];
  /** Accessible name for the keyboard-scrollable gallery region. */
  scrollAreaAriaLabel?: string;
  loading?: boolean;
  error?: Error;
  loadingContent?: React.ReactNode;
  errorContent?: React.ReactNode;
  completeContent?: React.ReactNode;
  retryLabel?: string;
}

export interface PhotoAlbumLightboxDialogProps<TPhoto extends PhotoAlbumPhoto = PhotoAlbumPhoto>
  extends PhotoAlbumLightboxOptions {
  photos: readonly TPhoto[];
  open: boolean;
  index: number;
  onOpenChange: (open: boolean) => void;
  onIndexChange: (index: number) => void;
  renderImage?: PhotoAlbumRenderers<TPhoto>['image'];
  className?: string;
  ariaLabel?: string;
}

export interface UsePhotoAlbumLightboxOptions {
  photoCount: number;
  open?: boolean;
  index?: number;
  defaultIndex?: number;
  onOpenChange?: (open: boolean) => void;
  onIndexChange?: (index: number) => void;
}

export interface UsePhotoAlbumLightboxResult {
  open: boolean;
  index: number;
  setOpen: (open: boolean) => void;
  setIndex: (index: number) => void;
  openAt: (index: number) => void;
  previous: () => void;
  next: () => void;
}
