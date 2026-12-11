// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import {
  PeopleServiceErrorCode,
  createPeopleServiceError,
} from '../../../people/PeopleServiceError';
import type { PeopleServiceError } from '../../../people/PeopleServiceError';

/** Deployed Microsoft Graph cloud endpoints. */
export type GraphCloudName =
  | 'public'
  | 'usGovernment'
  | 'german'
  | 'operatedBy21Vianet';

/** Default Graph host per supported cloud. */
const GRAPH_CLOUD_HOSTS: Record<GraphCloudName, string> = {
  public: 'graph.microsoft.com',
  usGovernment: 'graph.microsoft.us',
  german: 'graph.microsoft.de',
  operatedBy21Vianet: 'microsoftgraph.chinacloudapi.cn',
};

/**
 * Hosts trusted when no explicit cloud/host configuration is supplied.
 * Defaults to the public cloud only; sovereign clouds must be opted into
 * via {@link IGraphContinuationValidation.cloud} / `.hosts`.
 */
const DEFAULT_TRUSTED_HOSTS: readonly string[] = [GRAPH_CLOUD_HOSTS.public];

export interface IGraphContinuationValidation {
  /**
   * The subject the continuation belongs to, used to reject cross-user
   * token reuse. Either `'me'` or `users/{id}` (both percent-decoded).
   */
  expectedUserKey?: string;
  /** Restrict validation to the hosts of this cloud. */
  cloud?: GraphCloudName;
  /** Extra/override trusted hosts (e.g. sovereign clouds or tests). */
  hosts?: readonly string[];
  /**
   * Which Graph collection the continuation may target. Defaults to
   * `'directReports'` (the historical scope); directory listing passes
   * `'users'`. Scoping prevents a token issued for one operation from
   * being replayed into another.
   */
  collection?: GraphCollectionScope;
}

/** Continuation collections the validator accepts, per request. */
export type GraphCollectionScope = 'directReports' | 'users';

/** Subject key for the signed-in user requests (`getDirectReports()` with no id). */
const ME = 'me';

/**
 * Continuation paths this validator allows, relative to the Graph v1.0
 * root, scoped per request via
 * {@link IGraphContinuationValidation.collection}:
 * - `'directReports'` (default): `{me|users/{id}}/directReports`.
 * - `'users'`: the paged `/users` directory collection.
 * Anything else (messages, delta, unrelated collections, or a path from
 * the other scope) is rejected as an invalid continuation token.
 */
const DIRECT_REPORTS_PATH = /^\/(me|users\/[^/]+)\/directReports$/;
const USERS_DIRECTORY_PATH = /^\/users$/;

function isAllowedContinuationPath(
  path: string,
  collection: GraphCollectionScope = 'directReports',
): boolean {
  return collection === 'users'
    ? USERS_DIRECTORY_PATH.test(path)
    : DIRECT_REPORTS_PATH.test(path);
}

const V10_PREFIX = /^\/v1\.0(?=\/|$)/;

/**
 * Converts a Graph `@odata.nextLink` continuation URL into a path the
 * {@link IGraphGetRequest} seam can consume (relative to the v1.0 root).
 *
 * Validation pipeline (each rejection raises a non-retryable
 * {@link PeopleServiceErrorCode.badRequest} error):
 * 1. Must parse as an absolute `https` URL.
 * 2. Origin must be a configured trusted host (see
 *    {@link IGraphContinuationValidation.cloud} / `.hosts`; defaults to
 *    all supported Graph clouds).
 * 3. No explicit port and no credentials.
 * 4. Path must explicitly start with `/v1.0/` and match the collection
 *    scope (default `directReports`): `{me|users/{id}}/directReports`, or
 *    `/users` when `collection: 'users'`.
 * 5. When `expectedUserKey` is supplied, the token's subject must match
 *    it. A `me`-subject token is accepted only for `me` requests: Graph
 *    legitimately normalizes current-user links to `/me/...`, so it is a
 *    safe continuation for a no-user (self) call, but replaying it into
 *    an explicit user request could silently return the caller's data.
 *
 * Valid continuation query strings (`$skiptoken`, `$top`, …) are
 * preserved verbatim.
 */
export function toTrustedGraphPath(
  nextLink: string,
  validation?: IGraphContinuationValidation,
): string {
  let parsed: URL;
  try {
    parsed = new URL(nextLink);
  } catch {
    throw badRequest('Next link is not a valid absolute URL.');
  }

  if (!isTrustedHost(parsed, validation)) {
    throw badRequest(
      `Next link origin "${parsed.host}" is not a trusted Microsoft Graph host.`,
    );
  }

  // Explicit ports and userinfo are never legitimate Graph continuation links.
  if (parsed.port || parsed.username || parsed.password) {
    throw badRequest('Next link must not contain a port or credentials.');
  }

  // The seam is relative to the v1.0 root; Graph continuation links must
  // carry the version segment explicitly.
  if (!V10_PREFIX.test(parsed.pathname)) {
    throw badRequest(
      `Next link "${parsed.pathname}" does not target the explicit Graph v1.0 root.`,
    );
  }
  const path = parsed.pathname.replace(V10_PREFIX, '');
  if (!isAllowedContinuationPath(path, validation?.collection)) {
    throw badRequest(
      `Next link path "${path}" is not a v1.0 ${(validation?.collection ?? 'directReports')} continuation path.`,
    );
  }

  assertSameUser(path, validation);

  // Query parameters are Graph-generated and must round-trip unchanged.
  return `${path}${parsed.search}`;
}

/** Normalizes a requested identity to the token subject form (`me` | `users/{id}`). */
export function toUserKey(userId?: string): string {
  const trimmed = userId?.trim();
  if (!trimmed) {
    return ME;
  }
  return encodeURIComponent(trimmed);
}

/**
 * Rejects continuation tokens issued for a different person. `/me`-subject
 * tokens are trusted only for `me` (self) requests: Graph emits them as a
 * legitimate normalization of self links, but they cannot be honored for
 * an explicit (or unverifiable) user request without silently returning
 * the authenticated caller's data.
 */
function assertSameUser(
  path: string,
  validation?: IGraphContinuationValidation,
): void {
  const expected = validation?.expectedUserKey;
  if (!expected) {
    return;
  }
  if (path.startsWith('/me')) {
    if (expected !== ME) {
      throw badRequest(
        'Next link targets the current user (me) and cannot be replayed into a continuation for a different or unverified user.',
      );
    }
    return; // self link for a self request: safe (Graph normalizes to /me)
  }
  const tokenUserId = decodeSafe(subjectSegment(path));
  if (tokenUserId !== decodeSafe(expected)) {
    throw badRequest(
      'Next link belongs to a different user and cannot be reused for this request.',
    );
  }
}

function subjectSegment(path: string): string {
  return path.slice('/users/'.length).split('/')[0];
}

function decodeSafe(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function isTrustedHost(parsed: URL, validation?: IGraphContinuationValidation): boolean {
  if (parsed.protocol !== 'https:') {
    return false;
  }
  const allowed =
    validation?.hosts ??
    (validation?.cloud ? [GRAPH_CLOUD_HOSTS[validation.cloud]] : DEFAULT_TRUSTED_HOSTS);
  return allowed.includes(parsed.hostname);
}

function badRequest(message: string): PeopleServiceError {
  return createPeopleServiceError(PeopleServiceErrorCode.badRequest, message, {
    retryable: false,
  });
}
