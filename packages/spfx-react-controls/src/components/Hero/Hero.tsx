/* eslint-disable @typescript-eslint/explicit-function-return-type */
import * as React from 'react';
import { ResizeObserver } from '@juggle/resize-observer';
import { mergeClasses } from '@fluentui/react-components';

import { Stack } from '../stack';
import { IHeroProps } from './IHeroProps';
import { useHeroStyles } from './useHeroStyles';
import { HeroFullscreen } from './layouts/HeroFullscreen';
import { HeroSplit } from './layouts/HeroSplit';
import { HeroFeatured } from './layouts/HeroFeatured';
import { HeroMosaic } from './layouts/HeroMosaic';
import { HeroGrid } from './layouts/HeroGrid';
import { HeroFilmstrip } from './layouts/HeroFilmstrip';
import { HeroCarousel } from './layouts/HeroCarousel';
import { useCommonStrings } from '../../hooks/useLocalizationStrings';


const DEFAULT_HEIGHT = '480px';

export const Hero = (props: React.PropsWithChildren<IHeroProps>) => {
  const {
    items,
    layout = 'fullscreen',
    height = DEFAULT_HEIGHT,
    className,
  } = props;

  const ref = React.useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = React.useState(0);
  const [containerHeight, setContainerHeight] = React.useState(0);
  const strings = useCommonStrings();

  const { heroRootStyles } = useHeroStyles(props, containerWidth);

  // Mount once — persistent observer handles real container resizes.
  // Guard width > 0 to ignore transient zero-width callbacks during height-only reflows.
  React.useEffect(() => {
    if (!ref.current) return;

    setContainerWidth(ref.current.clientWidth);
    setContainerHeight(ref.current.clientHeight);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height: h } = entry.contentRect;
        if (width > 0) setContainerWidth(width);
        setContainerHeight(h);
      }
    });

    resizeObserver.observe(ref.current);
    return () => resizeObserver.disconnect();
  }, []);

  // When the height prop changes (e.g. SPFx property pane slider), synchronously
  // re-read the container width from the DOM before the browser paints.
  // useLayoutEffect fires after the DOM mutation but before paint, so getBoundingClientRect
  // returns the correct settled width — preventing the responsive breakpoint from
  // incorrectly collapsing split/featured layouts to single-column.
  React.useLayoutEffect(() => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const w = rect.width;
    if (w > 0) setContainerWidth(w);
  }, [height]);



  const layoutProps = {
    items,
    height,
    heroProps: props,
    containerWidth,
    mosaicOverflowMode: props.mosaicOverflowMode ?? 'marquee',
  };

  const renderLayout = () => {
    switch (layout) {
      case 'fullscreen':
        return <HeroFullscreen {...layoutProps} />;
      case 'split':
        return <HeroSplit {...layoutProps} />;
      case 'featured':
        return <HeroFeatured {...layoutProps} />;
      case 'mosaic':
        return <HeroMosaic {...layoutProps} />;
      case 'grid':
        return <HeroGrid {...layoutProps} />;
      case 'filmstrip':
        return <HeroFilmstrip {...layoutProps} />;
      case 'carousel':
        return <HeroCarousel {...layoutProps} />;
      default:
        return <HeroFullscreen {...layoutProps} />;
    }
  };

  // For grid and small-screen mosaic, let the container grow naturally.
  // The `height` prop still controls each cell's height via HeroGrid / mosaic item.
  const rootStyle = React.useMemo(() => {
    const base = heroRootStyles(containerWidth, containerHeight);
    const isMosaicMobile = layout === 'mosaic' && containerWidth > 0 && containerWidth < 576;
    if (layout === 'grid' || isMosaicMobile) {
      const { height: _height, ...rest } = base; // eslint-disable-line @typescript-eslint/no-unused-vars
      return rest;
    }
    return base;
  }, [heroRootStyles, containerWidth, containerHeight, layout]);

  return (
    <Stack
      id="-hero"
      role="region"
      aria-label={strings.hero}
      ref={ref}
      width="100%"
      className={mergeClasses(className)}
      style={rootStyle}
    >
      {renderLayout()}
    </Stack>
  );
};

 
