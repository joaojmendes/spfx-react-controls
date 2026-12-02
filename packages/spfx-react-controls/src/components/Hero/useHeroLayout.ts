import * as React from 'react';

/**
 * Shared utilities for Hero layout components.
 *
 * Returns helpers derived from the raw `height` prop so layout
 * components do not need to inline the same conversion logic.
 */
export const useHeroLayout = (height: string | number) => {
  const resolvedHeight = React.useMemo(
    () => (typeof height === 'number' ? `${height}px` : height),
    [height],
  );

  const numericHeight = React.useMemo(
    () => (typeof height === 'number' ? height : parseInt(String(height), 10) || 480),
    [height],
  );

  const mosaicHeight = React.useMemo(
    () => (typeof height === 'number' ? `${height + 30}px` : `calc(${height} + 30px)`),
    [height],
  );

  return { resolvedHeight, numericHeight, mosaicHeight };
};
