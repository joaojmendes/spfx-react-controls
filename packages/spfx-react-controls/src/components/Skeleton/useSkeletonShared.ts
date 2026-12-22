// Shared utilities hook for SkeletonLoader
import { useMemo } from 'react';
import { tokens } from '@fluentui/react-components';
import type {
  AnyBone,
  Bone,
  RegisteredBones,
  SkeletonResult,
  SkeletonLoaderConfig,
} from './ISkeletonLoaderProps';
import { snapshotBones } from './useSkeletonExtract';

// Constants

const SHIMMER = {
  angle: 110,
  start: 25,
  end: 75,
  speed: '1.8s',
} as const;

const PULSE = {
  speed: '1.5s',
} as const;

// Fluent theme tokens via the tokens object — never direct Fluent CSS
// variable references (architecture standard).
const DEFAULTS = {
  bone: tokens.colorNeutralStencil1,
  shimmerHighlight: tokens.colorNeutralStencil2,
} as const;

// Registry

const bonesRegistry = new Map<string, RegisteredBones>();

export const registerBones = (
  map: Record<string, RegisteredBones>,
): void => {
  for (const [name, bones] of Object.entries(map)) {
    bonesRegistry.set(name, bones);
  }
};

const getRegisteredBones = (
  name: string,
): RegisteredBones | undefined => bonesRegistry.get(name);

// Build mode

export const ensureBuildSnapshotHook = (): void => {
  if (
    typeof window !== 'undefined' &&
    (window as unknown as Record<string, unknown>).__SKELETON_BUILD
  ) {
    (window as unknown as Record<string, unknown>).__SKELETON_SNAPSHOT = snapshotBones;
  }
};

const isBuildMode = (): boolean =>
  typeof window !== 'undefined' &&
  (window as unknown as Record<string, unknown>).__SKELETON_BUILD === true;

// Responsive resolution

const resolveResponsive = (
  bones: RegisteredBones,
  width: number,
): SkeletonResult | null => {
  if (!('breakpoints' in bones)) return bones;
  const bps = Object.keys(bones.breakpoints)
    .map(Number)
    .sort((a, b) => a - b);
  if (bps.length === 0) return null;
  const match = [...bps].reverse().find((bp) => width >= bp) ?? bps[0];
  return bones.breakpoints[match] ?? null;
};

// Bone normalization

const normalizeBone = (b: AnyBone): Bone => {
  if (Array.isArray(b)) {
    return {
      x: b[0],
      y: b[1],
      w: b[2],
      h: b[3],
      r: b[4],
      c: b[5] || undefined,
    };
  }
  return b;
};

// Global config

let globalConfig: SkeletonLoaderConfig = {};

export const configureSkeletonLoader = (
  config: SkeletonLoaderConfig,
): void => {
  globalConfig = { ...globalConfig, ...config };
};

const getGlobalConfig = (): SkeletonLoaderConfig => globalConfig;

// Hook

export const useSkeletonShared = () =>
  useMemo(
    () => ({
      SHIMMER,
      PULSE,
      DEFAULTS,
      getRegisteredBones,
      isBuildMode,
      normalizeBone,
      resolveResponsive,
      getGlobalConfig,
    }),
    [],
  );
