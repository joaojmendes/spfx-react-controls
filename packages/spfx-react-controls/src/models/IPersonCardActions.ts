// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IPerson } from './IPerson';
import type { IPersonCardActionName } from './IPersonCardActionName';

/** Per-action override; `false` hides the action, a function replaces it. */
export type IPersonCardActions = Partial<
  Record<IPersonCardActionName, boolean | ((person: IPerson) => void)>
>;
