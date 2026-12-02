import * as React from 'react';
import { PHOTO_ALBUM_MAX_SCROLLBAR_WIDTH } from './photoAlbumConstants';

type ContainerWidthState = readonly [current?: number, previous?: number];

function containerWidthReducer(
  state: ContainerWidthState,
  nextWidth: number | undefined,
): ContainerWidthState {
  const [currentWidth, previousWidth] = state;
  if (currentWidth === nextWidth) {
    return state;
  }
  if (
    currentWidth !== undefined &&
    previousWidth !== undefined &&
    nextWidth !== undefined &&
    nextWidth === previousWidth &&
    Math.abs(nextWidth - currentWidth) <= PHOTO_ALBUM_MAX_SCROLLBAR_WIDTH
  ) {
    return [Math.min(currentWidth, nextWidth), Math.max(currentWidth, nextWidth)];
  }
  return [nextWidth, currentWidth];
}

function resolveObservedWidth(
  element: HTMLDivElement | null,
  breakpoints: readonly number[] | undefined,
  fallbackWidth: number | undefined,
): number | undefined {
  const measuredWidth = element?.clientWidth;
  let width = measuredWidth && measuredWidth > 0 ? measuredWidth : fallbackWidth;
  if (width !== undefined && breakpoints && breakpoints.length > 0) {
    const sorted = [...breakpoints].filter((value) => value > 0).sort((a, b) => b - a);
    if (sorted.length > 0) {
      sorted.push(Math.max(1, Math.floor(sorted[sorted.length - 1] / 2)));
      width = sorted.find((breakpoint, index) => breakpoint <= width! || index === sorted.length - 1);
    }
  }
  return width;
}

function assignPhotoAlbumRef(
  ref: React.ForwardedRef<HTMLDivElement>,
  node: HTMLDivElement | null,
): void {
  if (typeof ref === 'function') {
    ref(node);
  } else if (ref) {
    ref.current = node;
  }
}

export interface UsePhotoAlbumContainerResult {
  containerRef: (node: HTMLDivElement | null) => void;
  containerWidth?: number;
}

export function usePhotoAlbumContainer(
  forwardedRef: React.ForwardedRef<HTMLDivElement>,
  breakpoints: readonly number[] | undefined,
  defaultContainerWidth: number | undefined,
): UsePhotoAlbumContainerResult {
  const [[containerWidth], setContainerWidth] = React.useReducer(containerWidthReducer, [
    defaultContainerWidth,
  ]);
  const observerRef = React.useRef<ResizeObserver>();
  const forwardedRefRef = React.useRef(forwardedRef);
  forwardedRefRef.current = forwardedRef;
  const breakpointsKey = breakpoints?.join(',') ?? '';

  const containerRef = React.useCallback(
    (node: HTMLDivElement | null): void => {
      observerRef.current?.disconnect();
      observerRef.current = undefined;

      const updateWidth = (): void => {
        setContainerWidth(resolveObservedWidth(node, breakpoints, defaultContainerWidth));
      };
      updateWidth();

      if (node && typeof ResizeObserver !== 'undefined') {
        observerRef.current = new ResizeObserver(updateWidth);
        observerRef.current.observe(node);
      }
      assignPhotoAlbumRef(forwardedRefRef.current, node);
    },
    // breakpointsKey intentionally provides stable value semantics for inline arrays.
    [breakpointsKey, defaultContainerWidth],
  );

  React.useEffect(
    () => () => {
      observerRef.current?.disconnect();
    },
    [],
  );

  return { containerRef, containerWidth };
}
