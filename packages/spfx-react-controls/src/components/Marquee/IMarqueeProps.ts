import React from 'react';

export interface IMarqueeProps {
  /** Content to scroll */
  children: React.ReactNode;
  /** Scroll orientation @default 'horizontal' */
  orientation?: 'horizontal' | 'vertical';
  /** Reverse the animation direction @default false */
  reverse?: boolean;
  /** Pause animation on hover @default false */
  pauseOnHover?: boolean;
  /** Number of times children are repeated for seamless looping @default 4 */
  repeat?: number;
  /** Full-cycle animation duration in ms @default 100000 */
  duration?: number;
  /** Gap between repeated groups — Fluent spacing token key or CSS value @default 'spacingHorizontalM' */
  gap?: string;
  /** Show gradient fade on edges @default true */
  fadeEdges?: boolean;
  /** Color of the fade gradient (any CSS color) @default tokens.colorNeutralBackground1 */
  fadeEdgeColor?: string;
  /** Size of the fade gradient @default '5%' */
  fadeEdgeSize?: string;
  /** Additional CSS class */
  className?: string;
  /** Inline style overrides */
  style?: React.CSSProperties;
}
