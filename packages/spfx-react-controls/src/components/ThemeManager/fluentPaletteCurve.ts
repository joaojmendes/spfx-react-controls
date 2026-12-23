/**
 * Bezier curve-path sampling over a two-segment Lab curve, used by the
 * Fluent palette generator to distribute shades along the curve.
 *
 * Ported from the MIT-licensed microsoft/fluentui Theme Designer
 * (packages/react-components/theme-designer/src/colors/geometry.ts, itself
 * ported from Three.js). https://github.com/microsoft/fluentui — MIT License.
 */

import type { PaletteVector3 } from "./fluentPaletteColorSpace";

/** One quadratic Bezier segment defined by its three control points. */
export type PaletteCurve = {
  points: [PaletteVector3, PaletteVector3, PaletteVector3];
  cacheLengths?: number[];
  cacheArcLengths?: number[];
};

/** An ordered path of Bezier segments. */
export type PaletteCurvePath = {
  curves: PaletteCurve[];
  cacheLengths?: number[];
};

/**
 * A curve path that can additionally encode hue torsion: a rotation of the
 * hue angle as a function of position along the path.
 */
export type PaletteCurvedHelixPath = PaletteCurvePath & {
  torsion?: number;
  torsionT0?: number;
};

const CURVE_RESOLUTION = 128;

const distanceTo = (v1: PaletteVector3, v2: PaletteVector3): number =>
  Math.sqrt(
    Math.pow(v1[0] - v2[0], 2) + Math.pow(v1[1] - v2[1], 2) + Math.pow(v1[2] - v2[2], 2),
  );

const quadraticBezier = (t: number, p0: number, p1: number, p2: number): number => {
  const k = 1 - t;
  return k * k * p0 + 2 * k * t * p1 + t * t * p2;
};

const getPointOnCurve = (curve: PaletteCurve, t: number): PaletteVector3 => {
  const [v0, v1, v2] = curve.points;
  return [
    quadraticBezier(t, v0[0], v1[0], v2[0]),
    quadraticBezier(t, v0[1], v1[1], v2[1]),
    quadraticBezier(t, v0[2], v1[2], v2[2]),
  ];
};

const getCurveLengths = (curve: PaletteCurve, divisions = CURVE_RESOLUTION): number[] => {
  if (curve.cacheArcLengths !== undefined && curve.cacheArcLengths.length === divisions + 1) {
    return curve.cacheArcLengths;
  }
  const cache: number[] = [0];
  let current: PaletteVector3;
  let last = getPointOnCurve(curve, 0);
  let sum = 0;
  for (let p = 1; p <= divisions; p++) {
    current = getPointOnCurve(curve, p / divisions);
    sum += distanceTo(current, last);
    cache.push(sum);
    last = current;
  }
  curve.cacheArcLengths = cache;
  return cache;
};

const getCurveUtoTMapping = (curve: PaletteCurve, u: number): number => {
  const arcLengths = getCurveLengths(curve);
  const il = arcLengths.length;
  const targetArcLength = u * arcLengths[il - 1];

  let low = 0;
  let high = il - 1;
  let i = 0;

  while (low <= high) {
    i = Math.floor(low + (high - low) / 2);
    const comparison = arcLengths[i] - targetArcLength;
    if (comparison < 0) {
      low = i + 1;
    } else if (comparison > 0) {
      high = i - 1;
    } else {
      high = i;
      break;
    }
  }

  i = high;

  if (arcLengths[i] === targetArcLength) {
    return i / (il - 1);
  }

  const lengthBefore = arcLengths[i];
  const segmentLength = arcLengths[i + 1] - lengthBefore;
  const segmentFraction = (targetArcLength - lengthBefore) / segmentLength;
  return (i + segmentFraction) / (il - 1);
};

const getPointOnCurveAt = (curve: PaletteCurve, u: number): PaletteVector3 =>
  getPointOnCurve(curve, getCurveUtoTMapping(curve, u));

const getCurvePathLengths = (curvePath: PaletteCurvePath): number[] => {
  if (
    curvePath.cacheLengths !== undefined &&
    curvePath.cacheLengths.length === curvePath.curves.length
  ) {
    return curvePath.cacheLengths;
  }
  const lengths: number[] = [];
  let sums = 0;
  for (let i = 0; i < curvePath.curves.length; i++) {
    const arcLengths = getCurveLengths(curvePath.curves[i]);
    sums += arcLengths[arcLengths.length - 1];
    lengths.push(sums);
  }
  curvePath.cacheLengths = lengths;
  return lengths;
};

/** Point at normalized position `t` along the whole curve path. */
export const getPointOnCurvePath = (
  curvePath: PaletteCurvePath,
  t: number,
): PaletteVector3 | null => {
  const lengths = getCurvePathLengths(curvePath);
  const d = t * lengths[lengths.length - 1];
  let i = 0;
  while (i < lengths.length) {
    if (lengths[i] >= d) {
      const diff = lengths[i] - d;
      const curve = curvePath.curves[i];
      const arcLengths = getCurveLengths(curve);
      const segmentLength = arcLengths[arcLengths.length - 1];
      const u = segmentLength === 0 ? 0 : 1 - diff / segmentLength;
      return getPointOnCurveAt(curve, u);
    }
    i++;
  }
  return null;
};

/**
 * Densely samples every curve (129 points each, dropping consecutive
 * duplicates) — matches the original Three.js-derived sampler.
 */
export const getPointsOnCurvePath = (
  curvePath: PaletteCurvePath,
  divisions = CURVE_RESOLUTION,
): PaletteVector3[] => {
  const points: PaletteVector3[] = [];
  let last: PaletteVector3 | undefined;
  for (const curve of curvePath.curves) {
    for (let d = 0; d <= divisions; d++) {
      const point = getPointOnCurve(curve, d / divisions);
      if (
        last !== undefined &&
        last[0] === point[0] &&
        last[1] === point[1] &&
        last[2] === point[2]
      ) {
        continue;
      }
      points.push(point);
      last = point;
    }
  }
  return points;
};