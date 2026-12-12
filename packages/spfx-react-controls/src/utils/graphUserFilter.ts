// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { escapeODataStringLiteral } from './personSearchFilter';
import { PeopleServiceErrorCode } from '../models/PeopleServiceErrorCode';
import { createPeopleServiceError } from './peopleErrors';

/**
 * Graph v1.0-specific free-text filter builder for the directory `getPeople`
 * listing, audited against Microsoft's Advanced Query / user resource
 * documentation.
 *
 * Why this module exists (and why the shared `personSearchFilter` utilities
 * are not used here):
 *
 * The shared contracts-level builder is transport-agnostic and mirrors the
 * source CompanyDirectory's historical property lists. Microsoft Graph
 * requires **advanced query parameters** for most `GET /users` `$filter`
 * capabilities: either `eq` works by default, but operators such as
 * `startswith`/`endswith` on most properties require the
 * `ConsistencyLevel: eventual` header **and** `$count=true` (see Microsoft
 * Learn: "Advanced query capabilities on Microsoft Entra ID objects").
 * This builder emits only the clauses the free-text directory listing
 * supports, keeps the compiled OR chain bounded by
 * {@link GRAPH_FILTER_MAX_CLAUSE_COUNT}, and preserves safe escaping and
 * single percent-encoding. Callers must send the compiled filter together
 * with `EVENTUAL_CONSISTENCY_HEADERS` and `$count=true`.
 *
 * Clause-count limit: Microsoft Graph documents **no numeric cap** on
 * `$filter` OR clauses (only general URL/query-parameter sizing limits),
 * so {@link GRAPH_FILTER_MAX_CLAUSE_COUNT} is an **internal** guardrail
 * against accidental builder bloat — it is enforced in
 * {@link buildGraphPeopleFilter}, not sourced from Graph.
 *
 * ## Supported free-text properties (all `startswith` unless noted)
 *
 * | Operator      | Properties |
 * | ------------- | ---------- |
 * | `startswith`  | companyName, displayName, givenName, surname, jobTitle, mail, mailNickname, mobilePhone, officeLocation, onPremisesSamAccountName, userPrincipalName |
 * | `endswith`    | mail, userPrincipalName |
 * | `eq`          | department; plus `userType` when the term is `member`/`guest`, and `id` when the term is a GUID |
 *
 * Graph semantics relied on by this list (per the "Support for filter by
 * properties of directory objects" tables): `displayName`, `givenName`,
 * `surname`, `jobTitle`, `mail`, `mailNickname`, `department` and
 * `userPrincipalName` support `eq`/`startswith` by default; `endswith` is
 * supported on `mail`/`userPrincipalName` only with advanced query
 * parameters; `companyName`, `mobilePhone`, `officeLocation` and
 * `onPremisesSamAccountName` require advanced query parameters for both
 * operators. All Graph string functions are case-insensitive, so value
 * variants would only duplicate identical clauses.
 *
 * ## Intentionally excluded (with reasons)
 *
 * These exclusions keep free-text search predictable and cheap; Graph does
 * support some of them, but only via operators this builder never emits
 * (`eq`/lambda `any`) or under semantics that do not fit free-text search:
 *
 * - `city`, `country`, `state` — top-level user properties, but only
 *   `eq` (default) / advanced `eq` fit free text; they are not in the
 *   `startswith` free-text subset. (`postalCode`, `streetAddress` support
 *   advanced `eq`/`startswith` but are excluded from free-text the same
 *   way — they are exact-match style fields.)
 * - `employeeId` — `eq` only (default and advanced); exact-match style,
 *   not free-text.
 * - `employeeType`, `preferredLanguage`, `usageLocation`, `faxNumber` —
 *   advanced-query `eq` (and `faxNumber` `startswith`) only; out of the
 *   free-text subset for query-cost predictability.
 * - `businessPhones` — collection-typed; only the advanced
 *   `businessPhones/any(p:…)` lambda is supported. Phone lookup belongs to
 *   the phone-search helper / `searchByPhone` contract member, not
 *   free-text.
 * - Case/diacritic **value variants** — Graph's `startswith`/`endswith`/`eq`
 *   string functions are case-insensitive, so the contracts-level variant
 *   expansion would only multiply identical-clause OR terms. A single
 *   trimmed value per property keeps the filter small.
 */

/** Startswith targets confirmed filterable on `GET /users` (Graph v1.0). */
export const GRAPH_FILTER_STARTS_WITH_PROPERTIES: readonly string[] = [
  'companyName',
  'displayName',
  'givenName',
  'surname',
  'jobTitle',
  'mail',
  'mailNickname',
  'mobilePhone',
  'officeLocation',
  'onPremisesSamAccountName',
  'userPrincipalName',
] as const;

/** Endswith targets (email/UPN-like values), confirmed filterable. */
export const GRAPH_FILTER_ENDS_WITH_PROPERTIES: readonly string[] = ['mail', 'userPrincipalName'] as const;

/** Exact-match targets confirmed filterable, plus conditional additions. */
export const GRAPH_FILTER_EXACT_PROPERTIES: readonly string[] = ['department'] as const;

/**
 * properties the shared builder emits that this Graph builder must NEVER
 * produce. Exported so regression tests can assert their absence and
 * future editors keep the audit trail honest.
 */
export const GRAPH_FILTER_UNSUPPORTED_PROPERTIES: readonly string[] = [
  'city',
  'country',
  'employeeId',
  'employeeType',
  'faxNumber',
  'postalCode',
  'preferredLanguage',
  'state',
  'streetAddress',
  'usageLocation',
  'businessPhones',
] as const;

/**
 * Upper bound on compiled OR clauses. Internal guardrail against accidental
 * builder bloat — Microsoft Graph documents no numeric per-request OR-clause
 * cap (general URL sizing only) — enforced by {@link buildGraphPeopleFilter}.
 */
export const GRAPH_FILTER_MAX_CLAUSE_COUNT = 16;

function isGuidValue(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

/** Exact-match properties, extended with `userType` and GUID detection. */
function getGraphExactProperties(searchTerm: string): string[] {
  const properties: string[] = [...GRAPH_FILTER_EXACT_PROPERTIES];
  const normalized = searchTerm.trim().toLowerCase();
  if (normalized === 'member' || normalized === 'guest') {
    properties.push('userType');
  }
  if (isGuidValue(normalized)) {
    properties.push('id');
  }
  return properties;
}

function buildPropertyClause(
  property: string,
  operator: 'eq' | 'startswith' | 'endswith',
  searchValue: string,
): string {
  return operator === 'eq'
    ? `${property} eq '${searchValue}'`
    : `${operator}(${property},'${searchValue}')`;
}

/**
 * Property clause plan: one clause per (operator, property) pair, in
 * deterministic order. A property may appear with distinct operators (e.g.
 * `mail` with both `endswith` and `userPrincipalName` startswith); each pair
 * is emitted at most once so the OR chain never inflates.
 */
function buildGraphPropertyClausePlan(searchTerm: string): {
  operator: 'eq' | 'startswith' | 'endswith';
  property: string;
}[] {
  const plan: { operator: 'eq' | 'startswith' | 'endswith'; property: string }[] = [];
  const seen = new Set<string>();
  const push = (operator: 'eq' | 'startswith' | 'endswith', property: string): void => {
    const key = `${operator}:${property}`;
    if (!seen.has(key)) {
      seen.add(key);
      plan.push({ operator, property });
    }
  };
  GRAPH_FILTER_STARTS_WITH_PROPERTIES.forEach((property) => push('startswith', property));
  GRAPH_FILTER_ENDS_WITH_PROPERTIES.forEach((property) => push('endswith', property));
  getGraphExactProperties(searchTerm).forEach((property) => push('eq', property));
  return plan;
}

/**
 * Compiles an untrusted free-text term into a Graph v1.0-compatible
 * `$filter` expression over the allow-listed properties above.
 *
 * - Empty / whitespace-only terms resolve to `''` — callers must treat
 *   that as "unfiltered listing" and omit `$filter` entirely.
 * - The term is ALWAYS free text: apostrophes are OData-escaped (doubled)
 *   via the shared {@link escapeODataStringLiteral}, so even explicit
 *   operator syntax typed by a user survives only as an escaped literal.
 * - One clause per property (no value variants): Graph string functions are
 *   case-insensitive, so variants would only inflate the OR chain.
 *
 * Pure function; the caller owns percent-encoding the result once.
 */
export function buildGraphPeopleFilter(searchTerm: string): string {
  const trimmed = searchTerm.trim();
  if (!trimmed) {
    return '';
  }
  const searchValue = escapeODataStringLiteral(trimmed);
  if (!searchValue) {
    return '';
  }

  const clauses = buildGraphPropertyClausePlan(trimmed);
  if (clauses.length > GRAPH_FILTER_MAX_CLAUSE_COUNT) {
    throw createPeopleServiceError(
      PeopleServiceErrorCode.badRequest,
      `Compiled people filter exceeds the ${GRAPH_FILTER_MAX_CLAUSE_COUNT}-clause internal limit (${clauses.length} planned). This is a builder regression, not a Graph limit.`,
      { retryable: false },
    );
  }

  return clauses.map(({ operator, property }) =>
    buildPropertyClause(property, operator, searchValue),
  ).join(' or ');
}