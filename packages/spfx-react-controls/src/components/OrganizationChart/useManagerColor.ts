// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { tokens } from '@fluentui/react-components';
import { useCallback } from 'react';
import { useIndexedDBCache } from '../../hooks/useIndexedDB';

interface IUserColorCache {
  [userId: string]: string;
}

export interface IUseManagerColor {
  generateColorForManagers: (aadUserId: string) => Promise<string>;
}

/**
 * Sanitizes user data to prevent base64 decode errors in external libraries
 * (source widget `sanitizeUserData`).
 */
export const sanitizeUserData = <T>(data: T): T => {
  if (!data || typeof data !== 'object') {
    return data;
  }

  if (Array.isArray(data)) {
    return data.map(sanitizeUserData) as T;
  }

  const sanitized = { ...data } as Record<string, unknown>;

  if (sanitized.photoUrl) {
    try {
      if (
        typeof sanitized.photoUrl === 'string' &&
        sanitized.photoUrl.startsWith('data:')
      ) {
        const base64Part = sanitized.photoUrl.split(',')[1];
        if (base64Part) {
          atob(base64Part);
        }
      }
    } catch {
      console.warn(
        'Removing invalid photoUrl from user data to prevent decode errors',
      );
      delete sanitized.photoUrl;
    }
  }

  Object.keys(sanitized).forEach((key) => {
    if (sanitized[key] && typeof sanitized[key] === 'object') {
      sanitized[key] = sanitizeUserData(sanitized[key]);
    }
  });

  return sanitized as T;
};

// Source widget's manager accent palette (7-day IndexedDB retention).
const MANAGER_COLORS = [
  tokens.colorPaletteBerryBackground3,
  tokens.colorPaletteBlueBackground2,
  tokens.colorPaletteGreenBackground3,
  tokens.colorPaletteDarkOrangeBackground3,
  tokens.colorPaletteRedBackground3,
  tokens.colorPalettePurpleBackground2,
  tokens.colorPaletteTealBackground2,
  tokens.colorPaletteMagentaBackground2,
  tokens.colorPaletteBeigeBorderActive,
  tokens.colorPaletteLilacBorderActive,
  tokens.colorPaletteDarkOrangeBorderActive,
  tokens.colorPaletteRedBorderActive,
  tokens.colorPalettePurpleBorderActive,
  tokens.colorPaletteTealBorderActive,
  tokens.colorPaletteMagentaBorderActive,
];

const USER_COLOR_CACHE_KEY = 'user-colors-map';
const USER_COLOR_CACHE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Source widget `useUtils` — the manager accent-color assignment used by
 * the person cards, with the source's 7-day IndexedDB retention.
 */
export const useManagerColor = (): IUseManagerColor => {
  const { getCachedData, setCachedData } = useIndexedDBCache<IUserColorCache>({
    maxAgeMs: USER_COLOR_CACHE_MAX_AGE_MS,
  });

  const generateColorForManagers = useCallback(
    async (aadUserId: string): Promise<string> => {
      if (!aadUserId) return tokens.colorNeutralBackground1;

      try {
        let colorMappings = await getCachedData(USER_COLOR_CACHE_KEY);
        if (!colorMappings) {
          colorMappings = {};
        }

        if (colorMappings[aadUserId]) {
          return colorMappings[aadUserId];
        }

        const usedColors = Object.values(colorMappings);
        const availableColors = MANAGER_COLORS.filter(
          (color) => !usedColors.includes(color),
        );

        let availableColor: string;
        if (availableColors.length > 0) {
          availableColor = availableColors[0];
        } else {
          const userCount = Object.keys(colorMappings).length;
          availableColor = MANAGER_COLORS[userCount % MANAGER_COLORS.length];
        }

        colorMappings[aadUserId] = availableColor;
        await setCachedData(
          USER_COLOR_CACHE_KEY,
          colorMappings,
          USER_COLOR_CACHE_MAX_AGE_MS / 60000,
        );

        return availableColor;
      } catch (error) {
        console.error('Error managing user colors cache:', error);
        const randomIndex = Math.floor(Math.random() * MANAGER_COLORS.length);
        return MANAGER_COLORS[randomIndex];
      }
    },
    [getCachedData, setCachedData],
  );

  return { generateColorForManagers };
};