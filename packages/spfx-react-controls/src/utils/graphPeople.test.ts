// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildSelectClause, mapGraphUserToPerson } from './GraphPersonMapper';
import { isGraphNotFound, toPeopleServiceError } from './graphErrors';
import { PeopleServiceErrorCode } from '../models/PeopleServiceErrorCode';
import { createPeopleServiceError, isPeopleServiceError } from './peopleErrors';
import { PERSON_COLLECTION_FIELDS } from './personFields';
import type { IPeopleServiceError } from '../models/IPeopleServiceError';
import {
  buildGraphDirectReportsPath,
  buildGraphDirectoryPeoplePath,
  buildGraphSearchExpression,
  clampGraphPageSize,
  clampGraphSearchTop,
  DEFAULT_GRAPH_SEARCH_TOP,
  escapeGraphSearchLiteral,
  extractTopDownManagerChain,
  mapGraphCollectionToPeoplePage,
  MAX_GRAPH_PAGE_SIZE,
  toGraphUserEndpoint,
} from './graphPeople';

function graphError(status: number, code: string, message = 'graph failure'): Error & { status: number; body?: unknown } {
  const error = new Error(message) as Error & { status: number; body?: unknown };
  error.status = status;
  error.body = { error: { code, message } };
  return error;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('buildSelectClause', () => {
  it('never emits detail fields on collection projections', () => {
    // Even if a caller asks for extended on a collection, aboutMe/skills
    // must not leak into $select (Graph rejects them with HTTP 400).
    expect(buildSelectClause('extended', true)).toBe(
      PERSON_COLLECTION_FIELDS.join(','),
    );
  });

  it('includes detail fields only for single-user extended reads', () => {
    const clause = buildSelectClause('extended', false);
    expect(clause).toContain('aboutMe');
    expect(clause).toContain('skills');
  });

  it('base projection is collection-safe for both modes', () => {
    expect(buildSelectClause('base', true)).toBe(PERSON_COLLECTION_FIELDS.join(','));
    expect(buildSelectClause('base', false)).toBe(PERSON_COLLECTION_FIELDS.join(','));
  });
});

describe('mapGraphUserToPerson', () => {
  it('maps core fields and omits absent optionals', () => {
    const person = mapGraphUserToPerson({ id: 'u1', displayName: 'Ana', userPrincipalName: 'ana@contoso.com' });
    // The UPN falls back to `mail` when the directory carries no separate
    // mail address (source-widget parity).
    expect(person).toEqual({
      id: 'u1',
      displayName: 'Ana',
      userPrincipalName: 'ana@contoso.com',
      mail: 'ana@contoso.com',
    });
  });

  it('preserves a real mail over the UPN and applies the photo resolver', () => {
    const person = mapGraphUserToPerson(
      { id: 'u1', displayName: 'Ana', userPrincipalName: 'ana@contoso.com', mail: 'ana.smith@contoso.com' },
      { resolvePhotoUrl: (upn) => `https://contoso.sharepoint.com/_layouts/15/userphoto.aspx?accountname=${upn}` },
    );
    expect(person?.mail).toBe('ana.smith@contoso.com');
    expect(person?.photoUrl).toBe(
      'https://contoso.sharepoint.com/_layouts/15/userphoto.aspx?accountname=ana@contoso.com',
    );
  });

  it('preserves managerId and detail fields when present', () => {
    const person = mapGraphUserToPerson({
      id: 'u1',
      managerId: 'manager-1',
      aboutMe: 'bio',
      skills: ['react'],
      businessPhones: ['+351111'],
    });
    expect(person?.managerId).toBe('manager-1');
    expect(person?.aboutMe).toBe('bio');
    expect(person?.skills).toEqual(['react']);
  });

  it('returns undefined for payloads without id (contract requires id)', () => {
    expect(mapGraphUserToPerson({ displayName: 'no id' })).toBeUndefined();
    expect(mapGraphUserToPerson(undefined)).toBeUndefined();
  });
});

describe('isGraphNotFound / toPeopleServiceError', () => {
  it('detects 404 by status and by miss codes', () => {
    expect(isGraphNotFound(graphError(404, 'AnyCode'))).toBe(true);
    expect(isGraphNotFound({ code: 'Request_ResourceNotFound' })).toBe(true);
    expect(isGraphNotFound(graphError(500, 'InternalServerError'))).toBe(false);
  });

  it('classifies permission, throttling, bad request, network and unknown', () => {
    expect(toPeopleServiceError(graphError(403, 'Forbidden'), 'getPerson').code).toBe(
      PeopleServiceErrorCode.permissionDenied,
    );
    expect(toPeopleServiceError(graphError(429, 'TooManyRequests'), 'getPerson').retryable).toBe(true);
    expect(toPeopleServiceError(graphError(400, 'BadRequest'), 'getPerson').code).toBe(
      PeopleServiceErrorCode.badRequest,
    );
    expect(toPeopleServiceError(new TypeError('Failed to fetch'), 'getPerson').code).toBe(
      PeopleServiceErrorCode.network,
    );
    expect(toPeopleServiceError('weird', 'getPerson').code).toBe(PeopleServiceErrorCode.unknown);
  });

  it('passes through existing typed errors unchanged and keeps them recognizable', () => {
    const original = createPeopleServiceError(PeopleServiceErrorCode.throttled, 'slow down');
    expect(toPeopleServiceError(original, 'getPerson')).toBe(original);
    expect(isPeopleServiceError(original)).toBe(true);
    expect(isPeopleServiceError(toPeopleServiceError(graphError(401, 'Unauthorized'), 'x'))).toBe(true);
  });
});

describe('Graph path builders', () => {
  it('encodes user ids and defaults to me', () => {
    expect(toGraphUserEndpoint()).toBe('me');
    expect(toGraphUserEndpoint('  ')).toBe('me');
    expect(toGraphUserEndpoint('ana@contoso.com')).toBe('users/ana%40contoso.com');
  });

  it('builds a directReports first page with collection-safe select and count', () => {
    const path = buildGraphDirectReportsPath('u1', { pageSize: 50 });
    expect(path).toMatch(/^\/users\/u1\/directReports\?/);
    expect(path).toContain('$count=true');
    expect(path).toContain('$top=50');
    expect(path).not.toContain('aboutMe');
    expect(path).not.toContain('skills');
  });

  it('reuses continuation tokens only after trust validation', () => {
    // Trusted token: returned as a trusted path instead of a fresh URL.
    const trusted =
      'https://graph.microsoft.com/v1.0/users/u1/directReports?$skiptoken=abc';
    expect(buildGraphDirectReportsPath('u1', { pageToken: trusted })).toBe(
      '/users/u1/directReports?$skiptoken=abc',
    );
    // Untrusted token never reaches the network.
    expect(() =>
      buildGraphDirectReportsPath('u1', {
        pageToken: 'https://evil.example.com/v1.0/users/u1/directReports',
      }),
    ).toThrowError();
  });

  it('compiles free-text directory filters and sorts without OData passthrough', () => {
    const path = buildGraphDirectoryPeoplePath({
      filter: "o'brien",
      sort: { column: 'displayName', direction: 'descending' },
      pageSize: 10,
    });
    const decoded = decodeURIComponent(path);
    // Free text compiles into allow-listed startswith clauses with the
    // apostrophe escaped by OData literal doubling — never verbatim.
    expect(decoded).toContain(`startswith(mail,'o''brien')`);
    expect(decoded).toContain('$orderby=displayName desc');
    expect(decoded).toContain('$top=10');
    expect(path).not.toContain(`'o'brien')`);
  });

  it('rejects unsupported sort columns with a typed bad-request error', () => {
    expect(() =>
      buildGraphDirectoryPeoplePath({ sort: { column: 'aboutMe' } }),
    ).toThrowError(/Unsupported sort column/);
  });

  it('escapes $search literals (backslash and quote only; apostrophes preserved)', () => {
    expect(escapeGraphSearchLiteral(`o'brien`)).toBe(`o'brien`);
    expect(escapeGraphSearchLiteral('a"b')).toBe('a\\"b');
    expect(escapeGraphSearchLiteral('a\\b')).toBe('a\\\\b');
    expect(buildGraphSearchExpression('ana')).toBe('"displayName:ana" OR "mail:ana"');
  });

  it('clamps page sizes and search tops into Graph-accepted ranges', () => {
    expect(clampGraphSearchTop()).toBe(DEFAULT_GRAPH_SEARCH_TOP);
    expect(clampGraphPageSize(0)).toBe(1);
    expect(clampGraphPageSize(-5)).toBe(1);
    expect(clampGraphPageSize(5000)).toBe(MAX_GRAPH_PAGE_SIZE);
    expect(clampGraphPageSize(10.9)).toBe(10);
  });
});

describe('mapGraphCollectionToPeoplePage', () => {
  it('throws a typed bad-request error for payloads without a value array', () => {
    for (const payload of [undefined, null, {}, { value: 'nope' }, []]) {
      const error = (() => {
        try {
          mapGraphCollectionToPeoplePage(payload, 'op');
          return undefined;
        } catch (thrown) {
          return thrown;
        }
      })();
      expect(error).toBeDefined();
      expect(isPeopleServiceError(error)).toBe(true);
      const typed = error as IPeopleServiceError;
      expect(typed.code).toBe(PeopleServiceErrorCode.badRequest);
      expect(typed.name).toBe('PeopleServiceError');
    }
  });

  it('extracts nextLink, count and maps only people entries', () => {
    const page = mapGraphCollectionToPeoplePage(
      {
        value: [
          { id: 'u1', displayName: 'Ana', userPrincipalName: 'ana@contoso.com' },
          {
            '@odata.type': '#microsoft.graph.group',
            id: 'g1',
            displayName: 'Team',
          },
        ],
        '@odata.nextLink': 'https://graph.microsoft.com/v1.0/users?$skiptoken=x',
        '@odata.count': 42,
      },
      'op',
    );
    expect(page.items.map((p) => p.id)).toEqual(['u1']);
    expect(page.hasMore).toBe(true);
    expect(page.nextPageToken).toContain('$skiptoken=x');
    expect(page.totalCount).toBe(42);
  });

  it('maps orgContact entries as people flagged personKind=orgContact (regression: A.4.0)', () => {
    const page = mapGraphCollectionToPeoplePage(
      {
        value: [
          {
            '@odata.type': '#microsoft.graph.orgContact',
            id: 'oc1',
            displayName: 'Remote Lead',
            mail: 'lead@contoso.com',
          },
        ],
      },
      'op',
    );
    expect(page.items).toHaveLength(1);
    expect(page.items[0].personKind).toBe('orgContact');
    // OrgContact cannot be profiled as a user: UPN stays explicitly blank.
    expect(page.items[0].userPrincipalName).toBe('');
    expect(mapGraphUserToPerson({ id: 'oc1', '@odata.type': '#microsoft.graph.orgContact', displayName: 'X' })
      ?.personKind).toBe('orgContact');
  });

  it('maps the actual Graph polymorphic directoryObject shapes (A.4.0b regression)', () => {
    // A single page exercising every @odata.type shape Graph v1.0 can put
    // inside `directReports` (directoryObject collections):
    // user (tagged), orgContact (tagged), group/contact/spn (skipped),
    // and untagged legacy/typed-model payloads (accepted).
    const page = mapGraphCollectionToPeoplePage(
      {
        value: [
          { '@odata.type': '#microsoft.graph.user', id: 'u1', displayName: 'Ana', userPrincipalName: 'ana@contoso.com' },
          { '@odata.type': '#microsoft.graph.orgContact', id: 'oc1', displayName: 'Vendor' },
          { '@odata.type': '#microsoft.graph.group', id: 'g1', displayName: 'Team' },
          { '@odata.type': '#microsoft.graph.contact', id: 'c1', displayName: 'Contact' },
          { '@odata.type': '#microsoft.graph.servicePrincipal', id: 's1', displayName: 'App' },
          { id: 'u2', displayName: 'Untyped legacy', userPrincipalName: 'u2@contoso.com' },
        ],
      },
      'op',
    );
    expect(page.items.map((p) => [p.id, p.personKind])).toEqual([
      ['u1', undefined],
      ['oc1', 'orgContact'],
      ['u2', undefined],
    ]);
  });

  it('preserves personKind=orgContact through the $expand=manager($levels=max) chain', () => {
    const chain = extractTopDownManagerChain({
      id: 'me',
      displayName: 'Me',
      userPrincipalName: 'me@contoso.com',
      '@odata.type': '#microsoft.graph.user',
      manager: {
        id: 'oc1',
        displayName: 'Vendor Lead',
        '@odata.type': '#microsoft.graph.orgContact',
      } as unknown as Parameters<typeof extractTopDownManagerChain>[0]['manager'],
    });
    expect(chain.map((p) => [p.id, p.personKind])).toEqual([
      ['oc1', 'orgContact'],
    ]);
  });

  it('rejects non-string or blank @odata.nextLink as an invalid response', () => {
    for (const nextLink of [123, '', '   ']) {
      expect(() =>
        mapGraphCollectionToPeoplePage(
          { value: [], '@odata.nextLink': nextLink },
          'op',
        ),
      ).toThrowError(/invalid response/);
    }
  });
});

describe('extractTopDownManagerChain', () => {
  it('orders the chain most senior first and stops at cycle', () => {
    const me = { id: 'me', displayName: 'Me', userPrincipalName: 'me@contoso.com' };
    const manager = {
      id: 'm1',
      displayName: 'Boss',
      userPrincipalName: 'boss@contoso.com',
      manager: {
        id: 'ceo',
        displayName: 'CEO',
        userPrincipalName: 'ceo@contoso.com',
        manager: { id: 'me', displayName: 'Me loop' },
      },
    };
    const chain = extractTopDownManagerChain(Object.assign(me, { manager }));
    expect(chain.map((p) => p.id)).toEqual(['ceo', 'm1']);
  });
});
