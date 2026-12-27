// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const nodeRequire = createRequire(import.meta.url);
const packageRoot = resolve(dirname(new URL(import.meta.url).pathname), '..', '..');
const packageJson = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8')) as {
  main: string;
  module: string;
  types: string;
  exports: Record<string, unknown>;
};

/** Concrete (non-glob) file strings referenced by the package manifest. */
function collectConcreteTargets(manifest: {
  main: string;
  module: string;
  types: string;
  exports: Record<string, unknown>;
}): string[] {
  const targets = new Set<string>();
  const visit = (value: unknown): void => {
    if (typeof value === 'string') {
      if (!value.includes('*')) targets.add(value);
    } else if (value !== null && typeof value === 'object') {
      for (const nested of Object.values(value)) visit(nested);
    }
  };
  visit(manifest.main);
  visit(manifest.module);
  visit(manifest.types);
  visit(manifest.exports);
  return [...targets];
}

/** Manifest targets that are missing on disk (after a build). */
function findMissingTargets(manifest: Parameters<typeof collectConcreteTargets>[0]): string[] {
  return collectConcreteTargets(manifest).filter(
    (relative) => !existsSync(join(packageRoot, relative)),
  );
}

/**
 * Subpaths exercised end-to-end. `'.'` is the root entry; the deep
 * paths also exercise the wildcard `"./*"` export pattern. Only
 * browser-free leaves are functional-loaded — the root bundles pull in
 * Fluent/SPFx which need the SharePoint host beyond what a smoke test
 * should stub (their files are still checked for existence above).
 */
const FUNCTIONAL_SUBPATHS: { subpath: string; exports: string[] }[] = [
  {
    subpath: './utils/graphPeople',
    exports: ['toGraphUserEndpoint', 'mapGraphCollectionToPeoplePage', 'MAX_GRAPH_PAGE_SIZE'],
  },
  {
    subpath: './utils/graphUserFilter',
    exports: ['buildGraphPeopleFilter', 'GRAPH_FILTER_MAX_CLAUSE_COUNT'],
  },
  {
    subpath: './utils/GraphPersonMapper',
    exports: ['mapGraphDirectoryObjectToPerson', 'GRAPH_USER_ODATA_TYPE'],
  },
  {
    subpath: './utils/peopleErrors',
    exports: ['createPeopleServiceError', 'isPeopleServiceError'],
  },
];

describe('package export smoke (run after npm run build)', () => {
  it('every manifest target exists on disk', () => {
    const missing = findMissingTargets(packageJson);
    expect(missing, `run npm run build:lib first — missing: ${missing.join(', ')}`).toEqual([]);
  });

  it('CJS conditions resolve through the exports map to real files', () => {
    for (const { subpath } of FUNCTIONAL_SUBPATHS) {
      const resolved = nodeRequire.resolve(`@spteck/spfx-react-controls/${subpath.replace('./', '')}`);
      expect(resolved.endsWith('.cjs'), `${subpath}: expected a CJS artifact`).toBe(true);
      expect(existsSync(resolved)).toBe(true);
    }
  });

  it('declares the ThemePicker and ThemeManager entrypoints with dist artifacts', () => {
    // The independent ThemePicker control and the composed ThemeManager are
    // top-level entrypoints (browser bundles — existence-checked only).
    for (const subpath of ['./theme-picker', './theme-manager']) {
      const entry = packageJson.exports[subpath] as { types?: string } | undefined;
      expect(entry, `${subpath} missing from the exports map`).toBeDefined();
      expect(entry?.types, `${subpath} missing types`).toContain('theme');
    }
    // Both entrypoint sources must exist so the build emits their artifacts.
    expect(existsSync(join(packageRoot, 'src', 'theme-picker.ts'))).toBe(true);
    expect(existsSync(join(packageRoot, 'src', 'theme-manager.ts'))).toBe(true);
  });

  it.each([
    ['typographyControl/index', 'TypographyControl/index'],
    ['userCard/index', 'UserCard/index'],
    ['adaptiveCardHost/fluentUI/HostConfig', 'AdaptiveCardHost/FluentUI/HostConfig'],
    ['worldMap/marker', 'WorldMap/Marker'],
  ])('resolves the legacy component subpath %s to %s', (legacy, canonical) => {
    const resolveComponent = (path: string): string =>
      nodeRequire.resolve(`@spteck/spfx-react-controls/components/${path}`);
    expect(resolveComponent(legacy)).toBe(resolveComponent(canonical));
  });

  it('the built CJS leaves load and expose their public surface', () => {
    for (const { subpath, exports } of FUNCTIONAL_SUBPATHS) {
      const loaded = nodeRequire(`@spteck/spfx-react-controls/${subpath.replace('./', '')}`);
      for (const name of exports) {
        expect(loaded, `${subpath} missing export ${name}`).toHaveProperty(name);
      }
    }
  });

  it('the built ESM leaves import and expose their public surface', async () => {
    for (const { subpath, exports } of FUNCTIONAL_SUBPATHS) {
      const absolutePath = join(packageRoot, 'dist', `${subpath.replace('./', '')}.mjs`);
      const loaded = (await import(absolutePath)) as Record<string, unknown>;
      for (const name of exports) {
        expect(loaded, `${subpath} missing export ${name}`).toHaveProperty(name);
      }
    }
  });

  it('fails the smoke when a manifest target is missing (negative control)', () => {
    // Proves `findMissingTargets` detects broken manifests rather than
    // silently passing, without mutating anything on disk.
    const brokenManifest = {
      main: './dist/index.cjs',
      module: './dist/index.mjs',
      types: './dist/does-not-exist.d.ts',
      exports: { '.': { require: './dist/also-missing.cjs' } },
    };
    expect(findMissingTargets(brokenManifest).sort()).toEqual([
      './dist/also-missing.cjs',
      './dist/does-not-exist.d.ts',
    ]);
  });

  it('rejects subpaths that the exports map does not declare (negative control)', () => {
    expect(() =>
      nodeRequire.resolve('@spteck/spfx-react-controls/package.json'),
    ).toThrow();
    expect(() =>
      nodeRequire.resolve('@spteck/spfx-react-controls/utils/not-a-module'),
    ).toThrow();
  });
});
