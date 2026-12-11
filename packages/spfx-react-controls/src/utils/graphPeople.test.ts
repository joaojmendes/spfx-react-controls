// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildSelectClause, mapGraphUserToPerson } from './GraphPersonMapper';
import { isGraphNotFound, toPeopleServiceError } from './graphErrors';
import { PeopleServiceErrorCode } from '../models/PeopleServiceErrorCode';
import { createPeopleServiceError, isPeopleServiceError } from './peopleErrors';
import { PERSON_COLLECTION_FIELDS } from './personFields';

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
    expect(person).toEqual({ id: 'u1', displayName: 'Ana', userPrincipalName: 'ana@contoso.com' });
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
