import { css } from '@emotion/css';
import type React from 'react';

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

export const normalizeRotation = (rotation: number): number => ((rotation % 360) + 360) % 360;

export const styleClass = (style: React.CSSProperties | undefined): string | undefined => {
  if (!style) {
    return undefined;
  }

  const styleProperties: Record<string, string | number> = {};
  Object.entries(style).forEach(([property, value]) => {
    if (typeof value === 'string' || typeof value === 'number') {
      styleProperties[property] = value;
    }
  });

  return css(styleProperties);
};
