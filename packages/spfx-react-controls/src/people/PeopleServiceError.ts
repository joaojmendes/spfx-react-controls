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
 * Typed error thrown by people data providers.
 *
 * Providers translate transport-specific failures (Graph client errors,
 * fetch rejections, provider-specific exceptions) into this error so that
 * controls can react uniformly.
 *
 * Expected misses — no photo, no manager, no direct reports — are **not**
 * errors: providers resolve those with `undefined`/empty pages.
 */
export class PeopleServiceError extends Error {
  /** Machine-readable classification. */
  readonly code: PeopleServiceErrorCode;
  /** Underlying error, when one was available. */
  readonly cause?: unknown;
  /** Whether retrying the same operation may succeed. */
  readonly retryable: boolean;

  constructor(
    code: PeopleServiceErrorCode,
    message: string,
    options?: { cause?: unknown; retryable?: boolean },
  ) {
    super(message);
    this.name = 'PeopleServiceError';
    this.code = code;
    this.cause = options?.cause;
    this.retryable = options?.retryable ?? code === PeopleServiceErrorCode.throttled;
    // Keeps `instanceof` working when the class is down-level compiled.
    Object.setPrototypeOf(this, PeopleServiceError.prototype);
    if (options?.cause instanceof Error && options.cause.stack) {
      this.stack = options.cause.stack;
    }
  }
}

/** True when `error` is a `PeopleServiceError` (even across bundle realms). */
export function isPeopleServiceError(error: unknown): error is PeopleServiceError {
  return (
    error instanceof PeopleServiceError ||
    (typeof error === 'object' &&
      error !== null &&
      (error as { name?: unknown }).name === 'PeopleServiceError' &&
      (error as { code?: unknown }).code !== undefined)
  );
}