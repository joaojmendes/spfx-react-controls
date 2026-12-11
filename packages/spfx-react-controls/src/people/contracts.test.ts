// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { describe, expect, it } from 'vitest';
import type { IMyTeamProps } from '../components/MyTeam/IMyTeamProps';
import {
  hasCustomProvider,
  hasStaticPeople,
} from './IPeopleSource';
import type {
  IAutomaticPeopleSource,
  ICustomPeopleDataProviderSource,
  IStaticPeopleDataSource,
} from './IPeopleSource';
import type { IOrganizationControlSource, ICompanyDirectoryControlSource } from './IPeopleSource';
import {
  PERSON_BASE_FIELDS,
  PERSON_COLLECTION_FIELDS,
  PERSON_DETAIL_FIELDS,
  PERSON_EXTENDED_FIELDS,
  SORTABLE_PERSON_PROPERTIES,
  getPersonFields,
  toCollectionSafeFields,
} from './IPerson';
import type { IPerson } from './IPerson';
import type { IPeoplePage } from './IPeoplePage';
import type { IOrganizationNode } from './IOrganizationNode';
import type { IPeopleProfileProvider } from './IPeopleProfileProvider';
import type { IOrganizationDataProvider } from './IOrganizationDataProvider';
import type { IPeopleDirectoryProvider } from './IPeopleDirectoryProvider';
import type { IMyTeamPropsWithChain } from './IMyTeamExtension';

/**
 * Runtime regression tests for the shared contracts plus the pure helpers
 * that live alongside them. Compile-time provider strictness is covered by
 * `providerContracts.typecheck.test-d.ts` (run via `npm run type-check`).
 */

describe('source mode resolution', () => {
  const person: IPerson = {
    id: 'u1',
    displayName: 'Adele Vance',
    userPrincipalName: 'adele@contoso.com',
  };

  it('resolves custom-provider mode with highest precedence', () => {
    const provider = { getPerson: () => Promise.resolve(person) };
    const source: ICustomPeopleDataProviderSource<{ getPerson: unknown }> &
      IStaticPeopleDataSource = {
      dataProvider: provider,
      people: [person],
    };
    expect(hasCustomProvider(source)).toBe(true);
    expect(hasStaticPeople(source)).toBe(false);
  });

  it('resolves static-data mode when only people are supplied', () => {
    const source: IStaticPeopleDataSource = { people: [person] };
    expect(
      hasCustomProvider(source as ICustomPeopleDataProviderSource<{ getPerson: unknown }>),
    ).toBe(false);
    expect(hasStaticPeople(source)).toBe(true);
  });

  it('falls back to automatic mode with empty props', () => {
    const source: IAutomaticPeopleSource = {};
    expect(hasCustomProvider(source)).toBe(false);
    expect(hasStaticPeople(source)).toBe(false);
  });

  it('accepts an explicit SPFx context alongside any mode', () => {
    const source: IAutomaticPeopleSource = {
      context: {} as IAutomaticPeopleSource['context'],
      startUserId: 'u1',
    };
    expect(hasCustomProvider(source)).toBe(false);
    expect(source.context).toBeDefined();
  });
});

describe('person field constants', () => {
  it('keeps Graph collection-unsafe fields out of the collection list', () => {
    expect(PERSON_DETAIL_FIELDS).toEqual(['aboutMe', 'skills']);
    for (const unsafeField of PERSON_DETAIL_FIELDS) {
      expect(PERSON_COLLECTION_FIELDS).not.toContain(unsafeField);
    }
    expect(PERSON_COLLECTION_FIELDS).toContain('displayName');
    expect(PERSON_COLLECTION_FIELDS).toContain('businessPhones');
  });

  it('extended fields are a superset of collection fields', () => {
    for (const field of PERSON_COLLECTION_FIELDS) {
      expect(PERSON_EXTENDED_FIELDS).toContain(field);
    }
    for (const field of PERSON_DETAIL_FIELDS) {
      expect(PERSON_EXTENDED_FIELDS).toContain(field);
    }
  });

  it('getPersonFields never leaks detail fields into the base projection', () => {
    const baseFields = getPersonFields('base');
    expect(baseFields).toBe(PERSON_COLLECTION_FIELDS);
    for (const unsafeField of PERSON_DETAIL_FIELDS) {
      expect(baseFields).not.toContain(unsafeField);
    }
  });

  it('keeps the deprecated base alias identical to collection fields', () => {
    expect(PERSON_BASE_FIELDS).toBe(PERSON_COLLECTION_FIELDS);
  });

  it('toCollectionSafeFields strips detail fields from any field list', () => {
    // Extended projection includes detail fields — collection queries must
    // sanitize before `$select`.
    expect(toCollectionSafeFields(getPersonFields('extended'))).toEqual(
      PERSON_COLLECTION_FIELDS,
    );
    expect(toCollectionSafeFields(['displayName', 'aboutMe', 'skills'])).toEqual([
      'displayName',
    ]);
    // Already-safe lists pass through untouched.
    expect(toCollectionSafeFields(getPersonFields('base'))).toEqual(
      PERSON_COLLECTION_FIELDS,
    );
    expect(toCollectionSafeFields([])).toEqual([]);
  });

  it('every sortable property is a collection-safe Graph user property', () => {
    expect(SORTABLE_PERSON_PROPERTIES).toContain('displayName');
    for (const unsafeField of PERSON_DETAIL_FIELDS) {
      expect(SORTABLE_PERSON_PROPERTIES).not.toContain(unsafeField);
    }
  });
});

// ── Type-level assertions ─────────────────────────────────────────────────

const samplePerson: IPerson = {
  id: 'u1',
  displayName: 'Adele Vance',
  userPrincipalName: 'adele@contoso.com',
  department: 'Marketing',
  managerId: 'u0',
};

// IOrganizationNode must remain backward compatible with IPerson.
const node: IOrganizationNode = { ...samplePerson, managers: [], level: 0 };

// Every page is generic over any item type.
const page: IPeoplePage<IPerson> = { items: [samplePerson], hasMore: false };

/** Factory for a minimal Graph-style provider satisfying both derived interfaces. */
function makeStubProvider(): IPeopleProfileProvider & IOrganizationDataProvider {
  return {
    getPerson: () => Promise.resolve(samplePerson),
    getManager: () => Promise.resolve(undefined),
    getManagerChain: () => Promise.resolve([samplePerson]),
    getDirectReports: () => Promise.resolve({ items: [], hasMore: false }),
    getPeers: () => Promise.resolve({ items: [], hasMore: false }),
  };
}

/** Factory for a minimal directory provider satisfying the directory interface. */
function makeStubDirectory(): IPeopleDirectoryProvider {
  return {
    getPerson: () => Promise.resolve(samplePerson),
    getManager: () => Promise.resolve(undefined),
    getManagerChain: () => Promise.resolve([samplePerson]),
    getPeople: () => Promise.resolve(page),
    searchPeople: () => Promise.resolve([samplePerson]),
  };
}

// Structural capability checking: each stub satisfies its control source
// without any branding.
const orgSource: IOrganizationControlSource = {
  dataProvider: makeStubProvider(),
};
const dirSource: ICompanyDirectoryControlSource = {
  dataProvider: makeStubDirectory(),
};

/**
 * MyTeam extension: props with `manager` only must still satisfy the
 * existing IMyTeamProps contract (non-breaking), and the extended props
 * must additively accept `managerChain`.
 */
const legacyMyTeam: IMyTeamProps = { currentUser: { id: 'u1', displayName: 'A' } };
const extendedMyTeam: IMyTeamPropsWithChain = {
  ...legacyMyTeam,
  manager: { id: 'u0', displayName: 'Manager' },
  managerChain: [{ id: 'u-1', displayName: 'CFO' }],
};

describe('contracts (type-level)', () => {
  it('compiles: nodes, pages, structural providers and MyTeam extension', () => {
    expect(node.level).toBe(0);
    expect(page.items).toHaveLength(1);
    expect(hasCustomProvider(orgSource)).toBe(true);
    expect(hasCustomProvider(dirSource)).toBe(true);
    expect(extendedMyTeam.managerChain?.[0].id).toBe('u-1');
    expect(legacyMyTeam.manager).toBeUndefined();
  });
});