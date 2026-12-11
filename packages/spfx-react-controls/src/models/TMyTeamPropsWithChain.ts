// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IMyTeamProps } from '../components/myTeam/IMyTeamProps';
import type { IProposedMyTeamChainProps } from './IProposedMyTeamChainProps';

/**
 * Shape of `IMyTeamProps` after the proposed extension — used in type tests
 * to verify composition without touching the shipped component.
 */
export type TMyTeamPropsWithChain = IMyTeamProps & IProposedMyTeamChainProps;
