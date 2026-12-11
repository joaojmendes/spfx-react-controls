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
});