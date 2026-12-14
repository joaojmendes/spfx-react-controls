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
 * ## Free-text vs. OData filter expressions
 *
 * This module **only** compiles untrusted free text into escaped filter
 * clauses; it never parses or passes through OData expressions. The
 * contracts-level helpers in `personSearchFilter`
 * (`isODataFilterExpression`, `resolveSearchRequest` with
 * `allowODataFilter`) serve a different, host-owned flow where an explicit
 * OData expression is trusted by the host — that path must never reach
 * `GET /users` free-text compilation, and this builder deliberately has no
 * passthrough branch.
 *
 * ## Emitted free-text clauses (all over one escaped, trimmed term)
 *
 * | Operator      | Properties |
 * | ------------- | ---------- |
 * | `startswith`  | companyName, displayName, givenName, surname, jobTitle, mail, mailNickname, mobilePhone, officeLocation, onPremisesSamAccountName, userPrincipalName |
 * | `endswith`    | mail, userPrincipalName |
 * | `eq`          | department; plus `userType` when the term is `member`/`guest`, and `id` when the term is a GUID |
 *
 * Graph semantics relied on by this list (per the "Support for filter by
 * properties of directory objects" tables in the advanced-query docs):
 * `displayName`, `givenName`, `surname`, `jobTitle`, `mail`,
 * `mailNickname`, `department` and `userPrincipalName` support
 * `eq`/`startswith` by default; `endswith` is supported **only** on
 * `mail` and `userPrincipalName`, and only with advanced query parameters
 * (`ConsistencyLevel: eventual` + `$count=true`, which the directory
 * query path always sends); `companyName`, `mobilePhone`, `officeLocation`
 * and `onPremisesSamAccountName` require advanced query parameters for
 * both operators. All Graph string functions are case-insensitive, so
 * value variants would only duplicate identical clauses.
 *
 * ## Intentionally excluded (with reasons)
 *
 * Exclusions keep the free-text OR chain inside the internal clause cap
 * and free-text semantics predictable. Where Graph does support a
 * property, the reason for exclusion is stated precisely:
 *
 * - `city`, `country` — DO support default `eq`/`startswith` per the docs
 *   table, but they are geo/location fields, out of the free-text
 *   name/contact subset, and adding them would exceed the internal clause
 *   cap with marginal search value.
 * - `state` — `eq` only (no `startswith`), so a free-text prefix search
 *   over it would 400; exact-match semantics do not suit free text.
 * - `postalCode`, `streetAddress`, `faxNumber` — advanced-query
 *   `eq`/`startswith` only; excluded to keep query cost and surface
 *   predictable.
 * - `employeeId` — `eq` only (default and advanced); exact-match style,
 *   not prefix search.
 * - `employeeType`, `preferredLanguage`, `usageLocation` — advanced-query
 *   `eq` (`usageLocation` also `startswith`, excluded for the same cost
 *   reason as above); out of the name/contact free-text subset.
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