import { describe, expect, it } from 'vitest';
import {
  PHONE_SEARCH_MIN_DIGITS,
  buildPhoneSearchFilter,
  getPhoneDigits,
  getPhoneSearchValueVariants,
  isPhoneSearchTerm,
  personMatchesPhoneSearch,
} from './phoneSearch';

describe('getPhoneDigits / isPhoneSearchTerm', () => {
  it('extracts digits only', () => {
    expect(getPhoneDigits('+55 (21) 99999-1234')).toBe('5521999991234');
  });

  it('accepts phone-like terms with at least the minimum digits', () => {
    expect(isPhoneSearchTerm('21 99999-1234')).toBe(true);
    expect(isPhoneSearchTerm('+351 912 345 678')).toBe(true);
    expect(isPhoneSearchTerm('12')).toBe(false);
  });

  it('rejects terms with non-phone characters', () => {
    expect(isPhoneSearchTerm('999 adele')).toBe(false);
    expect(isPhoneSearchTerm('abc')).toBe(false);
  });

  it('exports the digit floor', () => {
    expect(PHONE_SEARCH_MIN_DIGITS).toBeGreaterThanOrEqual(1);
  });
});

describe('getPhoneSearchValueVariants', () => {
  it('adds + and 00 international formats for raw digits', () => {
    const variants = getPhoneSearchValueVariants('21 99999-1234');
    expect(variants).toContain('+21999991234');
    expect(variants).toContain('0021999991234');
    expect(variants).toContain('21999991234');
  });

  it('normalizes a leading + to a 00 variant only', () => {
    const variants = getPhoneSearchValueVariants('+351912345678');
    expect(variants).toContain('00351912345678');
    expect(variants).not.toContain('+00351912345678');
  });

  it('normalizes a leading 00 to a + variant only', () => {
    const variants = getPhoneSearchValueVariants('00351912345678');
    expect(variants).toContain('+351912345678');
    expect(variants).not.toContain('0000351912345678');
  });
});

describe('buildPhoneSearchFilter', () => {
  it('returns an empty filter for non-phone terms', () => {
    expect(buildPhoneSearchFilter('adele')).toBe('');
  });

  it('covers mobile, fax and business phones per variant', () => {
    const filter = buildPhoneSearchFilter('21 99999-1234');
    expect(filter).toContain("startswith(mobilePhone,");
    expect(filter).toContain('startswith(faxNumber,');
    expect(filter).toContain("businessPhones/any(b:startswith(b,");
  });
});

describe('personMatchesPhoneSearch', () => {
  it('matches digits across all candidate numbers', () => {
    expect(personMatchesPhoneSearch(['+55 21 9999-1234', undefined], '219999')).toBe(true);
    expect(personMatchesPhoneSearch([undefined, '+351 912 345 678'], '912345')).toBe(true);
  });

  it('does not match when digits differ or are missing', () => {
    expect(personMatchesPhoneSearch(['+55 21 9999-1234'], '111')).toBe(false);
    expect(personMatchesPhoneSearch([undefined], '123')).toBe(false);
    expect(personMatchesPhoneSearch(['+55 21 1234'], '')).toBe(false);
  });
});