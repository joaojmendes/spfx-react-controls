/**
 * Drop policy for occupied slots (owner decision, 2026-12-23).
 *
 * - "hybrid" (default): swap when a single occupant fits inside the dragged
 *   rectangle, otherwise push the occupants down deterministically.
 * - "reject": the MVP policy — invalid drops onto occupied slots revert.
 */
export type IFlexibleLayoutDisplacementMode = "hybrid" | "reject";