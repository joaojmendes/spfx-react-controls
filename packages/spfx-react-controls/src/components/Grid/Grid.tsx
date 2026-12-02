/* eslint-disable @typescript-eslint/explicit-function-return-type */
import * as React from 'react';

import { IGridProps } from './IGridProps';
import { ResizeObserver } from '@juggle/resize-observer';
import { useGridStyles } from './useGridStyles';

export const Grid  = (
  props: React.PropsWithChildren<IGridProps>
) => {
  const { children, className, onScroll } = props;
  const { gridStyles, scrollbarClassName } = useGridStyles(props);
  const ref = React.useRef<HTMLDivElement>(null);
  
  const [width, setWidth] = React.useState(0);
  const [height, setHeight] = React.useState(0);

  React.useEffect(() => {
    let resizeObserver: ResizeObserver;
    if (ref.current) {
      // observer to detect changes in the size of the container 
        resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          setWidth(width);
          setHeight(height);
        }
      });
      resizeObserver.observe(ref.current);
    }
    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    }
  }, []);
  const combinedClassName = [className, scrollbarClassName].filter(Boolean).join(' ');

  const computedStyles = gridStyles(width, height);

  const handleScroll = React.useCallback(
    (event: React.UIEvent<HTMLDivElement>) => {
      if (!onScroll) return;
      const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
      const scrollPercentage = (scrollTop + clientHeight) / scrollHeight;
      if (scrollPercentage >= 0.95) {
        onScroll(event);
      }
    },
    [onScroll],
  );

  return (
    <>
      <div className={combinedClassName} style={computedStyles} ref={ref} onScroll={handleScroll}>
        {children}
      </div>
    </>
  );
};
