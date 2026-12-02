import { IBaseProps } from '../baseComponentProps/IBaseProps';

export type HeroLayout =
  | 'fullscreen'
  | 'split'
  | 'featured'
  | 'mosaic'
  | 'grid'
  | 'filmstrip'
  | 'carousel';

export type HeroTextPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center-left'
  | 'center'
  | 'center-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export type HeroMediaType = 'image' | 'video';

export interface IHeroItem {
  /** Unique identifier for the item */
  id: string;
  /** Media type: image or video */
  mediaType: HeroMediaType;
  /** Image or video URL */
  src: string;
  /** Accessible alt / label text */
  alt?: string;
  /** Overlay title (optional) */
  title?: string;
  /** Overlay description (optional) */
  description?: string;
  /** Call-to-action button label (optional) */
  callToActionLabel?: string;
  /** Call-to-action target URL (optional) */
  callToActionUrl?: string;
  /** Position of the overlay text (default: 'bottom-left') */
  textPosition?: HeroTextPosition;
  /** Gradient scrim opacity 0–1 (default: 0.45) */
  overlayOpacity?: number;
  /**
   * Auto-play the video on mount (only applies when `mediaType="video"`).
   * Mutes the video automatically to satisfy browser autoplay policies.
   */
  autoPlay?: boolean;
  /** Loop the video continuously (only applies when `mediaType="video"`). */
  loop?: boolean;
  /**
   * Show native video player controls (only applies when `mediaType="video"`, default: `true`).
   * Set to `false` for a silent autoplay background video — the overlay will fill the entire cell.
   */
  videoControls?: boolean;
}

export type HeroMosaicOverflowMode = 'marquee' | 'scroll';

/** Props shared by every Hero layout component. */
export interface IHeroLayoutProps {
  /** Items to render in this layout. */
  items: IHeroItem[];
  /** Total container height, or per-cell height for grid/filmstrip. Accepts a CSS string or a number (px). */
  height: string | number;
  /** Full Hero props forwarded from the root Hero component. */
  heroProps: IHeroProps;
  /** Measured width of the Hero container in pixels (from ResizeObserver). */
  containerWidth: number;
  /**
   * Controls how overflow items are shown on the right side of the mosaic layout.
   * Only relevant when `layout="mosaic"` and `items.length > 5`.
   */
  mosaicOverflowMode?: HeroMosaicOverflowMode;
}

export type HeroRotationMode = 'interval' | 'refresh';

export interface IHeroRotation {
  /**
   * How items are rotated when the pool has more items than the layout displays:
   * - `'interval'` — rotate automatically every `intervalMs` milliseconds.
   * - `'refresh'`  — pick a random starting position once on each component mount.
   */
  mode: HeroRotationMode;
  /**
   * Milliseconds between automatic rotations (only used when `mode='interval'`).
   * Default: `5000` (5 seconds).
   */
  intervalMs?: number;
}

export interface IHeroProps extends IBaseProps {
  /** Collection of hero items to display */
  items: IHeroItem[];
  /** Visual layout variant (default: 'fullscreen') */
  layout?: HeroLayout;
  /**
   * **Only applies when `layout="mosaic"`** and `items.length > 5`.
   * Controls how the overflow items are presented on the right side:
   * - `'marquee'` (default): auto-scrolling vertical marquee, pauses on hover.
   * - `'scroll'`: static list the user scrolls manually.
   *
   * Ignored for all other layouts.
   */
  mosaicOverflowMode?: HeroMosaicOverflowMode;
  /**
   * Height applied to each media cell.
   * For 'grid' and 'filmstrip' this is the per-item height;
   * for all other layouts it is the total container height.
   * Accepts any CSS length string or a number (px). (default: '480px')
   */
  height?: string | number;
  /** Border radius applied to each item cell (default: tokens.borderRadiusMedium) */
  borderRadius?: string;
  /**
   * Item rotation settings for `fullscreen`, `split`, and `featured` layouts.
   *
   * When the pool has more items than the layout displays at once
   * (>1 for fullscreen, >2 for split / featured), the visible set cycles through the pool.
   *
   * - `'interval'` — rotates automatically every `intervalMs` ms using `usePolling`.
   * - `'refresh'`  — picks a random starting position on each component mount.
   *
   * Ignored for mosaic, grid, filmstrip, and carousel layouts.
   */
  rotation?: IHeroRotation;
}
