/* eslint-disable @typescript-eslint/explicit-function-return-type */
import * as React from 'react';

import { ResizeObserver, ResizeObserverEntry } from '@juggle/resize-observer';

import { Center } from '../Center/Center';
import { debounce } from 'lodash';
import { useContainerStyles } from './useContainerStyles';
import { IContainerProps } from './IContainerProps';

export const Container: React.FC<React.PropsWithChildren<IContainerProps>> = (props) => {
  const {
    className,
    children,
    style,
    alignItems = 'center',
    justifyContent = 'center',
    flexDirection = 'row',
    centerContent = true,
  } = props;

  const ref = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(0);
  const [height, setHeight] = React.useState(0);
  const { containerStyles } = useContainerStyles(props);

  // Debounced resize handler
  const debouncedResize = React.useMemo(
    () =>
      debounce((entries: ResizeObserverEntry[]) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          setWidth(width);
          setHeight(height);
        }
      }, 200),
    []
  );

  React.useEffect(() => {
    const resizeObserver = new ResizeObserver((entries) => {
      debouncedResize(entries);
    });

    if (ref.current) {
      resizeObserver.observe(ref.current);
    }

    return () => {
      resizeObserver.disconnect();
      debouncedResize.cancel();
    };
  }, [debouncedResize]);

  // Strip shorthand padding/margin from style prop to avoid React warnings
  // about mixing shorthand and non-shorthand properties with containerStyles
  const safeStyle = React.useMemo(() => {
    if (!style) return undefined;
    const { padding: _p, margin: _m, ...rest } = style;
    return rest;
  }, [style]);

  return (
    <div
      id="container"
      className={className}
      style={{
        ...containerStyles(width, height),
        display: 'flex',
        justifyContent,
        alignItems,
        flexDirection,
        ...safeStyle,
      }}
      ref={ref}
    >
      {centerContent ? <Center>{children}</Center> : children}
    </div>
  );
};
