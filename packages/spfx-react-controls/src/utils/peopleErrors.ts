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
  // Validate the classification at the boundary: an unstable/typo'd code
  // would make `isPeopleServiceError` guard against a shape no producer can
  // emit, so reject it eagerly instead of shipping a corrupted marker.
  if (!isPeopleServiceErrorCode(code)) {
    throw new TypeError(
      `createPeopleServiceError requires a valid PeopleServiceErrorCode; received ${JSON.stringify(code)}.`,
    );
  }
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
  // Preserve meaningful stacks: keep the factory call-site stack (where the
  // typed error was raised — the frame developers need) and append the
  // cause's stack below it when one exists, so neither frame is lost.
  if (options?.cause instanceof Error && options.cause.stack) {
    error.stack = `${error.stack ?? `${error.name}: ${error.message}`}\nCaused by: ${options.cause.stack}`;
  }
  return error;
}

const PEOPLE_SERVICE_ERROR_CODES: ReadonlySet<string> = new Set(
  Object.values(PeopleServiceErrorCode),
);

function isPeopleServiceErrorCode(value: unknown): value is PeopleServiceErrorCode {
  return typeof value === 'string' && PEOPLE_SERVICE_ERROR_CODES.has(value);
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
    isPeopleServiceErrorCode((error as { code?: unknown }).code)
  );
}
