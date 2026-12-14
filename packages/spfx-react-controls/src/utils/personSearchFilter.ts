// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Pure OData filter builders for people searches.
 *
 * These helpers are transport-agnostic: the Graph-backed data hooks (and
 * unit tests) can reuse them without pulling in SPFx or widget infrastructure.
 * The behaviour mirrors the battle-tested builders from the source
 * `m365-widgets` CompanyDirectory, minus the Graph client coupling.
 */

/** Properties searched with `startswith` for a free-text term. */
export const SEARCH_STARTSWITH_PROPERTIES: readonly string[] = [
  'city',
  'companyName',
  'country',
  'displayName',
  'employeeId',
  'employeeType',
  'faxNumber',
  'givenName',
  'jobTitle',
  'mail',
  'mailNickname',
  'mobilePhone',
  'officeLocation',
  'onPremisesSamAccountName',
  'onPremisesUserPrincipalName',
  'postalCode',
  'preferredLanguage',
  'state',
  'streetAddress',
  'surname',
  'usageLocation',
  'userPrincipalName',
] as const;

/** Properties searched with `endswith` (email-like values). */
export const SEARCH_ENDSWITH_PROPERTIES: readonly string[] = [
  'mail',
  'userPrincipalName',
] as const;

/** Properties searched with `startswith` for alternate value variants. */
export const SEARCH_VALUE_VARIANT_PROPERTIES: readonly string[] = [
  'displayName',
  'givenName',
  'surname',
  'mail',
  'mailNickname',
  'userPrincipalName',
] as const;

/** Properties matched exactly (`eq`) for a free-text term. */
export const SEARCH_EXACT_PROPERTIES: readonly string[] = ['department'] as const;

/** Maximum number of case/diacritic variants expanded per search term. */
export const SEARCH_VALUE_VARIANT_LIMIT = 8;

import { buildPhoneSearchFilter } from './phoneSearch';

/**
 * OData operators (with any allowed whitespace) that mark a term as already
 * being a filter expression rather than free text.
 *
 * Detection is anchored to expression structure — operators followed by a
 * comparison target, or function-call syntax — so plain names such as
 * "Equalize", "Ortega" or "Vance jr and Co" are **not** mistaken for
 * filters and are always escaped.
 */
export const ODATA_FILTER_PATTERNS: readonly RegExp[] = [
  // Binary comparison operators followed by a value or property.
  /\b(eq|ne|gt|ge|lt|le)\s+(?=\S)/i,
  // Logical operators joining two operands ("not " requires a space so
  // words like "Nottingham" are never matched).
  /\b(and|or)\s+(?=\S)/i,
  /\bnot\s+(?=\S)/,
  // Grouping / function / collection syntax.
  /^[!(]/,
  /[a-z]\s*\(/i, // anyName( — function or navigation call.
  /\//, // contains any path navigation.
] as const;

/** Escapes a string literal for safe embedding in an OData filter. */
export function escapeODataStringLiteral(value: string): string {
  return value.trim().replace(/'/g, "''");
}

/** Converts a search value to Title Case while preserving accents. */
export function toSearchTitleCase(value: string): string {
  return value
    .toLowerCase()
    .replace(/(^|[\s.'_-])([a-z])/g, (_match, prefix: string, letter: string) =>
      `${prefix}${letter.toUpperCase()}`,
    );
}

/** Keeps the case treatment of the original replacement (upper/lower/mixed). */
function preserveReplacementCase(match: string, replacement: string): string {
  return match === match.toUpperCase() ? replacement.toUpperCase() : replacement;
}

/**
 * Portuguese diacritic hint variants for the most common accented suffixes.
 *
 * The source implementation used `\b…\b` word boundaries for the `ãos`,
 * `ões` and `ão` hints, which can never match inside unaccented words like
 * "gestao" (so they produced no hints in production either). This port
 * drops those three ineffective rules and keeps `e → é`, which behaves as
 * shipped when the term is the standalone conjunction "e".
 */
export function getPortugueseDiacriticHints(value: string): string[] {
  return [value.replace(/\be\b/gi, (m) => preserveReplacementCase(m, 'é'))].filter(
    (hint) => hint !== value,
  );
}

/**
 * Case/diacritic variants of a search term, OData-escaped and capped at
 * `SEARCH_VALUE_VARIANT_LIMIT`.
 */
export function getSearchValueVariants(searchTerm: string): string[] {
  const searchValue = searchTerm.trim();
  const variants = new Set<string>();

  [
    searchValue,
    searchValue.toLowerCase(),
    searchValue.toUpperCase(),
    toSearchTitleCase(searchValue),
  ]
    .filter(Boolean)
    .forEach((variant) => variants.add(variant));

  Array.from(variants).forEach((variant) => {
    getPortugueseDiacriticHints(variant).forEach((hint) => variants.add(hint));
  });

  return Array.from(variants)
    .slice(0, SEARCH_VALUE_VARIANT_LIMIT)
    .map(escapeODataStringLiteral);
}

/**
 * True when the value already looks like an OData filter expression.
 *
 * Detection requires structural operator syntax (see
 * {@link ODATA_FILTER_PATTERNS}) — free-text terms that merely *contain*
 * operator-like words stay free text and are safely escaped downstream.
 */
export function isODataFilterExpression(value: string): boolean {
  const trimmedValue = value.trim();
  return ODATA_FILTER_PATTERNS.some((pattern) => pattern.test(trimmedValue));
}

/**
 * Resolves a search term into an explicit people-search request.
 *
 * Rules:
 * - Empty / whitespace-only terms resolve to `undefined`: callers must
 *   treat "no term" as "don't search" rather than building a filter that
 *   matches everything (or nothing).
 * - When `allowODataFilter` is `true`, an explicit host-supplied OData
 *   expression (as detected by {@link isODataFilterExpression}) is passed
 *   through **verbatim** — the host owns its trustworthiness.
 * - Otherwise the term is always treated as free text and compiled into the
 *   escaped multi-property filter by {@link buildPersonSearchFilter};
 *   even a "trusted" user typing `department eq 'IT'` in a search box is
 *   escaped, never injected.
 */
export function resolveSearchRequest(
  searchTerm: string,
  options?: { allowODataFilter?: boolean },
): { kind: 'none' } | { kind: 'filter'; filter: string; odataPassthrough: boolean } {
  const trimmedValue = searchTerm.trim();
  if (!trimmedValue) {
    return { kind: 'none' };
  }

  if (options?.allowODataFilter && isODataFilterExpression(trimmedValue)) {
    return { kind: 'filter', filter: trimmedValue, odataPassthrough: true };
  }

  return {
    kind: 'filter',
    filter: buildPersonSearchFilter(trimmedValue),
    odataPassthrough: false,
  };
}

function buildPropertyFilter(
  property: string,
  operator: 'eq' | 'startswith' | 'endswith',
  searchValue: string,
): string {
  if (operator === 'eq') {
    return `${property} eq '${searchValue}'`;
  }

  return `${operator}(${property},'${searchValue}')`;
}

function isGuidValue(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

/** Exact-match properties, extended with `userType` and GUID detection. */
export function getExactSearchProperties(searchTerm: string): string[] {
  const properties: string[] = [...SEARCH_EXACT_PROPERTIES];
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  if (normalizedSearchTerm === 'member' || normalizedSearchTerm === 'guest') {
    properties.push('userType');
  }

  if (isGuidValue(normalizedSearchTerm)) {
    properties.push('id');
  }

  return properties;
}

/**
 * Builds the comprehensive free-text OData filter for people searches:
 * startswith/endswith over the property lists, exact matches for
 * department/userType/id, phone filters, and variant-expansion on
 * name-like properties.
 */
export function buildPersonSearchFilter(searchTerm: string): string {
  const trimmedValue = searchTerm.trim();
  if (!trimmedValue) {
    return '';
  }

  const [searchValue, ...alternateSearchValues] = getSearchValueVariants(trimmedValue);
  const filters = new Set<string>();

  SEARCH_STARTSWITH_PROPERTIES.forEach((property) =>
    filters.add(buildPropertyFilter(property, 'startswith', searchValue)),
  );
  SEARCH_ENDSWITH_PROPERTIES.forEach((property) =>
    filters.add(buildPropertyFilter(property, 'endswith', searchValue)),
  );
  getExactSearchProperties(searchTerm).forEach((property) =>
    filters.add(buildPropertyFilter(property, 'eq', searchValue)),
  );
  const phoneFilter = buildPhoneSearchFilter(searchTerm);
  if (phoneFilter) {
    filters.add(phoneFilter);
  }
  alternateSearchValues.forEach((alternateSearchValue) => {
    SEARCH_VALUE_VARIANT_PROPERTIES.forEach((property) =>
      filters.add(buildPropertyFilter(property, 'startswith', alternateSearchValue)),
    );
  });

  return Array.from(filters).join(' or ');
}