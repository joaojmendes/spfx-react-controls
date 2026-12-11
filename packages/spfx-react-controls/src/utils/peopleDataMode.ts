// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IPeopleDataMode } from '../models/IPeopleDataMode';
import type { IPeopleDataModeProps } from '../models/IPeopleDataModeProps';

/**
 * Resolves the active data mode from flat props, applying the documented
 * precedence: `custom` (loadData callbacks) > `static` (people array) >
 * `automatic` (Graph). Pure and shared by both hooks and the contract tests.
 */
export function resolvePeopleDataMode(
  props: IPeopleDataModeProps<unknown>,
): IPeopleDataMode {
  if (props.loadData) {
    return 'custom';
  }
  if (Array.isArray(props.people)) {
    return 'static';
  }
  return 'automatic';
}
