// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IPeopleServiceError } from '../models/IPeopleServiceError';
import { PeopleServiceErrorCode } from '../models/PeopleServiceErrorCode';
import type { IPeopleServiceErrorOptions } from '../models/IPeopleServiceErrorOptions';

/**
 * Builds a typed people-service error: a real `Error` (so `instanceof
 * Error`, stack traces and `throw` semantics keep working everywhere,
 * including down-level targets) enriched with the structural
 * {@link IPeopleServiceError} fields.
 */
export function createPeopleServiceError(
  code: PeopleServiceErrorCode,
  message: string,
  options?: IPeopleServiceErrorOptions,
): IPeopleServiceError {
  const error = new Error(message) as IPeopleServiceError;
  // `name` is the runtime identity marker checked by isPeopleServiceError.
  // It deliberately stays 'PeopleServiceError' (no `I` prefix): it is an
  // observable runtime value, not a TypeScript type name.
  error.name = 'PeopleServiceError';
  Object.defineProperties(error, {
    code: { value: code, enumerable: true },
    cause: { value: options?.cause, enumerable: true, writable: true, configurable: true },
    retryable: {
      value: options?.retryable ?? code === PeopleServiceErrorCode.throttled,
      enumerable: true,
    },
  });
  if (options?.cause instanceof Error && options.cause.stack) {
    error.stack = options.cause.stack;
  }
  return error;
}

/**
 * True when `error` carries the `PeopleServiceError` identity marker
 * (`name` + `code`) on an `Error` instance — including plain `Error`
 * re-created via duck typing within the same JavaScript realm, which lets
 * duplicated copies of this module recognize each other's errors.
 *
 * Note: it uses `instanceof Error`, so it returns `false` for errors
 * originating in a *different* JS realm (separate iframe/vm contexts);
 * those fall through to the `unknown` classification instead.
 */
export function isPeopleServiceError(error: unknown): error is IPeopleServiceError {
  return (
    error instanceof Error &&
    (error as { name?: unknown }).name === 'PeopleServiceError' &&
    (error as { code?: unknown }).code !== undefined
  );
}
