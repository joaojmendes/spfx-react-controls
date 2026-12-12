// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IPerson } from './IPerson';
import type { TPersonCardActionName } from './TPersonCardActionName';

/**
 * Per-action override; `false` hides the action, a function replaces it.
 *
 * Declared as an interface (not a type alias) per the library's naming
 * rule: public contracts are `I`-prefixed interfaces; only generic
 * helpers use `T`-prefixed type aliases.
 */
export interface IPersonCardActions
  extends Partial<Record<TPersonCardActionName, boolean | ((person: IPerson) => void)>> {}
