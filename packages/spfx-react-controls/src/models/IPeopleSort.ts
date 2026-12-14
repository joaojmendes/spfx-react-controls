// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/** Sort state for directory queries. */
export interface IPeopleSort {
  /** Property name to sort by (validated against the operation's sortable allow-list). */
  column: string;
  /** Sort direction; defaults to ascending on the server side. */
  direction?: 'ascending' | 'descending';
}
