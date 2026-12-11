// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/** Stability codes for errors surfaced through `IPeopleDataProvider`. */
export enum PeopleServiceErrorCode {
  /** No SPFx context was available to resolve an automatic provider. */
  contextUnavailable = 'context-unavailable',
  /** Calling user lacks permissions for the requested Graph operation. */
  permissionDenied = 'permission-denied',
  /** Throttling (HTTP 429) or transient service busy condition. */
  throttled = 'throttled',
  /** A network-level failure occurred before a valid response. */
  network = 'network',
  /** The provider was given an unusable request. */
  badRequest = 'bad-request',
  /** Catch-all for unmapped failures. */
  unknown = 'unknown',
}

/**
 * Typed error thrown by people data providers (functional replacement for
 * the former `PeopleServiceError` class — structural, no custom classes).
 *
 * Providers translate transport-specific failures (Graph client errors,
 * fetch rejections, provider-specific exceptions) into this shape via
 * {@link createPeopleServiceError} so controls can react uniformly, and
 * recognize it across bundle realms with {@link isPeopleServiceError}.
 *
 * Expected misses — no photo, no manager, no direct reports — are **not**
 * errors: providers resolve those with `undefined`/empty pages.
 */
export interface PeopleServiceError extends Error {
  /** Machine-readable classification. */
  readonly code: PeopleServiceErrorCode;
  /** Underlying error, when one was available. */
  readonly cause?: unknown;
  /** Whether retrying the same operation may succeed. */
  readonly retryable: boolean;
}

/** Options accepted by {@link createPeopleServiceError}. */
export interface IPeopleServiceErrorOptions {
  cause?: unknown;
  retryable?: boolean;
}

/**
 * Builds a typed people-service error: a real `Error` (so `instanceof
 * Error`, stack traces and `throw` semantics keep working everywhere,
 * including down-level targets) enriched with the structural
 * {@link PeopleServiceError} fields.
 */
export function createPeopleServiceError(
  code: PeopleServiceErrorCode,
  message: string,
  options?: IPeopleServiceErrorOptions,
): PeopleServiceError {
  const error = new Error(message) as PeopleServiceError;
  // name is the cross-realm identity marker for isPeopleServiceError.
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

/** True when `error` structurally qualifies as a `PeopleServiceError` (even across bundle realms). */
export function isPeopleServiceError(error: unknown): error is PeopleServiceError {
  return (
    error instanceof Error &&
    (error as { name?: unknown }).name === 'PeopleServiceError' &&
    (error as { code?: unknown }).code !== undefined
  );
}