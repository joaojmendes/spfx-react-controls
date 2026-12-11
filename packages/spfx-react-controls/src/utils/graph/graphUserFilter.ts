// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { escapeODataStringLiteral } from '../../../people/personSearchFilter';

/**
 * Graph v1.0-specific free-text filter builder for the directory `getPeople`
 * listing, audited against Microsoft's Advanced Query / user resource
 * documentation.
 *
 * Why this module exists (and why the shared `personSearchFilter` utilities
 * are not used here):
 *
 * The shared contracts-level builder is transport-agnostic and mirrors the
 * source CompanyDirectory's historical property lists. Several of those
 * properties or operators are **not** valid `GET /users` `$filter` clauses
 * in Microsoft Graph v1.0 production, so Graph rejects the whole request
 * with HTTP 400. This builder restricts free-text search to the confirmed
 * filterable subset, keeping OR-clause counts small (Graph limits filter
 * complexity) while preserving safe escaping and single percent-encoding.
 *
 * ## Supported free-text properties (all `startswith` unless noted)
 *
 * | Operator      | Properties |
 * | ------------- | ---------- |
 * | `startswith`  | companyName, displayName, givenName, surname, jobTitle, mail, mailNickname, mobilePhone, officeLocation, onPremisesSamAccountName, userPrincipalName |
 * | `endswith`    | mail, userPrincipalName |
 * | `eq`          | department; plus `userType` when the term is `member`/`guest`, and `id` when the term is a GUID |
 *
 * ## Intentionally excluded (with reasons)
 *
 * - `city`, `country`, `state`, `postalCode`, `streetAddress` — not
 *   top-level user resource properties; they live under
 *   `physicalOfficeAddress` and require navigation syntax, which is outside
 *   the confirmed free-text subset.
 * - `employeeId`, `employeeType`, `usageLocation`, `faxNumber`,
 *   `preferredLanguage` — not part of the confirmed filterable user subset
 *   (flagged by independent production review; several are not user
 *   resource properties in Graph v1.0 at all).
 * - `businessPhones` — collection-typed property; string functions over it
 *   are outside the confirmed subset. Phone lookup belongs to the optional
 *   `searchByPhone` contract member, not free-text.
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

/** Upper bound on compiled OR clauses (guards against accidental bloat). */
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

  return clauses.map(({ operator, property }) =>
    buildPropertyClause(property, operator, searchValue),
  ).join(' or ');
}