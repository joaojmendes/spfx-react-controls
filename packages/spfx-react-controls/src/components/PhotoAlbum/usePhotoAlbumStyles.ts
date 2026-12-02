import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';
import {
  PHOTO_ALBUM_DEFAULT_INFINITE_SCROLL_AREA_HEIGHT,
  PHOTO_ALBUM_FOCUS_OUTLINE,
} from './photoAlbumConstants';

const lightboxThumbnailWidth = '4rem';
const lightboxThumbnailHalfWidth = '2rem';

export interface PhotoAlbumStyles {
  root: string;
  track: string;
  photo: string;
  interactive: string;
  image: string;
  overlay: string;
  state: string;
  sortablePhoto: string;
  sortableDragging: string;
  infiniteScrollArea: string;
  infiniteViewportArea: string;
  infiniteState: string;
  infiniteSentinel: string;
  lightboxSurface: string;
  lightboxBody: string;
  lightboxContent: string;
  lightboxStage: string;
  lightboxImage: string;
  lightboxToolbar: string;
  lightboxThumbnails: string;
  lightboxThumbnail: string;
  lightboxThumbnailActive: string;
  lightboxCounter: string;
  ssrRoot: string;
}

const photoAlbumStyles: PhotoAlbumStyles = {
      root: css({
        boxSizing: 'border-box',
        width: '100%',
        minWidth: 0,
        position: 'relative',
        '&, & *': { boxSizing: 'border-box' },
      }),
      track: css({
        minWidth: 0,
        alignItems: 'flex-start',
      }),
      photo: css({
        boxSizing: 'border-box',
        minWidth: 0,
        position: 'relative',
        overflow: 'hidden',
        borderRadius: tokens.borderRadiusMedium,
        backgroundColor: tokens.colorNeutralBackground3,
      }),
      interactive: css({
        width: '100%',
        minWidth: 0,
        height: 'auto',
        display: 'block',
        padding: 0,
        border: 0,
        borderRadius: tokens.borderRadiusMedium,
        color: tokens.colorNeutralForeground1,
        backgroundColor: 'transparent',
        textDecoration: 'none',
        cursor: 'pointer',
        overflow: 'hidden',
        '&:hover': { opacity: 0.92 },
        '&:focus-visible': {
          outline: PHOTO_ALBUM_FOCUS_OUTLINE,
          outlineOffset: tokens.strokeWidthThick,
        },
      }),
      image: css({
        display: 'block',
        width: '100%',
        maxWidth: '100%',
        height: 'auto',
        objectFit: 'cover',
        borderRadius: 'inherit',
      }),
      overlay: css({
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
      }),
      state: css({
        width: '100%',
        minHeight: '6rem',
        alignItems: 'center',
        justifyContent: 'center',
        padding: tokens.spacingVerticalL,
        color: tokens.colorNeutralForeground2,
      }),
      sortablePhoto: css({
        touchAction: 'none',
        cursor: 'grab',
        '&:active': { cursor: 'grabbing' },
      }),
      sortableDragging: css({
        zIndex: 10,
        opacity: 0.72,
        boxShadow: tokens.shadow28,
      }),
      infiniteScrollArea: css({
        boxSizing: 'border-box',
        position: 'relative',
        width: '100%',
        maxWidth: '100%',
        height: PHOTO_ALBUM_DEFAULT_INFINITE_SCROLL_AREA_HEIGHT,
        flex: '1 1 auto',
        minWidth: 0,
        minHeight: 0,
        overflowX: 'hidden',
        overflowY: 'auto',
        overscrollBehavior: 'contain',
        WebkitOverflowScrolling: 'touch',
        padding: tokens.spacingVerticalS,
        border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
        borderRadius: tokens.borderRadiusMedium,
        backgroundColor: tokens.colorNeutralBackground1,
        scrollbarWidth: 'thin',
        // The track must stay transparent so the host surface remains
        // visible instead of creating a light gutter beside the gallery.
        scrollbarColor: `${tokens.colorBrandBackground} transparent`,
        '&::-webkit-scrollbar': {
          width: tokens.spacingHorizontalS,
        },
        '&::-webkit-scrollbar-track': {
          backgroundColor: 'transparent',
          borderRadius: tokens.borderRadiusCircular,
        },
        '&::-webkit-scrollbar-thumb': {
          backgroundColor: tokens.colorBrandBackground,
          borderRadius: tokens.borderRadiusCircular,
        },
        '&::-webkit-scrollbar-thumb:hover': {
          backgroundColor: tokens.colorBrandBackgroundHover,
        },
        '&:focus-visible': {
          outline: PHOTO_ALBUM_FOCUS_OUTLINE,
          outlineOffset: tokens.strokeWidthThin,
        },
        // Keep the internal infinite-scroll viewport in sync when the host
        // expands this control to the browser fullscreen surface.
        '&:fullscreen': {
          width: '100vw',
          height: '100vh',
          maxHeight: 'none',
          borderRadius: 0,
        },
        ':fullscreen &': {
          height: '100%',
          maxHeight: 'none',
          borderRadius: 0,
        },
      }),
      infiniteViewportArea: css({
        boxSizing: 'border-box',
        position: 'relative',
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
      }),
      infiniteState: css({
        width: '100%',
        padding: tokens.spacingVerticalM,
      }),
      infiniteSentinel: css({
        width: '100%',
        height: tokens.spacingVerticalS,
        flex: '0 0 auto',
      }),
      lightboxSurface: css({
        width: 'min(96vw, 90rem)',
        maxWidth: '96vw',
        height: 'min(94vh, 68rem)',
        maxHeight: '94vh',
        padding: tokens.spacingVerticalM,
        backgroundColor: tokens.colorNeutralBackground1,
      }),
      lightboxBody: css({
        minHeight: 0,
        height: '100%',
      }),
      lightboxContent: css({
        minHeight: 0,
        overflow: 'hidden',
      }),
      lightboxStage: css({
        flex: 1,
        minHeight: 0,
        position: 'relative',
        overflow: 'hidden',
        borderRadius: tokens.borderRadiusMedium,
        backgroundColor: tokens.colorNeutralBackground3,
      }),
      lightboxImage: css({
        display: 'block',
        maxWidth: '100%',
        maxHeight: '100%',
        width: 'auto',
        height: 'auto',
        objectFit: 'contain',
        transformOrigin: 'center center',
        transitionProperty: 'transform',
        transitionDuration: tokens.durationNormal,
        transitionTimingFunction: tokens.curveEasyEase,
      }),
      lightboxToolbar: css({
        flexShrink: 0,
      }),
      lightboxThumbnails: css({
        flexShrink: 0,
        maxWidth: '100%',
        overflowX: 'auto',
        overscrollBehaviorInline: 'contain',
        paddingBlock: tokens.spacingVerticalXS,
        paddingInline: `max(${tokens.spacingHorizontalXS}, calc(50% - ${lightboxThumbnailHalfWidth}))`,
        scrollSnapType: 'x mandatory',
        scrollbarColor: `${tokens.colorBrandBackground} ${tokens.colorNeutralBackground2}`,
        scrollbarWidth: 'thin',
      }),
      lightboxThumbnail: css({
        width: lightboxThumbnailWidth,
        height: '3rem',
        flex: '0 0 auto',
        padding: tokens.spacingVerticalXXS,
        border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke1}`,
        borderRadius: tokens.borderRadiusMedium,
        backgroundColor: tokens.colorNeutralBackground1,
        scrollSnapAlign: 'center',
        scrollSnapStop: 'always',
        '& img': { width: '100%', height: '100%', objectFit: 'cover' },
      }),
      lightboxThumbnailActive: css({
        borderColor: tokens.colorBrandStroke1,
        boxShadow: `0 0 0 ${tokens.strokeWidthThick} ${tokens.colorBrandStroke2}`,
      }),
      lightboxCounter: css({
        minWidth: '5rem',
        textAlign: 'center',
      }),
  ssrRoot: css({
        width: '100%',
        minWidth: 0,
        containerType: 'inline-size',
  }),
};

export function usePhotoAlbumStyles(): PhotoAlbumStyles {
  return photoAlbumStyles;
}
