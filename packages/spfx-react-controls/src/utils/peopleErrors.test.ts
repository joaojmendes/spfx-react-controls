// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { describe, expect, it } from 'vitest';
import { PeopleServiceErrorCode } from '../models/PeopleServiceErrorCode';
import {
  createPeopleServiceError,
  isPeopleServiceError,
} from './peopleErrors';

describe('createPeopleServiceError', () => {
  it('builds a real Error with stable structural identity', () => {
    const error = createPeopleServiceError(
      PeopleServiceErrorCode.permissionDenied,
      'User.Read.All is required',
    );

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('PeopleServiceError');
    expect(error.code).toBe(PeopleServiceErrorCode.permissionDenied);
    expect(error.message).toBe('User.Read.All is required');
  });

  it('defaults retryable to false except for throttling', () => {
    expect(
      createPeopleServiceError(PeopleServiceErrorCode.network, 'offline').retryable,
    ).toBe(false);
    expect(
      createPeopleServiceError(PeopleServiceErrorCode.throttled, 'slow down').retryable,
    ).toBe(true);
  });

  it('honours an explicit retryable flag and preserves the cause', () => {
    const cause = new Error('ETIMEDOUT');
    const error = createPeopleServiceError(PeopleServiceErrorCode.network, 'failed', {
      cause,
      retryable: true,
    });

    expect(error.retryable).toBe(true);
    expect(error.cause).toBe(cause);
  });
});

describe('isPeopleServiceError', () => {
  it('recognizes errors created by the factory', () => {
    expect(isPeopleServiceError(createPeopleServiceError('unknown', 'x'))).toBe(true);
  });

  it('recognizes duck-typed identity markers on plain Error instances', () => {
    // Same-realm stand-in for an error built elsewhere (e.g. a duplicated
    // module copy). True cross-realm errors fail `instanceof Error` by design.
    const elsewhere = new Error('network') as Error & { name: string; code: string };
    elsewhere.name = 'PeopleServiceError';
    elsewhere.code = 'network';
    expect(isPeopleServiceError(elsewhere)).toBe(true);
  });

  it('rejects unrelated errors and values', () => {
    expect(isPeopleServiceError(new Error('generic'))).toBe(false);
    expect(isPeopleServiceError({ name: 'Error' })).toBe(false);
    expect(isPeopleServiceError(null)).toBe(false);
    expect(isPeopleServiceError('boom')).toBe(false);
  });

  it('rejects identity markers whose code is not a stable PeopleServiceErrorCode (A.4.0b)', () => {
    // Forged/broken markers (typo'd or removed codes) must not pass the guard.
    const forged = new Error('network') as Error & { name: string; code: unknown };
    forged.name = 'PeopleServiceError';
    forged.code = 'not-a-real-code';
    expect(isPeopleServiceError(forged)).toBe(false);

    forged.code = undefined;
    expect(isPeopleServiceError(forged)).toBe(false);
  });

  it('keeps recognizing every real enum code (guard accepts all stable values)', () => {
    for (const code of Object.values(PeopleServiceErrorCode)) {
      expect(isPeopleServiceError(createPeopleServiceError(code, 'x'))).toBe(true);
    }
  });

  it('rejects invalid codes at creation time instead of shipping a broken marker', () => {
    expect(() =>
      createPeopleServiceError('not-a-real-code' as PeopleServiceErrorCode, 'x'),
    ).toThrowError(/valid PeopleServiceErrorCode/);
  });
});

describe('createPeopleServiceError stack preservation', () => {
  it('keeps the factory call-site stack and appends the cause stack (A.4.0b)', () => {
    const cause = new Error('ETIMEDOUT');
    cause.stack = 'Error: ETIMEDOUT\n    at socketTimeout (transport.ts:1)';
    const error = createPeopleServiceError(PeopleServiceErrorCode.network, 'upstream failed', {
      cause,
      retryable: true,
    });

    // The wrapper frame (where the typed error was created) is retained…
    expect(error.stack).toContain('upstream failed');
    // …and the cause frame is appended instead of discarded.
    expect(error.stack).toContain('Caused by:');
    expect(error.stack).toContain('at socketTimeout (transport.ts:1)');
  });

  it('leaves the stack untouched when there is no Error cause', () => {
    const error = createPeopleServiceError(PeopleServiceErrorCode.badRequest, 'bad payload', {
      cause: 'string cause',
    });
    // The identity marker name is part of the factory call-site frame.
    expect(error.stack).toContain('PeopleServiceError: bad payload');
    expect(error.stack).not.toContain('Caused by:');
    expect(error.stack).toContain('peopleErrors');
  });
});