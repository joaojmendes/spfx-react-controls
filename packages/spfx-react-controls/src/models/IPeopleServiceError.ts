// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { PeopleServiceErrorCode } from './PeopleServiceErrorCode';

/**
 * Typed error thrown by people data operations (functional replacement for
 * the former `PeopleServiceError` class — structural, no custom classes).
 *
 * Hooks translate transport-specific failures (Graph client errors, fetch
 * rejections, transport-specific exceptions) into this shape via
 * `createPeopleServiceError` (utils/peopleErrors) so controls can react
 * uniformly, and recognize it with `isPeopleServiceError` (same module),
 * which matches the `PeopleServiceError` identity marker on `Error`
 * instances within the same realm.
 *
 * Expected misses — no photo, no manager, no direct reports — are **not**
 * errors: operations resolve those with `undefined`/empty pages.
 */
export interface IPeopleServiceError extends Error {
  /** Machine-readable classification. */
  readonly code: PeopleServiceErrorCode;
  /** Underlying error, when one was available. */
  readonly cause?: unknown;
  /** Whether retrying the same operation may succeed. */
  readonly retryable: boolean;
}
