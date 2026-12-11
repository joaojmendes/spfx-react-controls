// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IMyTeamProps } from '../components/myTeam/IMyTeamProps';
import type { ITeamMember } from '../components/myTeam/ITeamMember';

/**
 * PROPOSED non-breaking extension of `IMyTeamProps`.
 *
 * Today `MyTeam` accepts a single `manager` rendered above the focal user.
 * The source `OrganizationChartWidget` rendered the full manager chain
 * (`expand=manager($levels=max)`). This extension adds an optional
 * `managerChain` while preserving the existing `manager` property and its
 * semantics completely:
 *
 * - `manager` keeps its current meaning and rendering slot (immediate
 *   manager with hierarchy connector).
 * - `managerChain` renders the chain ABOVE the focal user, top-down
 *   (most senior first), and MUST EXCLUDE the immediate manager when that
 *   person is already provided via `manager` (the implementation drops
 *   duplicates by `id` as well).
 * - When both are omitted, rendering is unchanged; when only `managerChain`
 *   is supplied, the last element is treated as the immediate manager if
 *   `manager` is absent (documented convenience, non-breaking).
 *
 * The actual `IMyTeamProps` change lands with the UI phase; this contract
 * freezes the shape for review first.
 */
export interface IProposedMyTeamChainProps {
  /** Full manager chain rendered above the focal user, most senior first. */
  managerChain?: ITeamMember[];
  /** Additional class applied to the manager-chain region. */
  managerChainClassName?: string;
  /** Hide the connector visuals between chain members. */
  managerChainCompact?: boolean;
}

/**
 * Shape of `IMyTeamProps` after the proposed extension — used in type tests
 * to verify composition without touching the shipped component.
 */
export type IMyTeamPropsWithChain = IMyTeamProps & IProposedMyTeamChainProps;