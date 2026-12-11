// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { describe, expect, it } from 'vitest';
import { toTrustedGraphPath, toUserKey } from './graphNextLink';
import { PeopleServiceErrorCode } from '../../../people/PeopleServiceError';

describe('toTrustedGraphPath', () => {
  it('strips the v1.0 root and preserves the query', () => {
    expect(
      toTrustedGraphPath(
        'https://graph.microsoft.com/v1.0/users/u1/directReports?$skiptoken=abc&$top=10',
      ),
    ).toBe('/users/u1/directReports?$skiptoken=abc&$top=10');
  });

  it('accepts graph.microsoft.us only when the usGovernment cloud is configured', () => {
    expect(
      toTrustedGraphPath('https://graph.microsoft.us/v1.0/me/directReports', {
        cloud: 'usGovernment',
      }),
    ).toBe('/me/directReports');
    // Sovereign clouds are not trusted by default.
    expect(() =>
      toTrustedGraphPath('https://graph.microsoft.us/v1.0/me/directReports'),
    ).toThrowError(/not a trusted Microsoft Graph host/);
  });

  it('rejects untrusted hosts (SSRF guard on continuation tokens)', () => {
    expect(() => toTrustedGraphPath('https://evil.example.com/v1.0/me/directReports')).toThrowError(
      expect.objectContaining({ code: PeopleServiceErrorCode.badRequest }),
    );
  });

  it('rejects look-alike hosts (suffix spoofing)', () => {
    expect(() =>
      toTrustedGraphPath('https://graph.microsoft.com.attacker.net/v1.0/me'),
    ).toThrowError(/not a trusted Microsoft Graph host/);
  });

  it('rejects non-https schemes and relative URLs', () => {
    for (const value of [
      'http://graph.microsoft.com/v1.0/me',
      '/v1.0/me/directReports',
      'not a url',
    ]) {
      expect(() => toTrustedGraphPath(value)).toThrowError(
        expect.objectContaining({ code: PeopleServiceErrorCode.badRequest }),
      );
    }
  });

  it('accepts {me|users/{id}}/directReports with query parameters preserved verbatim', () => {
    expect(toTrustedGraphPath('https://graph.microsoft.com/v1.0/me/directReports')).toBe(
      '/me/directReports',
    );
    expect(
      toTrustedGraphPath(
        'https://graph.microsoft.com/v1.0/users/guid-1234/directReports?$skiptoken=AQAB&$top=20&$select=id',
      ),
    ).toBe('/users/guid-1234/directReports?$skiptoken=AQAB&$top=20&$select=id');
  });

  it('rejects unexpected ports', () => {
    expect(() =>
      toTrustedGraphPath('https://graph.microsoft.com:8443/v1.0/me/directReports'),
    ).toThrowError(/port or credentials/);
  });

  it('rejects embedded credentials', () => {
    expect(() =>
      toTrustedGraphPath('https://user:secret@graph.microsoft.com/v1.0/me/directReports'),
    ).toThrowError(/port or credentials/);
    expect(() =>
      toTrustedGraphPath('https://user@graph.microsoft.com/v1.0/me/directReports'),
    ).toThrowError(/port or credentials/);
  });

  it('rejects unrelated paths and collections', () => {
    for (const value of [
      'https://graph.microsoft.com/v1.0/me', // profile, not a collection
      'https://graph.microsoft.com/v1.0/messages', // unrelated collection
      'https://graph.microsoft.com/v1.0/users/u1/messages',
      'https://graph.microsoft.com/v1.0/groups/g1/directReports', // not me/users
      'https://graph.microsoft.com/v1.0/users/u1/manager/directReports', // nested
    ]) {
      expect(() => toTrustedGraphPath(value)).toThrowError(
        expect.objectContaining({ code: PeopleServiceErrorCode.badRequest }),
      );
    }
  });

  it('rejects links without the explicit v1.0 root', () => {
    expect(() =>
      toTrustedGraphPath('https://graph.microsoft.com/users/u1/directReports?$skiptoken=x'),
    ).toThrowError(/explicit Graph v1\.0 root/);
    // beta and other versions are equally rejected
    expect(() =>
      toTrustedGraphPath('https://graph.microsoft.com/beta/me/directReports'),
    ).toThrowError(
      expect.objectContaining({ code: PeopleServiceErrorCode.badRequest }),
    );
  });

  it('rejects cross-user token reuse via expectedUserKey', () => {
    const link = 'https://graph.microsoft.com/v1.0/users/u2/directReports?$skiptoken=x';
    // Same user (raw and percent-encoded forms of the same id) → accepted.
    expect(toTrustedGraphPath(link, { expectedUserKey: 'u2' })).toBe(
      '/users/u2/directReports?$skiptoken=x',
    );
    expect(
      toTrustedGraphPath(link, { expectedUserKey: encodeURIComponent('u2') }),
    ).toBe('/users/u2/directReports?$skiptoken=x');
    // Different user → rejected.
    expect(() => toTrustedGraphPath(link, { expectedUserKey: 'u1' })).toThrowError(
      /different user/,
    );
    // A percent-encoded id decodes back to the requested identity.
    expect(
      toTrustedGraphPath('https://graph.microsoft.com/v1.0/users/ana%20smith/directReports', {
        expectedUserKey: toUserKey('ana smith'),
      }),
    ).toBe('/users/ana%20smith/directReports');
  });

  it('accepts /me continuation only for self (no explicit user) requests', () => {
    const meLink = 'https://graph.microsoft.com/v1.0/me/directReports?$skiptoken=x';
    // Requested for the current user (getDirectReports() with no userId): OK.
    expect(toTrustedGraphPath(meLink, { expectedUserKey: toUserKey() })).toBe(
      '/me/directReports?$skiptoken=x',
    );
    // Explicitly different user: rejected even for a /me token.
    expect(() => toTrustedGraphPath(meLink, { expectedUserKey: toUserKey('u1') })).toThrowError(
      /current user \(me\)/,
    );
    // An unverified/missing expectedUserKey skips the check entirely (unit
    // callers opt out); provider-level calls always supply one.
    expect(toTrustedGraphPath(meLink)).toBe('/me/directReports?$skiptoken=x');
  });

  it('restricts trusted hosts to the configured cloud', () => {
    const govLink = 'https://graph.microsoft.us/v1.0/me/directReports';
    const comLink = 'https://graph.microsoft.com/v1.0/me/directReports';

    expect(toTrustedGraphPath(govLink, { cloud: 'usGovernment' })).toBe('/me/directReports');
    expect(() => toTrustedGraphPath(govLink, { cloud: 'public' })).toThrowError(
      /not a trusted Microsoft Graph host/,
    );
    expect(() => toTrustedGraphPath(comLink, { cloud: 'usGovernment' })).toThrowError(
      /not a trusted Microsoft Graph host/,
    );
    // Explicit hosts override the cloud mapping.
    expect(
      toTrustedGraphPath(comLink, { hosts: ['graph.microsoft.com'] }),
    ).toBe('/me/directReports');
  });

  it('trusts public cloud hosts by default and sovereign hosts not at all', () => {
    expect(
      toTrustedGraphPath('https://graph.microsoft.com/v1.0/me/directReports'),
    ).toBe('/me/directReports');
    for (const sovereign of [
      'https://graph.microsoft.us/v1.0/me/directReports',
      'https://graph.microsoft.de/v1.0/me/directReports',
      'https://microsoftgraph.chinacloudapi.cn/v1.0/me/directReports',
    ]) {
      expect(() => toTrustedGraphPath(sovereign)).toThrowError(
        /not a trusted Microsoft Graph host/,
      );
    }
  });

  it('toUserKey normalizes missing ids to me and encodes ids', () => {
    expect(toUserKey()).toBe('me');
    expect(toUserKey('  ')).toBe('me');
    expect(toUserKey('ana@contoso.com')).toBe('ana%40contoso.com');
  });

  it('accepts the /users directory collection only in the users scope', () => {
    expect(
      toTrustedGraphPath(
        'https://graph.microsoft.com/v1.0/users?$skiptoken=abc',
        { collection: 'users' },
      ),
    ).toBe('/users?$skiptoken=abc');

    // Default (directReports) scope must not accept directory tokens.
    expect(() =>
      toTrustedGraphPath('https://graph.microsoft.com/v1.0/users'),
    ).toThrowError(
      /not a v1\.0 directReports continuation path/,
    );
  });

  it('rejects directReports tokens replayed into the users scope', () => {
    // Cross-operation replay guard: scopes never overlap.
    expect(() =>
      toTrustedGraphPath(
        'https://graph.microsoft.com/v1.0/users/u1/directReports?$skiptoken=x',
        { collection: 'users' },
      ),
    ).toThrowError(
      /not a v1\.0 users continuation path/,
    );
  });

  it('keeps all host, port and v1.0 checks for the users scope', () => {
    expect(() =>
      toTrustedGraphPath('https://evil.example.com/v1.0/users', {
        collection: 'users',
      }),
    ).toThrowError(/not a trusted Microsoft Graph host/);
    expect(() =>
      toTrustedGraphPath('https://graph.microsoft.com:8443/v1.0/users', {
        collection: 'users',
      }),
    ).toThrowError(/must not contain a port or credentials/);
    expect(() =>
      toTrustedGraphPath('https://graph.microsoft.com/beta/users', {
        collection: 'users',
      }),
    ).toThrowError(/explicit Graph v1\.0 root/);
  });

  it('marks rejection errors as non-retryable', () => {
    try {
      toTrustedGraphPath('https://evil.example.com/v1.0/me');
      expect.unreachable('expected a throw');
    } catch (error) {
      expect((error as { retryable?: boolean }).retryable).toBe(false);
    }
  });
});