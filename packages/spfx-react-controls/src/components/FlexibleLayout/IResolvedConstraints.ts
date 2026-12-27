/**
 * Effective span limits for one item, given grid columns and its constraints.
 * Produced by `resolveConstraints`; consumed by the layout engine and, in
 * later phases, the interaction hooks.
 */
export interface IResolvedConstraints {
  minWidth: number;
  maxWidth: number;
  minHeight: number;
  maxHeight: number;
  movable: boolean;
  resizable: boolean;
}