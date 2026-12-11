// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { describe, expect, it } from 'vitest';
import { toTrustedGraphPath } from './graphNextLink';
import { PeopleServiceErrorCode } from '../PeopleServiceError';

describe('toTrustedGraphPath', () => {
  it('strips the v1.0 root and preserves the query', () => {
    expect(
      toTrustedGraphPath(
        'https://graph.microsoft.com/v1.0/users/u1/directReports?$skiptoken=abc&$top=10',
      ),
    ).toBe('/users/u1/directReports?$skiptoken=abc&$top=10');
  });

  it('accepts graph.microsoft.us as a trusted host', () => {
    expect(toTrustedGraphPath('https://graph.microsoft.us/v1.0/me/directReports')).toBe(
      '/me/directReports',
    );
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

  it('marks rejection errors as non-retryable', () => {
    try {
      toTrustedGraphPath('https://evil.example.com/v1.0/me');
      expect.unreachable('expected a throw');
    } catch (error) {
      expect((error as { retryable?: boolean }).retryable).toBe(false);
    }
  });
});