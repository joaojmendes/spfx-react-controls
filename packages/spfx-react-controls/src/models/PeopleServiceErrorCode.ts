// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/** Stability codes for typed people-service errors. */
export enum PeopleServiceErrorCode {
  /** No SPFx context was available for the automatic Graph data mode. */
  contextUnavailable = 'context-unavailable',
  /** Calling user lacks permissions for the requested Graph operation. */
  permissionDenied = 'permission-denied',
  /** Throttling (HTTP 429) or transient service busy condition. */
  throttled = 'throttled',
  /** A network-level failure occurred before a valid response. */
  network = 'network',
  /** The operation was given an unusable request. */
  badRequest = 'bad-request',
  /** Catch-all for unmapped failures. */
  unknown = 'unknown',
}
