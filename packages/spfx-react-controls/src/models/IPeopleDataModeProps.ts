// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IGraphCloudName } from './IGraphCloudName';
import type { IPeoplePageItems } from './IPeoplePageItems';

/** Data props shared by both hooks/controls (mode selection). */
export interface IPeopleDataModeProps<TCallbacks> {
  /**
   * Explicit SPFx context for automatic (Graph) mode. Falls back to the
   * `SPFxControlsProvider` context when omitted. Ignored in static and
   * custom modes.
   */
  context?: BaseComponentContext;
  /**
   * The Graph cloud the automatic mode targets; restricts
   * continuation-token origin validation to that cloud's host. Defaults
   * to `public`.
   */
  cloud?: IGraphCloudName;
  /** Custom loading callbacks: highest-precedence (custom) mode. */
  loadData?: TCallbacks;
  /**
   * Statically supplied people (static mode). In-memory filtering,
   * sorting and pagination are applied through the shared static helpers.
   */
  people?: IPeoplePageItems[];
}
