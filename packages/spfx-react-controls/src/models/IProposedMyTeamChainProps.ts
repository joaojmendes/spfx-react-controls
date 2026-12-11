// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { ITeamMember } from '../components/myTeam/ITeamMember';

/**
 * PROPOSED non-breaking extension of `IMyTeamProps`.
 *
 * Today `MyTeam` accepts a single `manager` rendered above the focal user.
 * The source `OrganizationChartWidget` rendered the full manager chain
 * (`expand=manager($levels=max)`). This extension adds an optional
 * `managerChain` while preserving the existing `manager` property and its
 * semantics completely.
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
