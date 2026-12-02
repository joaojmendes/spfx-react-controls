// Types for SkeletonLoader

export interface Bone {
  /** Left offset as % of root width */
  x: number;
  /** Top offset in px relative to root */
  y: number;
  /** Width as % of root width */
  w: number;
  /** Height in px */
  h: number;
  /** Border radius – px number, '50%' for circles, or CSS string */
  r: number | string;
  /** True if this is a container bone (rendered lighter) */
  c?: boolean;
}

/** Compact bone: [x, y, w, h, r, c?] */
export type CompactBone =
  | [number, number, number, number, number | string]
  | [number, number, number, number, number | string, boolean];

/** Either format – runtime normalises automatically */
export type AnyBone = Bone | CompactBone;

/** Skeleton layout result for a component at a specific width */
export interface SkeletonResult {
  name: string;
  viewportWidth: number;
  width: number;
  height: number;
  bones: Bone[];
}

/** Responsive bones – keyed by min-width breakpoint */
export interface ResponsiveBones {
  breakpoints: Record<number, SkeletonResult>;
}

/** Any registered bone format */
export type RegisteredBones = SkeletonResult | ResponsiveBones;

/** Animation style */
export type AnimationStyle = 'pulse' | 'shimmer' | 'solid' | boolean;

/** Snapshot configuration for DOM extraction */
export interface SnapshotConfig {
  /** Extra leaf tags always treated as atomic bones */
  leafTags?: string[];
  /** Capture rounded-border containers (default true) */
  captureRoundedBorders?: boolean;
  /** Tags to exclude entirely */
  excludeTags?: string[];
  /** CSS selectors to exclude entirely */
  excludeSelectors?: string[];
}

/** Global configuration */
export interface SkeletonLoaderConfig {
  /** Bone fill color (light). Default: Fluent neutralBackground4 */
  color?: string;
  /** Bone fill color (dark mode) */
  darkColor?: string;
  /** Animation style (default: 'pulse') */
  animate?: AnimationStyle;
  /** Stagger delay between bones in ms (default: false, true = 80) */
  stagger?: number | boolean;
  /** Fade transition in ms when loading ends (default: false, true = 300) */
  transition?: number | boolean;
  /** CSS class applied to each bone */
  boneClass?: string;
  /** Shimmer highlight color (light) */
  shimmerColor?: string;
  /** Shimmer highlight color (dark) */
  darkShimmerColor?: string;
  /** Animation duration CSS string, e.g. '2s' */
  speed?: string;
  /** Shimmer gradient angle in degrees (default: 110) */
  shimmerAngle?: number;
}

/** Props for <SkeletonLoader> */
export interface ISkeletonLoaderProps {
  /** When true show skeleton; when false show children */
  loading: boolean;
  /** Your component */
  children: React.ReactNode;
  /** Name for registry lookup / CLI capture */
  name?: string;
  /** Pre-generated bones (single or responsive) */
  initialBones?: SkeletonResult | ResponsiveBones;
  /** Bone fill color (overrides config & Fluent token) */
  color?: string;
  /** Dark mode bone fill color */
  darkColor?: string;
  /** Animation style */
  animate?: AnimationStyle;
  /** Stagger delay (ms). true = 80ms */
  stagger?: number | boolean;
  /** Fade-out transition (ms). true = 300ms */
  transition?: number | boolean;
  /** CSS class for each bone element */
  boneClass?: string;
  /** Additional className for container */
  className?: string;
  /** Inline styles for container */
  style?: React.CSSProperties;
  /** Fallback when loading but no bones available */
  fallback?: React.ReactNode;
  /** Mock content for build-time capture */
  fixture?: React.ReactNode;
  /** Controls how the CLI extracts bones */
  snapshotConfig?: SnapshotConfig;
}
