// SkeletonLoader

import React, {
  useRef,
  useState,
  useEffect,
  useLayoutEffect,
  useMemo,
  useCallback,
} from 'react';
import { mergeClasses } from '@fluentui/react-components';
import type { ISkeletonLoaderProps, AnyBone } from './ISkeletonLoaderProps';
import { ensureBuildSnapshotHook, useSkeletonShared } from './useSkeletonShared';
import { useSkeletonExtract } from './useSkeletonExtract';
import {
  useSkeletonLoaderStyles,
  bonesContainerStyle,
  pulseKf,
  shimmerKf,
  fadeInKf,
} from './useSkeletonLoaderStyles';
import { useCommonStrings } from '../../hooks/useLocalizationStrings';
import { useSPFxTheme } from '../../spfx/useSPFxTheme';

ensureBuildSnapshotHook();

// Component

export const SkeletonLoader: React.FC<ISkeletonLoaderProps> = ({
  loading,
  children,
  name,
  initialBones,
  color,
  darkColor,
  animate,
  stagger = false,
  transition = false,
  boneClass,
  className,
  style,
  fallback,
  fixture,
  snapshotConfig,
}) => {
  const styles = useSkeletonLoaderStyles();
  const commonStrings = useCommonStrings();
  const {
    DEFAULTS,
    SHIMMER,
    PULSE,
    getRegisteredBones,
    isBuildMode,
    normalizeBone,
    resolveResponsive,
    getGlobalConfig,
  } = useSkeletonShared();
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);

  const isDark = useSPFxTheme()?.isDarkTheme ?? false;
  const cfg = getGlobalConfig();

  // Colors
  const userLight = color ?? cfg.color;
  const userDark = darkColor ?? cfg.darkColor;
  const hasCustomColors = !!(userLight || userDark);
  const resolvedColor = hasCustomColors
    ? (isDark ? (userDark ?? userLight!) : (userLight ?? DEFAULTS.bone))
    : DEFAULTS.bone;

  const rawAnimate = animate ?? cfg.animate ?? 'pulse';
  const animationStyle: 'pulse' | 'shimmer' | 'solid' =
    rawAnimate === true
      ? 'pulse'
      : rawAnimate === false
        ? 'solid'
        : rawAnimate;

  // Observe container size
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      setContainerWidth(Math.round(rect?.width ?? 0));
      if (rect && rect.height > 0)
        setContainerHeight(Math.round(rect.height));
    });
    ro.observe(el);
    const rect = el.getBoundingClientRect();
    setContainerWidth(Math.round(rect.width));
    if (rect.height > 0) setContainerHeight(Math.round(rect.height));
    return () => ro.disconnect();
  }, []);

  // Build mode data attrs
  const dataAttrs = useMemo(() => {
    const attrs: Record<string, string> = {};
    if (name) {
      attrs['data-skeleton'] = name;
      if (snapshotConfig)
        attrs['data-skeleton-config'] = JSON.stringify(snapshotConfig);
    }
    return attrs;
  }, [name, snapshotConfig]);

  // Resolve bones (all hooks must be called before any early return)
  const [mounted, setMounted] = useState(false);
  useLayoutEffect(() => {
    setMounted(true);
  }, []);

  const effectiveBones =
    initialBones ?? (name ? getRegisteredBones(name) : undefined);
  const viewportWidth =
    mounted && typeof window !== 'undefined' ? window.innerWidth : 0;
  const resolveWidth = containerWidth > 0 ? containerWidth : viewportWidth;
  const activeBones =
    effectiveBones && resolveWidth > 0
      ? resolveResponsive(effectiveBones, resolveWidth)
      : null;

  // Auto-snapshot via hook
  const autoSnapshotted = useSkeletonExtract(
    containerRef,
    loading,
    activeBones,
    name,
    snapshotConfig,
  );

  const displayBones = activeBones ?? autoSnapshotted;

  // Stagger & transition (memoized)
  const staggerMs = useMemo(() => {
    const v = stagger ?? cfg.stagger;
    return v === true ? 80 : v === false || !v ? 0 : v;
  }, [stagger, cfg.stagger]);

  const transitionMs = useMemo(() => {
    const v = transition ?? cfg.transition;
    return v === true ? 300 : v === false || !v ? 0 : v;
  }, [transition, cfg.transition]);

  const [transitioning, setTransitioning] = useState(false);
  const prevLoadingRef = useRef(loading);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  useEffect(() => {
    if (prevLoadingRef.current && !loading && transitionMs > 0 && displayBones) {
      if (transitionTimerRef.current)
        clearTimeout(transitionTimerRef.current);
      setTransitioning(true);
      transitionTimerRef.current = setTimeout(() => {
        setTransitioning(false);
        transitionTimerRef.current = null;
      }, transitionMs);
    }
    prevLoadingRef.current = loading;
    return () => {
      if (transitionTimerRef.current)
        clearTimeout(transitionTimerRef.current);
    };
  }, [loading, transitionMs, displayBones]);

  const showSkeleton = (loading || transitioning) && displayBones;
  const showFallback = loading && !displayBones && !transitioning;

  // Scale to container
  const effectiveHeight =
    containerHeight > 0 ? containerHeight : (displayBones?.height ?? 0);
  const capturedHeight = displayBones?.height ?? 0;
  const scaleY =
    effectiveHeight > 0 && capturedHeight > 0
      ? effectiveHeight / capturedHeight
      : 1;

  // Pre-normalize and filter bones once
  const normalizedBones = useMemo(() => {
    if (!displayBones) return [];
    return (displayBones.bones as AnyBone[])
      .map(normalizeBone)
      .filter((b) => !b.c);
  }, [displayBones]);

  // Build bone styles
  const getBoneStyle = useCallback(
    (b: ReturnType<typeof normalizeBone>, i: number): React.CSSProperties => {
      const capturedPxW = (b.w / 100) * (displayBones?.width ?? 0);
      const isCircle = b.r === '50%' && Math.abs(capturedPxW - b.h) < 4;
      const BONE_INSET = isCircle ? 0 : 2;
      const scaledH = b.h * scaleY;
      const insetH = Math.max(scaledH - BONE_INSET * 2, 2);

      const s: React.CSSProperties = {
        position: 'absolute',
        left: `${b.x}%`,
        top: b.y * scaleY + BONE_INSET,
        width: isCircle ? b.h * scaleY : `${b.w}%`,
        height: insetH,
        borderRadius: typeof b.r === 'string' ? b.r : `${b.r}px`,
      };

      const effectiveSpeed = cfg.speed;

      if (animationStyle === 'shimmer') {
        const shimmerHighlight = hasCustomColors
          ? (isDark
              ? (cfg.darkShimmerColor ?? DEFAULTS.shimmerHighlight)
              : (cfg.shimmerColor ?? DEFAULTS.shimmerHighlight))
          : DEFAULTS.shimmerHighlight;
        const angle = cfg.shimmerAngle ?? SHIMMER.angle;
        s.backgroundImage = `linear-gradient(${angle}deg, ${resolvedColor} ${SHIMMER.start}%, ${shimmerHighlight} 50%, ${resolvedColor} ${SHIMMER.end}%)`;
        s.backgroundSize = '200% 100%';
        s.animation = `${shimmerKf} ${effectiveSpeed ?? SHIMMER.speed} linear infinite`;
      } else {
        s.backgroundColor = resolvedColor;
        if (animationStyle === 'pulse') {
          s.animation = `${pulseKf} ${effectiveSpeed ?? PULSE.speed} ease-in-out infinite`;
        }
      }

      if (staggerMs > 0) {
        s.opacity = 0;
        const base = s.animation ? `${s.animation}, ` : '';
        s.animation = `${base}${fadeInKf} 0.3s ease-out ${i * staggerMs}ms forwards`;
      }

      return s;
    },
    [displayBones, scaleY, animationStyle, resolvedColor, hasCustomColors, isDark, cfg, staggerMs],
  );

  // Build mode early return (after all hooks)
  if (isBuildMode()) {
    return (
      <div
        ref={containerRef}
        className={mergeClasses(styles.container, className)}
        style={style}
        {...dataAttrs}
      >
        <div>{fixture ?? children}</div>
      </div>
    );
  }

  // Render
  const ariaProps = loading
    ? { 'aria-busy': 'true' as const, 'aria-label': commonStrings.loadingContent }
    : {};
  return (
    <div
      ref={containerRef}
      className={mergeClasses(styles.container, className)}
      style={style}
      role="status"
      {...ariaProps}
      {...dataAttrs}
    >
      <div
        data-skeleton-content="true"
        className={showSkeleton ? styles.hiddenContent : undefined}
      >
        {children}
      </div>

      {showFallback && fallback && (
        <div className={styles.fallbackOverlay}>{fallback}</div>
      )}

      {showSkeleton && (
        <div
          data-skeleton-overlay="true"
          className={styles.overlay}
          aria-hidden="true"
          style={{
            opacity: transitioning ? 0 : 1,
            transition:
              transitionMs > 0
                ? `opacity ${transitionMs}ms ease-out`
                : undefined,
          }}
        >
          <div style={bonesContainerStyle}>
            {normalizedBones.map((b, i) => (
              <div
                key={i}
                data-skeleton-bone="true"
                className={boneClass ?? cfg.boneClass}
                style={getBoneStyle(b, i)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
