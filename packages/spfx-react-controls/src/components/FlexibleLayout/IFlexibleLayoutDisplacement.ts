import type { IFlexibleLayoutGeometry } from "./IFlexibleLayoutGeometry";

/** Strategy that resolved an occupied-target drop. */
export type IFlexibleLayoutDisplacementKind = "swap" | "push" | "blocked";

/**
 * Deterministic outcome of dropping a widget onto an occupied slot (owner
 * policy: hybrid — swap when both widgets fit each other's rectangle,
 * otherwise push the occupants down until everything fits). Produced by the
 * pure engine; consumed by the gesture hook for the preview and the single
 * committed change.
 */
export interface IFlexibleLayoutDisplacement {
  kind: IFlexibleLayoutDisplacementKind;
  /** New geometries to commit: the dragged item plus every displaced item. */
  changes: Array<{ id: string; geometry: IFlexibleLayoutGeometry }>;
}