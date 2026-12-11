import { describe, expect, it } from 'vitest';
import {
  PeopleServiceError,
  PeopleServiceErrorCode,
  isPeopleServiceError,
} from './PeopleServiceError';

describe('PeopleServiceError', () => {
  it('is an Error subclass with stable identity', () => {
    const error = new PeopleServiceError(
      PeopleServiceErrorCode.permissionDenied,
      'User.Read.All is required',
    );

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(PeopleServiceError);
    expect(error.name).toBe('PeopleServiceError');
    expect(error.code).toBe(PeopleServiceErrorCode.permissionDenied);
    expect(error.message).toBe('User.Read.All is required');
  });

  it('defaults retryable to false except for throttling', () => {
    expect(
      new PeopleServiceError(PeopleServiceErrorCode.network, 'offline').retryable,
    ).toBe(false);
    expect(
      new PeopleServiceError(PeopleServiceErrorCode.throttled, 'slow down').retryable,
    ).toBe(true);
  });

  it('honours an explicit retryable flag and preserves the cause', () => {
    const cause = new Error('ETIMEDOUT');
    const error = new PeopleServiceError(PeopleServiceErrorCode.network, 'failed', {
      cause,
      retryable: true,
    });

    expect(error.retryable).toBe(true);
    expect(error.cause).toBe(cause);
  });
});

describe('isPeopleServiceError', () => {
  it('recognizes instances', () => {
    expect(isPeopleServiceError(new PeopleServiceError('unknown', 'x'))).toBe(true);
  });

  it('recognizes cross-realm duck-typed errors', () => {
    const fromAnotherBundle = { name: 'PeopleServiceError', code: 'network' };
    expect(isPeopleServiceError(fromAnotherBundle)).toBe(true);
  });

  it('rejects unrelated errors and values', () => {
    expect(isPeopleServiceError(new Error('generic'))).toBe(false);
    expect(isPeopleServiceError({ name: 'Error' })).toBe(false);
    expect(isPeopleServiceError(null)).toBe(false);
    expect(isPeopleServiceError('boom')).toBe(false);
  });
});