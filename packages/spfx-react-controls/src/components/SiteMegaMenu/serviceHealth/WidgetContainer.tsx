import * as React from 'react';
import { useLayoutEffect, useRef, useState } from 'react';
import { css } from '@emotion/css';
import { WidgetSizeContext } from './WidgetSizeContext';

const fillClass = css({ width: '100%', height: '100%', overflow: 'hidden' });

interface IWidgetContainerProps {
  children: React.ReactElement;
}

/**
 * Fills the card's content area and broadcasts its parent's measured pixel
 * dimensions via WidgetSizeContext. Uses useLayoutEffect so the correct
 * size is available before the first paint — no visible flash.
 * Fires again on every resize (e.g. when the user changes card row span).
 */
export const WidgetContainer: React.FC<IWidgetContainerProps> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return;

    const readSize = (): void => {
      const rect = parent.getBoundingClientRect();
      setSize({
        width: Math.max(parent.clientWidth, Math.round(rect.width)),
        height: Math.max(parent.clientHeight, Math.round(rect.height)),
      });
    };

    const observer = new ResizeObserver(() => {
      readSize();
    });

    observer.observe(parent);
    readSize();

    const rafId = requestAnimationFrame(readSize);
    const secondRafId = requestAnimationFrame(readSize);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(secondRafId);
    };
  }, [children]);

  return (
    <WidgetSizeContext.Provider value={size}>
      <div ref={ref} className={fillClass}>
        {children}
      </div>
    </WidgetSizeContext.Provider>
  );
};
