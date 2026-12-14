// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';

/**
 * Naming-convention audit (Phase A.4.0b, item 1): public model contracts
 * must be `I`-prefixed **interfaces** or `T`-prefixed **type aliases**.
 *
 * Legacy declarations pre-dating this rule are frozen in the allow-list
 * below. The allow-list may only shrink — adding a new entry for a new
 * violation is a review rejection.
 */
const LEGACY_ALLOWLIST: ReadonlySet<string> = new Set([
  'AIAssistantConfig',
  'AIAssistantMessage',
  'ExportDataFetcher',
  'IUseFluentEmojiResult',
  'ParsedAIResponse',
  'ParserOptions',
  'TeamsReactionImageStyle',
  'UseAIAssistantResult',
  'UseAIAssistantParserReturn',
]);

/** Legacy `I`-less interface names (frozen; convert on next API touch). */
const LEGACY_INTERFACE_ALLOWLIST: ReadonlySet<string> = new Set([
  'AIAssistantConfig',
  'AIAssistantMessage',
  'ParsedAIResponse',
  'ParserOptions',
]);

const MODELS_DIR = __dirname;

interface IDeclaration {
  file: string;
  kind: 'interface' | 'type' | 'enum';
  name: string;
}

function collectDeclarations(): IDeclaration[] {
  const declarations: IDeclaration[] = [];
  for (const file of readdirSync(MODELS_DIR)) {
    if (!file.endsWith('.ts') || file === 'index.ts' || file.endsWith('.test.ts')) {
      continue;
    }
    const source = readFileSync(join(MODELS_DIR, file), 'utf8');
    // Only direct declarations count; `export type { X } from '...'`
    // re-exports keep their original declaration's prefix by construction.
    for (const match of source.matchAll(/^export (interface|type|enum) ([A-Za-z0-9_]+)/gm)) {
      declarations.push({ file, kind: match[1] as IDeclaration['kind'], name: match[2] });
    }
  }
  return declarations;
}

describe('model naming convention (I-interface / T-type-alias)', () => {
  const declarations = collectDeclarations();

  it('finds model declarations', () => {
    expect(declarations.length).toBeGreaterThan(40);
  });

  it.each(declarations.filter((d) => d.kind === 'interface'))(
    'interface $name is I-prefixed',
    (decl) => {
      if (LEGACY_INTERFACE_ALLOWLIST.has(decl.name)) {
        return; // frozen legacy name; convert on the next API touch
      }
      expect(decl.name).toMatch(/^I[A-Z]/);
    },
  );

  it.each(declarations.filter((d) => d.kind === 'type'))(
    'type alias $name is T-prefixed or legacy-allow-listed',
    (decl) => {
      if (LEGACY_ALLOWLIST.has(decl.name)) {
        return; // frozen legacy name; convert on the next API touch
      }
      expect(decl.name, `${decl.file}: new type aliases must use the T prefix`).toMatch(/^[T][A-Z]/);
    },
  );

  it('keeps enums unprefixed (stable runtime object, no I/T rule)', () => {
    const enums = declarations.filter((d) => d.kind === 'enum');
    expect(enums.map((d) => d.name)).toContain('PeopleServiceErrorCode');
    for (const decl of enums) {
      expect(decl.name).not.toMatch(/^I[A-Z]/);
    }
  });

  it('converts the phase contracts to interfaces (regression: A.4.0b/4.0c)', () => {
    // These props contracts were type aliases in earlier phases; they
    // must be interfaces carrying the I prefix.
    for (const name of ['IOrganizationChartProps', 'ICompanyDirectoryProps']) {
      const source = readFileSync(join(MODELS_DIR, `${name}.ts`), 'utf8');
      expect(source, name).toMatch(new RegExp(`export interface ${name}\\b`));
      expect(source, name).not.toMatch(new RegExp(`export type ${name}\\b`));
    }
  });

  it('keeps the person-card action map a T-prefixed type alias (regression: A.4.0c)', () => {
    // `TPersonCardActions` is a mapped Record, not a contract: an empty
    // interface extending it was explicitly rejected in review.
    const source = readFileSync(join(MODELS_DIR, 'TPersonCardActions.ts'), 'utf8');
    expect(source).toMatch(/export type TPersonCardActions\b/);
    expect(source).not.toMatch(/export interface TPersonCardActions\b/);
    expect(existsSync(join(MODELS_DIR, 'IPersonCardActions.ts'))).toBe(false);
  });
});