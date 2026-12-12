// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IPerson } from './IPerson';
import type { TPersonCardActionName } from './TPersonCardActionName';

/**
 * Per-action person-card override map: `false` hides the action, a
 * function replaces it. This is a true type alias (a mapped record, not a
 * record-shaped contract), so it follows the library rule — `T`-prefixed
 * type aliases, `I`-prefixed interfaces.
 */
export type TPersonCardActions = Partial<
  Record<TPersonCardActionName, boolean | ((person: IPerson) => void)>
>;
