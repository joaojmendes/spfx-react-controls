// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/** Imperative handle exposed through `ref` for host-driven refresh. */
export interface IPeopleControlHandle {
  /** Re-runs the active data load (replaces the widget `refresh` action). */
  refresh: () => Promise<void>;
  /** Drops cached data for a person (all persons when omitted). */
  clearCache: (userId?: string) => Promise<void>;
}
