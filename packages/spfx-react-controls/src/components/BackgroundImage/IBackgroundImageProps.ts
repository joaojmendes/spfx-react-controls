import React from 'react';

export interface IBackgroundImageProps {
  /** Image URL */
  src: string;
  /** Responsive srcSet — lets the browser pick the best resolution for the screen density */
  srcSet?: string;
  /** Sizes hint paired with srcSet (e.g. "(max-width: 600px) 100vw, 50vw") */
  sizes?: string;
  /** Image opacity from 0 to 1 @default 1 */
  opacity?: number;
  /** CSS object-fit applied to the image @default 'cover' */
  objectFit?: React.CSSProperties['objectFit'];
  /** CSS object-position applied to the image @default 'center' */
  objectPosition?: React.CSSProperties['objectPosition'];
  /** Accessible description of the image @default '' */
  alt?: string;
  /** Content rendered on top of the background image */
  children?: React.ReactNode;
  /** Border radius — Fluent token key or any CSS value @default 0 */
  radius?: 'none' | 'small' | 'medium' | 'large' | 'xLarge' | 'circular' | string;
  /** Whether to lazy-load the image. Use 'eager' for above-the-fold images @default 'lazy' */
  loading?: 'lazy' | 'eager';
  /** Fetch priority hint for above-the-fold hero images @default 'auto' */
  fetchPriority?: 'high' | 'low' | 'auto';
  /** Additional CSS class */
  className?: string;
  /** Inline style overrides */
  style?: React.CSSProperties;
}
