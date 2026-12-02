import * as React from 'react';

export interface UseHeatMapContainerResult {
  containerRef: (node: HTMLDivElement | null) => void;
  containerWidth: number;
}

export function useHeatMapContainer(
  defaultContainerWidth: number,
  responsive: boolean,
): UseHeatMapContainerResult {
  const [containerWidth, setContainerWidth] = React.useState(defaultContainerWidth);
  const observerRef = React.useRef<ResizeObserver>();

  const containerRef = React.useCallback(
    (node: HTMLDivElement | null): void => {
      observerRef.current?.disconnect();
      observerRef.current = undefined;

      const updateWidth = (): void => {
        const width = node?.clientWidth;
        if (width && width > 0) setContainerWidth(width);
      };
      updateWidth();

      if (node && responsive && typeof ResizeObserver !== 'undefined') {
        observerRef.current = new ResizeObserver(updateWidth);
        observerRef.current.observe(node);
      }
    },
    [responsive],
  );

  React.useEffect(
    () => () => {
      observerRef.current?.disconnect();
    },
    [],
  );

  return { containerRef, containerWidth };
}
