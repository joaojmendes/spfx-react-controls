// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { PeopleServiceError, PeopleServiceErrorCode } from '../PeopleServiceError';

/** Microsoft Graph hosts accepted as `@odata.nextLink` origins. */
const TRUSTED_GRAPH_HOSTS = new Set(['graph.microsoft.com', 'graph.microsoft.us']);

/**
 * Continuation paths this validator allows, relative to the Graph v1.0
 * root: `{me|users/{id}}/directReports`. Anything else (messages, delta,
 * unrelated collections) is rejected as an invalid continuation token.
 */
const ALLOWED_CONTINUATION_PATH = /^\/(me|users\/[^/]+)\/directReports$/;

/**
 * Converts a Graph `@odata.nextLink` continuation URL into a path the
 * {@link IGraphGetRequest} seam can consume (relative to the v1.0 root).
 *
 * Rejects anything that is not an exact, port- and credential-free
 * `https` URL on an allow-listed Graph host pointing at the v1.0
 * `directReports` collection, so a tampered continuation token can never
 * redirect a request to an untrusted origin or an unrelated endpoint.
 * Valid continuation query strings (`$skiptoken`, `$top`, …) are
 * preserved verbatim.
 *
 * Malformed/untrusted tokens raise a {@link PeopleServiceErrorCode.badRequest} error.
 */
export function toTrustedGraphPath(nextLink: string): string {
  let parsed: URL;
  try {
    parsed = new URL(nextLink);
  } catch {
    throw new PeopleServiceError(
      PeopleServiceErrorCode.badRequest,
      'Next link is not a valid absolute URL.',
      { retryable: false },
    );
  }

  if (parsed.protocol !== 'https:' || !TRUSTED_GRAPH_HOSTS.has(parsed.hostname)) {
    throw new PeopleServiceError(
      PeopleServiceErrorCode.badRequest,
      `Next link origin "${parsed.host}" is not a trusted Microsoft Graph host.`,
      { retryable: false },
    );
  }

  // Explicit ports and userinfo are never legitimate Graph continuation links.
  if (parsed.port || parsed.username || parsed.password) {
    throw new PeopleServiceError(
      PeopleServiceErrorCode.badRequest,
      'Next link must not contain a port or credentials.',
      { retryable: false },
    );
  }

  // The seam is relative to the v1.0 root; strip the version segment when present.
  const path = parsed.pathname.replace(/^\/v1\.0(?=\/|$)/, '');
  if (!ALLOWED_CONTINUATION_PATH.test(path)) {
    throw new PeopleServiceError(
      PeopleServiceErrorCode.badRequest,
      `Next link path "${path}" is not a v1.0 directReports collection.`,
      { retryable: false },
    );
  }

  // Query parameters are Graph-generated and must round-trip unchanged.
  return `${path}${parsed.search}`;
}