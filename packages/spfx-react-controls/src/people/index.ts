// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Shared People Data contracts used by the `OrganizationChart` and
 * `CompanyDirectory` controls (contracts only — no Graph implementation yet).
 */

export type { IPerson, PersonProjection } from './IPerson';
export {
  PERSON_BASE_FIELDS,
  PERSON_COLLECTION_FIELDS,
  PERSON_DETAIL_FIELDS,
  PERSON_EXTENDED_FIELDS,
  PERSON_PROJECTION_EXTENDED,
  SORTABLE_PERSON_PROPERTIES,
  getPersonFields,
  toCollectionSafeFields,
} from './IPerson';
export type {
  IPeoplePage,
  IPeoplePageRequest,
  IPeopleQuery,
  IPeopleSort,
} from './IPeoplePage';
export type { IOrganizationNode, IOrgChainMember } from './IOrganizationNode';
export { PeopleServiceError, PeopleServiceErrorCode, isPeopleServiceError } from './PeopleServiceError';
export type { IPeopleProfileProvider } from './IPeopleProfileProvider';
export type { IOrganizationDataProvider } from './IOrganizationDataProvider';
export type { IPeopleDirectoryProvider } from './IPeopleDirectoryProvider';
// Graph (automatic mode) — A.3.1 profile foundation
export { GraphPeopleProfileProvider } from './graph/GraphPeopleProfileProvider';
export { GraphHttpRequest, resolveGraphRequest } from './graph/GraphRequest';
export {
  mapGraphUserToPerson,
  mapGraphDirectoryObjectToPerson,
  buildSelectClause,
  GRAPH_USER_ODATA_TYPE,
} from './graph/GraphPersonMapper';
export { isGraphNotFound, toPeopleServiceError } from './graph/graphErrors';
export { toTrustedGraphPath, toUserKey } from './graph/graphNextLink';
export type {
  GraphCloudName,
  GraphCollectionScope,
  IGraphContinuationValidation,
} from './graph/graphNextLink';
export type { IGraphGetRequest, IGraphRequestOptions } from './graph/GraphRequest';
export type { IGraphUserPayload } from './graph/GraphPersonMapper';

export type {
  IOptionalSPFxContext,
  IPeopleSource,
  TPeopleSource,
  IAutomaticPeopleSource,
  ICustomPeopleDataProviderSource,
  IStaticPeopleDataSource,
  IOrganizationControlSource,
  ICompanyDirectoryControlSource,
} from './IPeopleSource';
export { hasCustomProvider, hasStaticPeople } from './IPeopleSource';
export type {
  IPeopleControlSourceProps,
  IPeopleControlCommonProps,
  IPeopleControlHandle,
  PersonCardActionName,
  IPersonCardActions,
  OrganizationChartStrings,
  CompanyDirectoryStrings,
  IOrganizationChartProps,
  ICompanyDirectoryProps,
} from './IControlProps';
export type {
  IProposedMyTeamChainProps,
  IMyTeamPropsWithChain,
} from './IMyTeamExtension';
export {
  SEARCH_STARTSWITH_PROPERTIES,
  SEARCH_ENDSWITH_PROPERTIES,
  SEARCH_VALUE_VARIANT_PROPERTIES,
  SEARCH_EXACT_PROPERTIES,
  SEARCH_VALUE_VARIANT_LIMIT,
  ODATA_FILTER_PATTERNS,
  escapeODataStringLiteral,
  toSearchTitleCase,
  getPortugueseDiacriticHints,
  getSearchValueVariants,
  isODataFilterExpression,
  getExactSearchProperties,
  resolveSearchRequest,
  buildPersonSearchFilter,
} from './personSearchFilter';
export {
  PHONE_SEARCH_MIN_DIGITS,
  getPhoneDigits,
  isPhoneSearchTerm,
  getPhoneSearchValueVariants,
  buildPhoneSearchFilter,
  personMatchesPhoneSearch,
} from './phoneSearch';