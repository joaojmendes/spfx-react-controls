// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { describe, it, expect } from 'vitest';
import {
  buildGraphPeopleFilter,
  GRAPH_FILTER_STARTS_WITH_PROPERTIES,
  GRAPH_FILTER_ENDS_WITH_PROPERTIES,
  GRAPH_FILTER_EXACT_PROPERTIES,
  GRAPH_FILTER_UNSUPPORTED_PROPERTIES,
  GRAPH_FILTER_MAX_CLAUSE_COUNT,
} from './graphUserFilter';

/** Extracts every `operator(property` clause from a compiled filter. */
function extractClauses(filter: string): { operator: string; property: string }[] {
  return Array.from(filter.matchAll(/(startswith|endswith)\((\w+),|(\w+) eq '/g)).map(
    (match) => ({
      operator: match[1] ?? 'eq',
      property: match[2] ?? match[3],
    }),
  );
}

describe('buildGraphPeopleFilter', () => {
  it('compiles a free-text term into allow-listed clauses only', () => {
    const filter = buildGraphPeopleFilter('Ana');
    const clauses = extractClauses(filter);

    // Every emitted clause targets an allow-listed property with a
    // documented operator.
    const allowed = new Set([
      ...GRAPH_FILTER_STARTS_WITH_PROPERTIES.map((p) => `startswith:${p}`),
      ...GRAPH_FILTER_ENDS_WITH_PROPERTIES.map((p) => `endswith:${p}`),
      ...GRAPH_FILTER_EXACT_PROPERTIES.map((p) => `eq:${p}`),
    ]);
    for (const clause of clauses) {
      expect(allowed).toContain(`${clause.operator}:${clause.property}`);
    }

    expect(filter).toContain("startswith(displayName,'Ana')");
    expect(filter).toContain("endswith(mail,'Ana')");
    expect(filter).toContain("department eq 'Ana'");
  });

  it('never emits properties Graph v1.0 rejects (A.3.6a regression)', () => {
    const filter = buildGraphPeopleFilter('Ana');
    for (const unsupported of GRAPH_FILTER_UNSUPPORTED_PROPERTIES) {
      expect(filter).not.toContain(`${unsupported}`);
      expect(filter).not.toMatch(new RegExp(`\\(?${unsupported},`));
    }
    // Explicit regression examples from the production review.
    expect(filter).not.toContain('employeeId');
    expect(filter).not.toContain('employeeType');
    expect(filter).not.toContain('state');
    expect(filter).not.toContain('usageLocation');
  });

  it('escapes apostrophes as OData literals so terms cannot inject operators', () => {
    const filter = buildGraphPeopleFilter("O'Brien eq 'x'");
    // The injection attempt survives only inside one escaped literal.
    expect(filter).toContain("startswith(displayName,'O''Brien eq ''x''')");
    expect(filter).not.toMatch(/or\s+1 eq 1/);
  });

  it('keeps the OR clause count small (no value-variant expansion)', () => {
    const filter = buildGraphPeopleFilter('Ana');
    const clauseCount = filter.split(' or ').length;
    expect(clauseCount).toBeLessThanOrEqual(GRAPH_FILTER_MAX_CLAUSE_COUNT);
    // One clause per (operator, property) pair: no duplicated
    // property x value variant pairs (the contracts-level builder expands
    // up to 8 value variants per property).
    const pairs = extractClauses(filter).map((c) => `${c.operator}:${c.property}`);
    expect(new Set(pairs).size).toBe(pairs.length);
  });

  it('resolves empty and whitespace-only terms to an empty filter', () => {
    expect(buildGraphPeopleFilter('')).toBe('');
    expect(buildGraphPeopleFilter('   ')).toBe('');
    expect(buildGraphPeopleFilter('\t\n ')).toBe('');
  });

  it('adds eq clauses for member/guest userType and GUID id lookups', () => {
    expect(buildGraphPeopleFilter('member')).toContain("userType eq 'member'");
    expect(buildGraphPeopleFilter('Guest')).toContain("userType eq 'Guest'");
    expect(buildGraphPeopleFilter('Ana')).not.toContain('userType');

    const guid = '11111111-2222-3333-4444-555555555555';
    expect(buildGraphPeopleFilter(guid)).toContain("id eq '11111111-2222-3333-4444-555555555555'");
    expect(buildGraphPeopleFilter('Ana')).not.toContain('id eq');
  });

  it('trims surrounding whitespace from the search value', () => {
    expect(buildGraphPeopleFilter('  Ana  ')).toContain("startswith(displayName,'Ana')");
    expect(buildGraphPeopleFilter('  Ana  ')).not.toContain('%');
    expect(buildGraphPeopleFilter('  Ana  ')).not.toContain("'  Ana");
  });

  it('enforces the internal clause limit against the current allow-lists (A.4.0b)', () => {
    // Worst case adds both conditional eq properties (member/guest + GUID
    // cannot coincide in one term, but the guard must hold regardless).
    const worstCase =
      GRAPH_FILTER_STARTS_WITH_PROPERTIES.length +
      GRAPH_FILTER_ENDS_WITH_PROPERTIES.length +
      GRAPH_FILTER_EXACT_PROPERTIES.length +
      2;
    expect(worstCase).toBeLessThanOrEqual(GRAPH_FILTER_MAX_CLAUSE_COUNT);
    // The limit constant must match the worst-case plan exactly (both
    // conditional eq properties) — bumping either list without the
    // constant fails this test.
    expect(worstCase).toBe(GRAPH_FILTER_MAX_CLAUSE_COUNT);
    // Guid input compiles to base + one conditional eq clause: still within
    // the limit, and it exercises the guard's realistic worst path.
    const guid = '11111111-2222-3333-4444-555555555555';
    const clauses = extractClauses(buildGraphPeopleFilter(guid));
    expect(clauses.length).toBeLessThanOrEqual(GRAPH_FILTER_MAX_CLAUSE_COUNT);
    expect(clauses.length).toBe(
      GRAPH_FILTER_STARTS_WITH_PROPERTIES.length +
        GRAPH_FILTER_ENDS_WITH_PROPERTIES.length +
        GRAPH_FILTER_EXACT_PROPERTIES.length +
        1,
    );
  });
});