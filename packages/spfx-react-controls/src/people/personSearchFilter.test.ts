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
  });

  it('returns false for plain search terms', () => {
    expect(isODataFilterExpression('adele vance')).toBe(false);
    expect(isODataFilterExpression('equalize')).toBe(false);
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