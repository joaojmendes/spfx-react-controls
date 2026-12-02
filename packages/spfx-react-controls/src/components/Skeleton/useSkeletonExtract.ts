// Skeleton DOM extraction hook + utility
import { useState, useEffect } from 'react';
import type { Bone, SkeletonResult, SnapshotConfig } from './ISkeletonLoaderProps';

const DEFAULT_LEAF_TAGS = new Set([
  'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'td', 'th',
]);

// Border radius parsing
const parseBorderRadius = (
  style: CSSStyleDeclaration,
  el?: Element,
): number | string | undefined => {
  const tl = parseFloat(style.borderTopLeftRadius) || 0;
  const tr = parseFloat(style.borderTopRightRadius) || 0;
  const br = parseFloat(style.borderBottomRightRadius) || 0;
  const bl = parseFloat(style.borderBottomLeftRadius) || 0;

  if (tl === 0 && tr === 0 && br === 0 && bl === 0) return undefined;

  const isSquarish = el
    ? (() => {
        const rect = el.getBoundingClientRect();
        return (
          rect.width > 0 &&
          rect.height > 0 &&
          Math.abs(rect.width - rect.height) < 4
        );
      })()
    : false;

  const raw = style.borderRadius;
  if (raw === '50%') return '50%';

  const maxCorner = Math.max(tl, tr, br, bl);
  if (maxCorner > 9998) return isSquarish ? '50%' : 9999;

  if (tl === tr && tr === br && br === bl) return tl !== 8 ? tl : undefined;

  return `${tl}px ${tr}px ${br}px ${bl}px`;
};

// Snapshot visible leaf elements as skeleton bones
export const snapshotBones = (
  el: Element,
  name: string = 'component',
  config?: SnapshotConfig,
): SkeletonResult => {
  const rootRect = el.getBoundingClientRect();
  const bones: Bone[] = [];

  const leafTags = config?.leafTags
    ? new Set([...DEFAULT_LEAF_TAGS, ...config.leafTags])
    : DEFAULT_LEAF_TAGS;
  const captureRoundedBorders = config?.captureRoundedBorders ?? true;
  const excludeTags = config?.excludeTags ? new Set(config.excludeTags) : null;
  const excludeSelectors = config?.excludeSelectors ?? null;

  const walk = (node: Element): void => {
    const style = getComputedStyle(node);
    if (
      style.display === 'none' ||
      style.visibility === 'hidden' ||
      style.opacity === '0'
    )
      return;

    const tag = node.tagName.toLowerCase();

    // Exclusions
    if (excludeTags?.has(tag)) return;
    if (excludeSelectors?.some((sel) => node.matches(sel))) return;

    const children = [...node.children].filter((child) => {
      const cs = getComputedStyle(child);
      return (
        cs.display !== 'none' &&
        cs.visibility !== 'hidden' &&
        cs.opacity !== '0'
      );
    });

    const isMedia =
      tag === 'img' || tag === 'svg' || tag === 'video' || tag === 'canvas';
    const isFormEl =
      tag === 'input' ||
      tag === 'button' ||
      tag === 'textarea' ||
      tag === 'select';
    const isLeaf =
      children.length === 0 || isMedia || isFormEl || leafTags.has(tag);

    // Container visual surface detection
    const bg = style.backgroundColor;
    const hasBg = bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent';
    const hasBgImage = style.backgroundImage !== 'none';
    const borderTopWidth = parseFloat(style.borderTopWidth) || 0;
    const hasBorder =
      captureRoundedBorders &&
      borderTopWidth > 0 &&
      style.borderTopColor !== 'rgba(0, 0, 0, 0)' &&
      style.borderTopColor !== 'transparent';
    const hasBorderRadius =
      (parseFloat(style.borderTopLeftRadius) || 0) > 0;
    const hasVisualSurface =
      hasBg || hasBgImage || (hasBorder && hasBorderRadius);

    const isTableNode =
      tag === 'tr' ||
      tag === 'td' ||
      tag === 'th' ||
      tag === 'thead' ||
      tag === 'tbody' ||
      tag === 'table';

    if (isLeaf) {
      const rect = node.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      const isSquarish =
        isMedia &&
        rect.width > 0 &&
        rect.height > 0 &&
        Math.abs(rect.width - rect.height) < 4;
      const br = isTableNode
        ? 0
        : isSquarish
          ? '50%'
          : (parseBorderRadius(style, node) ?? 8);
      const rw = rootRect.width;
      bones.push({
        x: rw > 0 ? +((rect.left - rootRect.left) / rw * 100).toFixed(4) : 0,
        y: Math.round(rect.top - rootRect.top),
        w: rw > 0 ? +(rect.width / rw * 100).toFixed(4) : 0,
        h: Math.round(rect.height),
        r: br,
      });
      return;
    }

    // Container with visual surface — emit lighter bone, then recurse
    if (hasVisualSurface) {
      const rect = node.getBoundingClientRect();
      if (rect.width >= 1 && rect.height >= 1) {
        const br = isTableNode
          ? 0
          : (parseBorderRadius(style, node) ?? 8);
        const rw = rootRect.width;
        bones.push({
          x: rw > 0 ? +((rect.left - rootRect.left) / rw * 100).toFixed(4) : 0,
          y: Math.round(rect.top - rootRect.top),
          w: rw > 0 ? +(rect.width / rw * 100).toFixed(4) : 0,
          h: Math.round(rect.height),
          r: br,
          c: true,
        });
      }
    }

    for (const child of children) {
      walk(child);
    }
  };

  // Walk children of root (don't snapshot root itself)
  for (const child of el.children) {
    walk(child);
  }

  return {
    name,
    viewportWidth: Math.round(rootRect.width),
    width: Math.round(rootRect.width),
    height: Math.round(rootRect.height),
    bones,
  };
};

// Hook — auto-snapshot DOM content into bones
export const useSkeletonExtract = (
  containerRef: React.RefObject<HTMLDivElement | null>,
  loading: boolean,
  activeBones: SkeletonResult | null,
  name?: string,
  snapshotConfig?: SnapshotConfig,
): SkeletonResult | null => {
  const [result, setResult] = useState<SkeletonResult | null>(null);

  useEffect(() => {
    if (!loading || activeBones || result) return;
    const el = containerRef.current;
    if (!el) return;
    const raf = requestAnimationFrame(() => {
      const contentEl = el.querySelector('[data-skeleton-content]');
      if (contentEl && contentEl.children.length > 0) {
        const snap = snapshotBones(contentEl, name ?? 'auto', snapshotConfig);
        if (snap.bones.length > 0) setResult(snap);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [loading, activeBones, result, name, snapshotConfig, containerRef]);

  return result;
};
