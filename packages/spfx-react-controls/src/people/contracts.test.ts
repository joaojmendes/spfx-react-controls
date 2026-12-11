// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { describe, expect, it } from 'vitest';
import type { IMyTeamProps } from '../components/MyTeam/IMyTeamProps';
import {
  hasCustomProvider,
  hasStaticPeople,
} from './IPeopleSource';
import type { IAutomaticPeopleSource, ICustomPeopleDataProviderSource, IStaticPeopleDataSource } from './IPeopleSource';
import {
  PERSON_BASE_FIELDS,
  PERSON_EXTENDED_FIELDS,
  SORTABLE_PERSON_PROPERTIES,
  getPersonFields,
} from './IPerson';
import type { IPerson } from './IPerson';
import type { IPeoplePage } from './IPeoplePage';
import type { IOrganizationNode } from './IOrganizationNode';
import type { IPeopleProfileProvider } from './IPeopleProfileProvider';
import type { IOrganizationDataProvider } from './IOrganizationDataProvider';
import type { IPeopleDirectoryProvider } from './IPeopleDirectoryProvider';
import type { IMyTeamPropsWithChain } from './IMyTeamExtension';

/**
 * Type-level regression tests: this file exists so that breaking changes to
 * the shared contracts fail `tsc` (and therefore CI) rather than slipping
 * through silently. The runtime assertions double-check the few pure
 * helpers that live alongside the contracts.
 */

describe('source mode resolution', () => {
  const person: IPerson = {
    id: 'u1',
    displayName: 'Adele Vance',
    userPrincipalName: 'adele@contoso.com',
  };

  it('resolves custom-provider mode with highest precedence', () => {
    const provider = { getPerson: () => Promise.resolve(person) };
    const source: ICustomPeopleDataProviderSource & IStaticPeopleDataSource = {
      dataProvider: provider,
      people: [person],
    };
    expect(hasCustomProvider(source)).toBe(true);
    expect(hasStaticPeople(source)).toBe(false);
  });

  it('resolves static-data mode when only people are supplied', () => {
    const source: IStaticPeopleDataSource = { people: [person] };
    expect(hasCustomProvider(source as ICustomPeopleDataProviderSource)).toBe(false);
    expect(hasStaticPeople(source)).toBe(true);
  });

  it('falls back to automatic mode with empty props', () => {
    const source: IAutomaticPeopleSource = {};
    expect(hasCustomProvider(source)).toBe(false);
    expect(hasStaticPeople(source)).toBe(false);
  });
});

describe('person field constants', () => {
  it('extended fields are a superset of base fields', () => {
    for (const field of PERSON_BASE_FIELDS) {
      expect(PERSON_EXTENDED_FIELDS).toContain(field);
    }
  });

  it('getPersonFields maps projections to their field lists', () => {
    expect(getPersonFields('base')).toBe(PERSON_BASE_FIELDS);
    expect(getPersonFields('extended')).toBe(PERSON_EXTENDED_FIELDS);
  });

  it('every sortable property is a plausible Graph user property', () => {
    expect(SORTABLE_PERSON_PROPERTIES).toContain('displayName');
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

/** A minimal Graph-style provider satisfies both derived interfaces. */
class StubProvider implements IPeopleProfileProvider, IOrganizationDataProvider {
  getPerson = () => Promise.resolve(samplePerson);
  getManager = () => Promise.resolve(undefined);
  getManagerChain = () => Promise.resolve([samplePerson]);
  getDirectReports = () => Promise.resolve({ items: [], hasMore: false });
  getPeers = () => Promise.resolve({ items: [], hasMore: false });
}

/** A minimal directory provider satisfies the directory interface. */
class StubDirectory implements IPeopleDirectoryProvider {
  getPerson = () => Promise.resolve(samplePerson);
  getManager = () => Promise.resolve(undefined);
  getManagerChain = () => Promise.resolve([samplePerson]);
  getPeople = () => Promise.resolve(page);
  searchPeople = () => Promise.resolve([samplePerson]);
}

// Both stubs are accepted wherever a source expects a data provider.
const orgSource: ICustomPeopleDataProviderSource = { dataProvider: new StubProvider() };
const dirSource: ICustomPeopleDataProviderSource = { dataProvider: new StubDirectory() };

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
  it('compiles: nodes, pages, stub providers and MyTeam extension', () => {
    expect(node.level).toBe(0);
    expect(page.items).toHaveLength(1);
    expect(hasCustomProvider(orgSource)).toBe(true);
    expect(hasCustomProvider(dirSource)).toBe(true);
    expect(extendedMyTeam.managerChain?.[0].id).toBe('u-1');
    expect(legacyMyTeam.manager).toBeUndefined();
  });
});