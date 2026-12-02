/* eslint-disable @typescript-eslint/explicit-function-return-type */
import * as React from 'react';
import { css, keyframes } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

import { HeroTextPosition, HeroMediaType, IHeroProps } from './IHeroProps';
import { useComponentUtils } from '../../utils';

interface IHeroStyles {
  heroRootStyles: (w: number, h: number) => React.CSSProperties;
  item: string;
  overlayRoot: string;
  overlayScrim: (opacity: number) => string;
  overlayContent: (position: HeroTextPosition) => string;
  overlayTextGroup: string;
  overlayTitle: string;
  overlayDescription: string;
  overlayCta: string;
  fullscreenRoot: string;
  splitRoot: string;
  featuredRoot: string;
  mosaicWrapper: string;
  mosaicPrimary: string;
  mosaicRightGrid: (rightCount: number) => string;
  mosaicSpanFull: string;
  mosaicMarqueeLane: string;
  mosaicMarqueeItem: string;
  mosaicScrollLane: string;
  gridRoot: string;
  filmstripRoot: string;
  filmstripItem: string;
  carouselWrapper: string;
  nativeVideo: string;
}

// Item enter animation
const heroItemEnter = keyframes({
  from: { opacity: 0, transform: 'scale(1.03)' },
  to:   { opacity: 1, transform: 'scale(1)' },
});

// Maps text position to flex alignment values
const POSITION_ALIGN: Record<
  HeroTextPosition,
  { justify: string; align: string; textAlign: React.CSSProperties['textAlign'] }
> = {
  'top-left':      { justify: 'flex-start', align: 'flex-start', textAlign: 'left' },
  'top-center':    { justify: 'flex-start', align: 'center',     textAlign: 'center' },
  'top-right':     { justify: 'flex-start', align: 'flex-end',   textAlign: 'right' },
  'center-left':   { justify: 'center',     align: 'flex-start', textAlign: 'left' },
  'center':        { justify: 'center',     align: 'center',     textAlign: 'center' },
  'center-right':  { justify: 'center',     align: 'flex-end',   textAlign: 'right' },
  'bottom-left':   { justify: 'flex-end',   align: 'flex-start', textAlign: 'left' },
  'bottom-center': { justify: 'flex-end',   align: 'center',     textAlign: 'center' },
  'bottom-right':  { justify: 'flex-end',   align: 'flex-end',   textAlign: 'right' },
};

export const useHeroStyles = (props: IHeroProps, containerWidth: number, mediaType: HeroMediaType = 'image'): IHeroStyles => {
  const { borderRadius } = props;
  const { getBaseStyles } = useComponentUtils();
  const resolvedRadius = borderRadius ?? tokens.borderRadiusMedium;

  // When containerWidth is 0 the component has not yet been measured (initial render or
  // re-mount in SPFx). Default to the desktop (≥576px) branch so that split/featured/mosaic
  // layouts never collapse to single-column before the ResizeObserver fires.
  const isMobile = containerWidth > 0 && containerWidth < 576;

  // Root styles derived from base props
  const heroRootStyles = React.useCallback(
    (w: number, h: number): React.CSSProperties => ({
      ...getBaseStyles(props, w, h),
      overflow: 'hidden',
    }),
  
    [getBaseStyles, props],
  );

  // Single media cell wrapper
  const item = css({
    position: 'relative',
    overflow: 'hidden',
    width: '100%',
    height: '100%',
    borderRadius: resolvedRadius,
    animation: `${heroItemEnter} 0.5s ease-out`,
  });


  const nativeVideo = css({
    display: 'block',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    borderRadius: resolvedRadius,
    backgroundColor: tokens.colorNeutralBackgroundStatic,
  });

  // Overlay
  const overlayRoot = css({
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    borderRadius: resolvedRadius,
    overflow: 'hidden',
    zIndex: 1,
    pointerEvents: 'none',
    background: `color-mix(in srgb, ${tokens.colorBackgroundOverlay} 50%, transparent)`,
  });

  const overlayScrim = (opacity: number) =>
    css({
      position: 'absolute',
      inset: 0,
      background: `linear-gradient(
        to top,
        color-mix(in srgb, black ${Math.min(Math.round(opacity * 100), 100)}%, transparent) 0%,
        color-mix(in srgb, black ${Math.min(Math.round(opacity * 30), 100)}%, transparent) 55%,
        transparent 100%
      )`,
      zIndex: 0,
    });

  // Padding values for overlay content — near-edge sides get more room so text
  // never feels cramped against the frame. Corners boost both adjacent sides.
  const BASE  = tokens.spacingHorizontalXL;   // 20px — far sides / center
  const EDGE  = tokens.spacingHorizontalXXL;  // 32px — single near-edge (top/bottom/left/right midpoints)
  const OUTER = '40px';                        // corners — the two "touching" sides

  const CONTENT_PADDING: Record<
    HeroTextPosition,
    { paddingTop: string; paddingRight: string; paddingBottom: string; paddingLeft: string }
  > = {
    'top-left':      { paddingTop: OUTER, paddingRight: BASE, paddingBottom: BASE, paddingLeft: OUTER },
    'top-center':    { paddingTop: EDGE,  paddingRight: BASE, paddingBottom: BASE, paddingLeft: BASE  },
    'top-right':     { paddingTop: OUTER, paddingRight: OUTER, paddingBottom: BASE, paddingLeft: BASE },
    'center-left':   { paddingTop: BASE,  paddingRight: BASE, paddingBottom: BASE, paddingLeft: EDGE  },
    'center':        { paddingTop: BASE,  paddingRight: BASE, paddingBottom: BASE, paddingLeft: BASE  },
    'center-right':  { paddingTop: BASE,  paddingRight: EDGE,  paddingBottom: BASE, paddingLeft: BASE },
    'bottom-left':   { paddingTop: BASE,  paddingRight: BASE, paddingBottom: OUTER, paddingLeft: OUTER },
    'bottom-center': { paddingTop: BASE,  paddingRight: BASE, paddingBottom: EDGE,  paddingLeft: BASE  },
    'bottom-right':  { paddingTop: BASE,  paddingRight: OUTER, paddingBottom: OUTER, paddingLeft: BASE },
  };

  const overlayContent = (position: HeroTextPosition) => {
    const { justify, align, textAlign } =
      POSITION_ALIGN[position] ?? POSITION_ALIGN['bottom-left'];
    const pad = CONTENT_PADDING[position] ?? CONTENT_PADDING['bottom-left'];
    const paddingBottom = mediaType === 'video' ? '74px' : pad.paddingBottom;
    return css({
      position: 'relative',
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: justify,
      alignItems: align,
      textAlign,
      zIndex: 1,
      paddingTop: pad.paddingTop,
      paddingRight: pad.paddingRight,
      paddingBottom,
      paddingLeft: pad.paddingLeft,
      gap: tokens.spacingVerticalS,
      pointerEvents: 'none',
    });
  };

  // Overlay text group and CTA
  const overlayTextGroup = css({
    overflow: 'hidden',
    flex: '0 1 auto',
    minHeight: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
  
  });

  const overlayTitle = css({
    textShadow: '0 1px 4px color-mix(in srgb, black 65%, transparent)',
    color: tokens.colorNeutralForegroundStaticInverted,
    margin: 0,
    maxWidth: '80ch',
    lineHeight: 1.1,
  });

  const overlayDescription = css({
    textShadow: '0 1px 3px color-mix(in srgb, black 50%, transparent)',
    color: tokens.colorNeutralForegroundStaticInverted,
    opacity: 0.9,
    margin: 0,
    maxWidth: '80ch',
     
  });

  const overlayCta = css({
    flexShrink: 0,
    width: 'fit-content',
    pointerEvents: 'auto',
  });

  // Fullscreen layout
  const fullscreenRoot = css({
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  });

  // Split layout: 2 equal columns
  const splitRoot = css({
    display: 'grid',
    gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
    gap: '3px',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  });

  // Featured layout: large (2fr) + small (1fr)
  const featuredRoot = css({
    display: 'grid',
    gridTemplateColumns: isMobile ? '1fr' : '2fr 1fr',
    gap: '3px',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  });

  // Mosaic layout: large left + dynamic right grid
  const mosaicWrapper = css({
    width: '100%',
    height: isMobile ? 'auto' : '100%',
    gap: '3px',
    overflow: isMobile ? 'visible' : 'hidden',
  });

  const mosaicPrimary = css({
    flex: isMobile ? 'none' : '3 0 0',
    minWidth: 0,
    width: '100%',
    height: isMobile ? '260px' : '100%',
  });

  const mosaicRightGrid = (rightCount: number) => {
    // Use 2 right columns only on wide containers with 3+ items
    const twoColRight = containerWidth >= 1100 && rightCount >= 3;
    const cols = isMobile ? '1fr' : (twoColRight ? '1fr 1fr' : '1fr');
    const rows = isMobile ? undefined : (rightCount === 1 ? '1fr' : (twoColRight ? '1fr 1fr' : `repeat(${rightCount}, 1fr)`));
    return css({
      flex: isMobile ? 'none' : '2 0 0',
      width: isMobile ? '100%' : undefined,
      minWidth: 0,
      display: 'grid',
      gap: '3px',
      gridTemplateColumns: cols,
      gridTemplateRows: rows,
      height: isMobile ? 'auto' : '100%',
    });
  };

  const mosaicSpanFull = css({
    gridColumn: '1 / -1',
  });

  const mosaicMarqueeLane = css({
    flex: isMobile ? 'none' : '2 0 0',
    minWidth: 0,
    height: isMobile ? '320px' : '100%',
    overflow: 'hidden',
  });

  const mosaicMarqueeItem = css({
    flex: '0 0 auto',
    height: isMobile ? '160px' : '180px',
    width: '100%',
  });

  const mosaicScrollLane = css({
    flex: isMobile ? 'none' : '2 0 0',
    minWidth: 0,
    height: isMobile ? '320px' : '100%',
    overflowY: 'auto',
    overflowX: 'hidden',
    scrollbarWidth: 'thin' as const,
    scrollbarColor: `${tokens.colorBrandBackground} transparent`,
    display: 'flex',
    flexDirection: 'column',
    gap: '3px',
    '&::-webkit-scrollbar': {
      width: '4px',
    },
    '&::-webkit-scrollbar-track': {
      background: 'transparent',
    },
    '&::-webkit-scrollbar-thumb': {
      background: tokens.colorBrandBackground,
      borderRadius: '999px',
    },
  });

  // Grid layout: responsive column count
  const getGridCols = () => {
    if (containerWidth === 0) return 2; // not yet measured — default to medium-desktop
    if (containerWidth >= 1200) return 4;
    if (containerWidth >= 992) return 3;
    if (containerWidth >= 576) return 2;
    return 1;
  };

  const gridRoot = css({
    display: 'grid',
    gridTemplateColumns: `repeat(${getGridCols()}, 1fr)`,
    gap: '3px',
    width: '100%',
  });

  // Filmstrip layout: horizontal scroll strip
  const filmstripRoot = css({
    display: 'flex',
    flexDirection: 'row',
    gap: '3px',
    overflowX: 'auto',
    width: '100%',
    scrollSnapType: 'x mandatory',
    scrollbarWidth: 'none' as const,
    '::-webkit-scrollbar': { display: 'none' },
    paddingBottom: tokens.spacingVerticalXS,
  });

  const getFilmstripItemWidth = () => {
    if (containerWidth === 0) return '280px'; // not yet measured — default to medium-desktop
    if (containerWidth >= 1200) return '400px';
    if (containerWidth >= 992) return '340px';
    if (containerWidth >= 576) return '280px';
    return '220px';
  };

  const filmstripItem = css({
    flex: `0 0 ${getFilmstripItemWidth()}`,
    scrollSnapAlign: 'start' as const,
  });

  // Carousel wrapper
  const carouselWrapper = css({
    width: '100%',
    overflow: 'hidden',
  });

  return {
    heroRootStyles,
    item,
    overlayRoot,
    overlayScrim,
    overlayContent,
    overlayTextGroup,
    overlayTitle,
    overlayDescription,
    overlayCta,
    fullscreenRoot,
    splitRoot,
    featuredRoot,
    mosaicWrapper,
    mosaicPrimary,
    mosaicRightGrid,
    mosaicSpanFull,
    mosaicMarqueeLane,
    mosaicMarqueeItem,
    mosaicScrollLane,
    gridRoot,
    filmstripRoot,
    filmstripItem,
    carouselWrapper,
    nativeVideo,
  };
};
