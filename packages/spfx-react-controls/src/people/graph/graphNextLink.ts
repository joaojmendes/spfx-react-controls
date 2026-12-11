// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { PeopleServiceError, PeopleServiceErrorCode } from '../PeopleServiceError';

/** Microsoft Graph hosts accepted as `@odata.nextLink` origins. */
const TRUSTED_GRAPH_HOSTS = new Set(['graph.microsoft.com', 'graph.microsoft.us']);

/**
 * Converts a Graph `@odata.nextLink` continuation URL into a path the
 * {@link IGraphGetRequest} seam can consume (relative to the v1.0 root).
 *
 * Rejects anything that is not an `https` URL on an allow-listed Graph
 * host, so a tampered continuation token can never redirect a request to
 * an untrusted origin. Malformed/untrusted tokens raise a
 * {@link PeopleServiceErrorCode.badRequest} error.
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

  // The seam is relative to the v1.0 root; strip the version segment when present.
  const path = parsed.pathname.replace(/^\/v1\.0(?=\/|$)/, '');
  const search = parsed.search;
  return `${path}${search}`;
}