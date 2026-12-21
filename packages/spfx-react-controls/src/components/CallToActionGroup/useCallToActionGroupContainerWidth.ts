import * as React from 'react';

export interface IUseCallToActionGroupContainerWidthResult {
  /** Attaches the observer to the rendered group element. */
  rootRef: React.RefObject<HTMLDivElement>;
  /** Observed container width in pixels (null until the first measurement). */
  containerWidth: number | null;
}

/**
 * Measures the CallToActionGroup container with a ResizeObserver so layout
 * decisions are container-aware (widget/SPA aware), not viewport-based, and
 * survive dynamic resizing without remounting. Falls back to window resize
 * listeners where ResizeObserver is unavailable.
 */
export const useCallToActionGroupContainerWidth = (): IUseCallToActionGroupContainerWidthResult => {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = React.useState<number | null>(null);

  const measure = React.useCallback(() => {
    const element = rootRef.current;
    if (!element) return;
    setContainerWidth((previous) =>
      previous === element.clientWidth ? previous : element.clientWidth,
    );
  }, []);

  React.useEffect(() => {
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    if (rootRef.current) observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, [measure]);

  return { rootRef, containerWidth };
};