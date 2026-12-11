import { describe, expect, it } from 'vitest';
import {
  SEARCH_ENDSWITH_PROPERTIES,
  SEARCH_STARTSWITH_PROPERTIES,
  SEARCH_VALUE_VARIANT_LIMIT,
  buildPersonSearchFilter,
  escapeODataStringLiteral,
  getExactSearchProperties,
  getPortugueseDiacriticHints,
  getSearchValueVariants,
  isODataFilterExpression,
  resolveSearchRequest,
  toSearchTitleCase,
} from './personSearchFilter';

describe('escape helpers (regression against source m365-widgets)', () => {
  it("escapes single quotes by doubling them and trims whitespace", () => {
    expect(escapeODataStringLiteral(" O'Brien ")).toBe("O''Brien");
  });

  it('leaves plain values untouched', () => {
    expect(escapeODataStringLiteral('Adele Vance')).toBe('Adele Vance');
  });

  it('converts values to title case', () => {
    expect(toSearchTitleCase('joão mendes da silva')).toBe('João Mendes Da Silva');
    expect(toSearchTitleCase("o'brien")).toBe("O'Brien");
  });

  it('produces the standalone e → é diacritic hint', () => {
    expect(getPortugueseDiacriticHints('e')).toEqual(['é']);
    expect(getPortugueseDiacriticHints('gestao de contas')).toEqual([]);
  });

  it('caps expanded variants at the limit', () => {
    const variants = getSearchValueVariants('joão mendes');
    expect(variants.length).toBeLessThanOrEqual(SEARCH_VALUE_VARIANT_LIMIT);
    expect(variants).toContain('joão mendes');
    expect(variants).toContain('JOÃO MENDES');
  });

  it('expands the é hint into variants', () => {
    expect(getSearchValueVariants('e')).toEqual(['e', 'E', 'é', 'É']);
  });
});

describe('isODataFilterExpression', () => {
  it('detects operator markers', () => {
    expect(isODataFilterExpression("department eq 'IT'")).toBe(true);
    expect(isODataFilterExpression("startswith(displayName,'A')")).toBe(true);
    expect(isODataFilterExpression("jobTitle ne 'Intern'")).toBe(true);
    expect(isODataFilterExpression("mail endswith '.com' or department eq 'IT'")).toBe(true);
  });

  it('returns false for plain search terms that merely contain operator-like words', () => {
    expect(isODataFilterExpression('adele vance')).toBe(false);
    expect(isODataFilterExpression('equalize')).toBe(false);
    expect(isODataFilterExpression('Ortega')).toBe(false);
    expect(isODataFilterExpression('andres')).toBe(false);
    expect(isODataFilterExpression('orleans')).toBe(false);
    expect(isODataFilterExpression('nottingham')).toBe(false);
    // Note: "gt <term>" *is* a valid OData comparison form (greater-than),
    // so operator-prefixed free text requires allowODataFilter to round-trip.
  });
});

describe('buildPersonSearchFilter empty terms', () => {
  it('returns an empty filter for empty or whitespace-only terms', () => {
    expect(buildPersonSearchFilter('')).toBe('');
    expect(buildPersonSearchFilter('   ')).toBe('');
    expect(buildPersonSearchFilter('\t\n ')).toBe('');
  });
});

describe('resolveSearchRequest', () => {
  it('resolves empty or whitespace-only terms to no request', () => {
    expect(resolveSearchRequest('')).toEqual({ kind: 'none' });
    expect(resolveSearchRequest('   ')).toEqual({ kind: 'none' });
    expect(resolveSearchRequest('', { allowODataFilter: true })).toEqual({ kind: 'none' });
  });

  it('compiles free-text terms into an escaped filter', () => {
    const request = resolveSearchRequest("a' OR '1'='1");
    expect(request.kind).toBe('filter');
    if (request.kind !== 'filter') {
      throw new Error('unreachable');
    }
    expect(request.odataPassthrough).toBe(false);
    expect(request.filter).toContain("'a'' OR ''1''=''1'");
  });

  it('passes OData through only when explicitly allowed', () => {
    const passthrough = resolveSearchRequest("department eq 'IT'", {
      allowODataFilter: true,
    });
    expect(passthrough).toEqual({
      kind: 'filter',
      filter: "department eq 'IT'",
      odataPassthrough: true,
    });
  });

  it('escapes operator-like terms when passthrough is disabled', () => {
    const escaped = resolveSearchRequest("department eq 'IT'", {
      allowODataFilter: false,
    });
    expect(escaped.kind).toBe('filter');
    if (escaped.kind !== 'filter') {
      throw new Error('unreachable');
    }
    expect(escaped.odataPassthrough).toBe(false);
    expect(escaped.filter).toContain("'department eq ''IT'''");
  });

  it('treats free-text terms as free text even with allowODataFilter', () => {
    const request = resolveSearchRequest('adele vance', { allowODataFilter: true });
    expect(request.kind).toBe('filter');
    if (request.kind !== 'filter') {
      throw new Error('unreachable');
    }
    expect(request.odataPassthrough).toBe(false);
    expect(request.filter).toContain("startswith(displayName,'adele vance')");
  });
});

describe('getExactSearchProperties', () => {
  it('always includes department', () => {
    expect(getExactSearchProperties('whatever')).toEqual(['department']);
  });

  it('adds userType for member/guest terms', () => {
    expect(getExactSearchProperties('Member')).toContain('userType');
    expect(getExactSearchProperties('guest')).toContain('userType');
  });

  it('adds id for GUID terms', () => {
    const guid = '11111111-2222-3333-4444-555555555555';
    expect(getExactSearchProperties(guid)).toContain('id');
  });
});

describe('buildPersonSearchFilter', () => {
  it('covers every startswith and endswith property', () => {
    const filter = buildPersonSearchFilter('adele');
    SEARCH_STARTSWITH_PROPERTIES.forEach((property) => {
      expect(filter).toContain(`startswith(${property},'adele')`);
    });
    SEARCH_ENDSWITH_PROPERTIES.forEach((property) => {
      expect(filter).toContain(`endswith(${property},'adele')`);
    });
  });

  it('escapes hostile input by doubling quotes', () => {
    const escaped = escapeODataStringLiteral("a' OR '1'='1");
    expect(escaped).toBe("a'' OR ''1''=''1");
    const filter = buildPersonSearchFilter("a' OR '1'='1");
    expect(filter).toContain("'a'' OR ''1''=''1'");
  });

  it('embeds phone filters when the term looks like a phone number', () => {
    const filter = buildPersonSearchFilter('21 99999-1234');
    expect(filter).toContain('startswith(mobilePhone,');
    expect(filter).toContain('businessPhones/any(');
  });

  it('omits phone filters for plain names', () => {
    expect(buildPersonSearchFilter('adele')).not.toContain('businessPhones/any(');
  });
});