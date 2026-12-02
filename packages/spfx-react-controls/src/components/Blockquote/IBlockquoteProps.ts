import React from 'react';

export type BlockquoteColor =
  | 'brand'
  | 'subtle'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

export interface IBlockquoteProps {
  /** Blockquote icon, displayed at the top-left corner */
  icon?: React.ReactNode;
  /** Icon container width & height in px @default 48 */
  iconSize?: number;
  /** Semantic color key or any valid CSS color @default 'brand' */
  color?: BlockquoteColor | (string & Record<never, never>);
  /** Border-radius token key or CSS value @default 'medium' */
  radius?: 'small' | 'medium' | 'large' | 'xLarge' | (string & Record<never, never>);
  /** Citation / source reference rendered below the content */
  cite?: React.ReactNode;
  /** Additional CSS class */
  className?: string;
  /** Inline style overrides */
  style?: React.CSSProperties;
  /** Content inside the blockquote */
  children?: React.ReactNode;
}
