// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/** Options accepted by `createPeopleServiceError` (see `utils/peopleErrors`). */
export interface IPeopleServiceErrorOptions {
  cause?: unknown;
  retryable?: boolean;
}
