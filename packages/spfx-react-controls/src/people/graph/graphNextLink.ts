// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { PeopleServiceError, PeopleServiceErrorCode } from '../PeopleServiceError';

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

/** Hosts trusted when no explicit cloud/host configuration is supplied. */
const DEFAULT_TRUSTED_HOSTS: readonly string[] = Object.values(GRAPH_CLOUD_HOSTS);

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
}

/**
 * Continuation paths this validator allows, relative to the Graph v1.0
 * root: `{me|users/{id}}/directReports`. Anything else (messages, delta,
 * unrelated collections) is rejected as an invalid continuation token.
 */
const ALLOWED_CONTINUATION_PATH = /^\/(me|users\/[^/]+)\/directReports$/;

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
 * 4. Path must explicitly start with `/v1.0/` and match
 *    `{me|users/{id}}/directReports` exactly.
 * 5. When `expectedUserKey` is supplied, the token's subject must match
 *    it. A `me`-subject token is additionally accepted for any user:
 *    Graph legitimately normalizes current-user links to `/me/...`, and
 *    such a link can only ever return the caller's own data.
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
  if (!ALLOWED_CONTINUATION_PATH.test(path)) {
    throw badRequest(
      `Next link path "${path}" is not a v1.0 directReports collection.`,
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
    return 'me';
  }
  return encodeURIComponent(trimmed);
}

/**
 * Rejects continuation tokens issued for a different person. `/me`-subject
 * tokens are trusted for any user because Graph emits them only for the
 * authenticated caller (legitimate normalization of self links).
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
    return; // self link: safe for any caller (Graph normalizes to /me)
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
  return new PeopleServiceError(PeopleServiceErrorCode.badRequest, message, {
    retryable: false,
  });
}
