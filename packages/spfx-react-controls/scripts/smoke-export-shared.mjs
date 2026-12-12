// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Shared constants for the package export smoke test
 * (`verify-package-exports.mjs` + `smoke-export-worker.mjs`).
 */

/** Runtime (value) exports that must be present in the built bundles. */
export const REQUIRED_RUNTIME_EXPORTS = [
  // Core library surface (sanity anchors).
  'FluentUIProvider',
  'PeoplePicker',
  'mapGraphUserToPerson',
  // People data contracts phase (A.4.0b): pure utils + error factory.
  'PeopleServiceErrorCode',
  'createPeopleServiceError',
  'isPeopleServiceError',
  'isGraphNotFound',
  'toPeopleServiceError',
  'buildGraphPeopleFilter',
  'GRAPH_FILTER_MAX_CLAUSE_COUNT',
  'buildGraphDirectoryPeoplePath',
  'mapGraphCollectionToPeoplePage',
  'mapGraphDirectoryObjectToPerson',
  'isGraphOrgContactPayload',
  'isGraphDirectoryEntry',
  'extractTopDownManagerChain',
  'buildSelectClause',
  'toTrustedGraphPath',
  'resolvePeopleDataMode',
];

/** Browser-free people-data ESM leaves that must import cleanly. */
export const PEOPLE_DATA_LEAF_MODULES = [
  'graphPeople',
  'GraphPersonMapper',
  'graphErrors',
  'peopleErrors',
  'graphUserFilter',
  'personSearchFilter',
  'graphNextLink',
  'personFields',
  'phoneSearch',
  'peopleDataMode',
];