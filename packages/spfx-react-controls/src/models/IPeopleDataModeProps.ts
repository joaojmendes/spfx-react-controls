// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.
import type { IPerson } from './IPerson';

import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { TGraphCloudName } from './TGraphCloudName';

/** Data props shared by both hooks/controls (mode selection). */
export interface IPeopleDataModeProps<TCallbacks> {
  /**
   * SPFx context required by automatic (Graph) mode; controls pass it
   * straight to the data hook, which reads the Graph client from it.
   * Ignored in static and custom modes (which need no context).
   */
  context?: BaseComponentContext;
  /**
   * The Graph cloud the automatic mode targets; restricts
   * continuation-token origin validation to that cloud's host. Defaults
   * to `public`.
   */
  cloud?: TGraphCloudName;
  /** Custom loading callbacks: highest-precedence (custom) mode. */
  loadData?: TCallbacks;
  /**
   * Statically supplied people (static mode). In-memory filtering,
   * sorting and pagination are applied through the shared static helpers.
   */
  people?: IPerson[];
}
