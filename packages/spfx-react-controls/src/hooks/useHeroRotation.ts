/* eslint-disable @typescript-eslint/explicit-function-return-type */
import { useState, useEffect, useCallback } from 'react';

import { IHeroItem, IHeroRotation } from '../components/Hero/IHeroProps';
import { usePolling } from './usePolling';

export type { IUseHeroRotationOptions } from '../models/IUseHeroRotation';

/**
 * Manages the visible item slice for rotating Hero layouts.
 *
 * @param items    Full item pool provided by the consumer
 * @param slots    Number of items the layout shows at once
 *                 (1 for fullscreen, 2 for split / featured)
 * @param rotation Optional rotation config from `IHeroProps.rotation`
 * @returns        The slice of items to render right now
 *
 * Rotation only activates when `items.length > slots`.
 * - `'interval'` mode: uses `usePolling` to advance the window by one position
 *   every `intervalMs` ms (default 5 000 ms).
 * - `'refresh'`  mode: picks a random starting index on mount and never changes it.
 */
export function useHeroRotation(
  items: IHeroItem[],
  slots: number,
  rotation?: IHeroRotation,
): IHeroItem[] {
  const hasPool = items.length > slots;
  const shouldRotate = !!rotation && hasPool;

  // Seed = index of the first visible item in the current window.
  const [seed, setSeed] = useState<number>(() => {
    if (!shouldRotate || rotation!.mode !== 'refresh') return 0;
    return Math.floor(Math.random() * items.length);
  });

  // Advance the window by one position on each polling tick.
  const advance = useCallback(() => {
    setSeed(s => (s + 1) % items.length);
  }, [items.length]);

  const { startPolling, stopPolling } = usePolling(
    advance,
    rotation?.intervalMs ?? 5000,
    false, // don't fire immediately — first rotation happens after the first interval
  );

  useEffect(() => {
    if (shouldRotate && rotation?.mode === 'interval') {
      startPolling();
      return stopPolling;
    }
    return undefined;
    // startPolling / stopPolling are stable references; rotation.mode won't change at runtime
   
  }, [shouldRotate, rotation?.mode]);

  if (!shouldRotate) return items.slice(0, slots);

  // Return `slots` consecutive items starting from seed, wrapping around.
  return Array.from({ length: slots }, (_, i) => items[(seed + i) % items.length]);
}
