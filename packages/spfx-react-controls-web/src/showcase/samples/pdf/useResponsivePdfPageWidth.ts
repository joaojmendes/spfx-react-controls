import { useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

const INITIAL_PAGE_WIDTH = 320;

export const useResponsivePdfPageWidth = (
  reservedWidth = 0,
  maximumWidth = 680,
): [RefObject<HTMLDivElement>, number] => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pageWidth, setPageWidth] = useState(INITIAL_PAGE_WIDTH);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updatePageWidth = (containerWidth: number): void => {
      const availableWidth = Math.max(1, Math.floor(containerWidth - reservedWidth));
      setPageWidth(Math.min(maximumWidth, availableWidth));
    };

    updatePageWidth(container.getBoundingClientRect().width);

    const resizeObserver = new ResizeObserver(([entry]) => {
      updatePageWidth(entry.contentRect.width);
    });
    resizeObserver.observe(container);

    return () => resizeObserver.disconnect();
  }, [maximumWidth, reservedWidth]);

  return [containerRef, pageWidth];
};