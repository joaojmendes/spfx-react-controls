/**
 * Drop policy for occupied slots (owner decision, 2026-12-23).
 *
 * - "hybrid" (default): moves swap when a single occupant fits inside the
 *   dragged rectangle, otherwise push the occupants down deterministically;
 *   resizes only push down (never swap).
 * - "reject": the MVP policy — drops onto occupied slots revert.
 */
export type IFlexibleLayoutDisplacementMode = "hybrid" | "reject";