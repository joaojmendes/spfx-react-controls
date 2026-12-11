// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { PeopleServiceErrorCode } from '../models/PeopleServiceErrorCode';
import type { IPeopleServiceError } from '../models/IPeopleServiceError';
import { createPeopleServiceError, isPeopleServiceError } from './peopleErrors';

/**
 * Structural subset of the Graph JS SDK error payload — parsed defensively
 * because the exact shape varies across client versions and proxies.
 */
interface IGraphErrorPayload {
  status?: number;
  statusCode?: number;
  code?: string;
  message?: string;
  body?: { error?: { code?: string; message?: string } };
}

/** Graph error codes that mean "the resource does not exist" (miss family). */
const RESOURCE_MISS_CODES: ReadonlySet<string> = new Set([
  'Request_ResourceNotFound',
  'ResourceNotFound',
  'ObjectNotFound',
]);

function extractStatus(error: unknown): number | undefined {
  const payload = error as IGraphErrorPayload | undefined;
  const status = payload?.status ?? payload?.statusCode;
  return typeof status === 'number' ? status : undefined;
}

function extractErrorCode(error: unknown): string | undefined {
  const payload = error as IGraphErrorPayload | undefined;
  return payload?.body?.error?.code ?? payload?.code;
}

/** True for Graph 404s that represent an expected miss (no user, no manager). */
export function isGraphNotFound(error: unknown): boolean {
  const status = extractStatus(error);
  const code = extractErrorCode(error);
  if (status === 404) {
    return true;
  }
  return typeof code === 'string' && RESOURCE_MISS_CODES.has(code);
}

/**
 * Converts an unknown failure from a Graph call into a typed
 * {@link IPeopleServiceError}:
 *
 * - HTTP 401/403 → `permission-denied` (retryable: consent refresh may help)
 * - HTTP 429 → `throttled`
 * - HTTP 400 → `bad-request` (covers Graph rejecting a malformed query)
 * - network rejections (TypeError / transport messages) → `network`
 * - everything else → `unknown`
 */
export function toPeopleServiceError(error: unknown, operation: string): IPeopleServiceError {
  if (isPeopleServiceError(error)) {
    return error; // already classified
  }
  const status = extractStatus(error);
  const code = extractErrorCode(error);
  const detail = describeError(error);

  if (status === 401 || status === 403) {
    return createPeopleServiceError(
      PeopleServiceErrorCode.permissionDenied,
      `Permission denied for Graph operation "${operation}" (${status}). ${detail}`.trim(),
      { cause: error, retryable: true },
    );
  }
  if (status === 429) {
    return createPeopleServiceError(
      PeopleServiceErrorCode.throttled,
      `Microsoft Graph throttled the "${operation}" request. ${detail}`.trim(),
      { cause: error, retryable: true },
    );
  }
  if (status === 400 || (code === 'BadRequest' && status === undefined)) {
    return createPeopleServiceError(
      PeopleServiceErrorCode.badRequest,
      `Microsoft Graph rejected the "${operation}" request as invalid. ${detail}`.trim(),
      { cause: error, retryable: false },
    );
  }
  if (typeof status !== 'number' && (error instanceof TypeError || isNetworkError(error))) {
    return createPeopleServiceError(
      PeopleServiceErrorCode.network,
      `Network failure while calling Microsoft Graph for "${operation}". ${detail}`.trim(),
      { cause: error, retryable: true },
    );
  }
  return createPeopleServiceError(
    PeopleServiceErrorCode.unknown,
    `Unexpected failure during the Graph operation "${operation}". ${detail}`.trim(),
    { cause: error },
  );
}

function isNetworkError(error: unknown): boolean {
  const payload = error as IGraphErrorPayload | undefined;
  const message = payload?.message;
  if (typeof message !== 'string') {
    return false;
  }
  // Fetch/SDK network failures without an HTTP status.
  return /network|failed to fetch|ENOTFOUND|ECONNRESET/i.test(message);
}

function describeError(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  const payload = error as IGraphErrorPayload | undefined;
  return payload?.message ?? (typeof error === 'string' ? error : '');
}