import React from 'react';

export interface ITimelineProps {
  /** Timeline.Item components */
  children?: React.ReactNode;
  /** Index of the active element @default -1 */
  active?: number;
  /** CSS color for active items — defaults to Fluent brand color */
  color?: string;
  /** Diameter of the bullet in px @default 20 */
  bulletSize?: number;
  /** Width of the connecting line in px @default 4 */
  lineWidth?: number;
  /** Bullet visual treatment @default 'filled' */
  bulletAppearance?: 'filled' | 'outline';
  /** Position of the bullet and line relative to content @default 'left' */
  align?: 'left' | 'right';
  /** Reverse the active direction without reordering items @default false */
  reverseActive?: boolean;
  /** Additional CSS class */
  className?: string;
  /** Inline style overrides */
  style?: React.CSSProperties;
}

export interface ITimelineItemProps {
  /** Item title displayed next to the bullet */
  title?: React.ReactNode;
  /** Content displayed below the title */
  children?: React.ReactNode;
  /** Custom node rendered inside the bullet (icon, avatar, etc.) */
  bullet?: React.ReactNode;
  /** Per-item color override */
  color?: string;
  /** Line border style @default 'solid' */
  lineVariant?: 'solid' | 'dashed' | 'dotted';
  /** Per-item bullet visual treatment @default inherited from Timeline */
  bulletAppearance?: 'filled' | 'outline';
  /** Force active state on this item */
  active?: boolean;
  /** Force line-active state on this item */
  lineActive?: boolean;
  /** Additional CSS class */
  className?: string;
  /** Inline style overrides */
  style?: React.CSSProperties;
}
