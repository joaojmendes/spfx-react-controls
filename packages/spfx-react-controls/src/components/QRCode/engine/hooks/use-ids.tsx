import { useMemo } from 'react'

import { BG_GRADIENT_ID, GRADIENT_ID } from '../constants'

const hashSeed = (seed: string): string => {
  let hash = 2166136261

  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }

  return (hash >>> 0).toString(36)
}

/** React 17-compatible deterministic SVG definition identifiers. */
export const useIds = (seed: string) => {
  const uuid = useMemo(() => hashSeed(seed), [seed])

  return {
    gradientId: `${GRADIENT_ID}-${uuid}`,
    bgGradientId: `${BG_GRADIENT_ID}-${uuid}`,
  }
}
