// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { escapeODataStringLiteral } from './personSearchFilter';

/**
 * Phone-number search helpers, shared by the Graph-backed data hooks.
 * Ported from the source `m365-widgets` directory without widget coupling.
 */

/** Minimum number of digits required before a term is treated as a phone search. */
export const PHONE_SEARCH_MIN_DIGITS = 3;

/** Extracts the digit characters of a phone-like string. */
export function getPhoneDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * True when the term consists only of phone characters
 * (digits, spaces, parentheses, plus, minus, dot, slash) and contains at
 * least `PHONE_SEARCH_MIN_DIGITS` digits.
 */
export function isPhoneSearchTerm(searchTerm: string): boolean {
  const trimmedSearchTerm = searchTerm.trim();
  const digits = getPhoneDigits(trimmedSearchTerm);

  return (
    digits.length >= PHONE_SEARCH_MIN_DIGITS &&
    /^[\d\s()+\-./]+$/.test(trimmedSearchTerm)
  );
}

/**
 * International-format variants (`+…`, `00…`, raw digits) of a phone term,
 * OData-escaped, so both stored formats can be matched with `startswith`.
 */
export function getPhoneSearchValueVariants(searchTerm: string): string[] {
  const trimmedSearchTerm = searchTerm.trim();
  const digits = getPhoneDigits(trimmedSearchTerm);
  const variants = new Set<string>([trimmedSearchTerm, digits]);

  if (trimmedSearchTerm.startsWith('+')) {
    variants.add(`00${digits}`);
  } else if (trimmedSearchTerm.startsWith('00') && digits.length > 2) {
    variants.add(`+${digits.slice(2)}`);
  } else {
    variants.add(`+${digits}`);
    variants.add(`00${digits}`);
  }

  return Array.from(variants).filter(Boolean).map(escapeODataStringLiteral);
}

/**
 * OData `or`-joined filter covering mobile, fax and business phones for a
 * phone-search term. Returns an empty string when the term is not a phone
 * search.
 */
export function buildPhoneSearchFilter(searchTerm: string): string {
  if (!isPhoneSearchTerm(searchTerm)) {
    return '';
  }

  return getPhoneSearchValueVariants(searchTerm)
    .flatMap((searchValue) => [
      `startswith(mobilePhone,'${searchValue}')`,
      `startswith(faxNumber,'${searchValue}')`,
      `businessPhones/any(b:startswith(b,'${searchValue}'))`,
    ])
    .join(' or ');
}

/** True when any of the candidate numbers contains the searched digits. */
export function personMatchesPhoneSearch(
  phoneNumbers: Array<string | undefined | null>,
  searchDigits: string,
): boolean {
  if (!searchDigits) {
    return false;
  }

  return phoneNumbers
    .filter(Boolean)
    .some((phoneNumber) => getPhoneDigits(phoneNumber ?? '').includes(searchDigits));
}