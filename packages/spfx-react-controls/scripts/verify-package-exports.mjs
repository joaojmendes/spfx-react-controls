// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Package export smoke test (Phase A.4.0b, item 6).
 *
 * `npm pack --dry-run` only proves files land in the tarball. This script
 * proves the built artifacts actually load and expose the package surface:
 *
 * 1. Every file referenced by `exports`/`main`/`module`/`types` exists.
 * 2. Root bundles load inside a worker with DOM + SPFx stubs:
 *    - CJS `require('./dist/index.cjs')` is a hard requirement.
 *    - ESM `import('./dist/index.mjs')` is best effort: Fluent's ESM
 *      barrels are not statically loadable under bare Node's CJS-to-ESM
 *      interop (consumers load this package through bundlers — the SPFx
 *      webpack runtime), so link-time interop failures are reported as a
 *      known limitation instead of a hard failure.
 * 3. The browser-free people-data ESM leaves (`dist/utils/*.mjs`) must
 *    import as a hard requirement.
 * 4. A functional ESM exercise of the people-data surface.
 *
 * Run after `npm run build` (or as part of the root `npm run verify`).
 * The worker thread keeps all global stubbing (window/document, module
 * resolution hooks) out of this process.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';
import { REQUIRED_RUNTIME_EXPORTS, PEOPLE_DATA_LEAF_MODULES } from './smoke-export-shared.mjs';

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'));

let failures = 0;
const fail = (message) => {
  failures += 1;
  console.error(`  ✖ ${message}`);
};
const ok = (message) => console.log(`  ✔ ${message}`);
const warn = (message) => console.warn(`  ⚠ ${message}`);

// ── 1. Manifest targets ──────────────────────────────────────────────────

console.log('verify-package-exports: manifest targets');
/** Skips `exports` glob patterns (e.g. `./*` → `./dist/*`). */
const isGlobTarget = (value) => value.includes('*');
const referencedFiles = new Set();
const collectConcrete = (value) => {
  if (typeof value === 'string') {
    if (!isGlobTarget(value)) referencedFiles.add(value);
  } else if (value && typeof value === 'object') {
    for (const nested of Object.values(value)) collectConcrete(nested);
  }
};
collectConcrete(pkg.main);
collectConcrete(pkg.module);
collectConcrete(pkg.types);
collectConcrete(pkg.exports);
for (const relative of referencedFiles) {
  if (!existsSync(join(packageRoot, relative))) {
    fail(`manifest references missing file: ${relative} (run npm run build --workspace @spteck/spfx-react-controls first)`);
  }
}
if (failures === 0) ok(`${referencedFiles.size} manifest targets present on disk`);

for (const subpath of ['.', './photo-album', './qr-code']) {
  const entry = subpath === '.' ? pkg.exports['.'] : pkg.exports[subpath];
  if (!entry) {
    fail(`exports map is missing subpath ${subpath}`);
    continue;
  }
  const subFiles = [];
  const seen = new Set();
  const collectSub = (value) => {
    if (typeof value === 'string' && !isGlobTarget(value) && !seen.has(value)) {
      seen.add(value);
      subFiles.push(value);
    } else if (value && typeof value === 'object') {
      for (const nested of Object.values(value)) collectSub(nested);
    }
  };
  collectSub(entry);
  for (const file of subFiles) {
    if (!existsSync(join(packageRoot, file))) fail(`${subpath}: missing ${file}`);
  }
}
if (failures === 0) ok('key subpath exports (., ./photo-album, ./qr-code) resolve');

if (failures > 0) {
  console.error('\nverify-package-exports FAILED before loading any bundle.');
  process.exit(1);
}

// ── 2. Root bundles load in a stubbed worker ─────────────────────────────

console.log('verify-package-exports: root ESM/CJS load (worker)');
const workerReport = await new Promise((resolveReport) => {
  const worker = new Worker(new URL('./smoke-export-worker.mjs', import.meta.url), {
    workerData: { packageRoot },
  });
  let settled = false;
  const settle = (report) => {
    if (settled) return;
    settled = true;
    worker.terminate().then(() => resolveReport(report), () => resolveReport(report));
  };
  worker.once('message', settle);
  worker.once('error', (error) => settle({ fatal: error.message }));
  worker.once('exit', (code) => {
    if (code !== 0) settle({ fatal: `smoke worker exited with code ${code}` });
  });
});

if (workerReport.fatal) {
  fail(workerReport.fatal);
} else {
  for (const name of workerReport.cjsMissing ?? []) fail(`CJS: missing export "${name}"`);
  for (const name of workerReport.esmMissing ?? []) {
    if (workerReport.esmInteropLimited) {
      warn(`root ESM import limited by bare-Node/Fluent interop; would additionally miss: ${name}`);
    } else {
      fail(`ESM: missing export "${name}"`);
    }
  }
  if (workerReport.cjsLoaded && (workerReport.cjsMissing ?? []).length === 0) {
    ok(`CJS root loaded with all ${REQUIRED_RUNTIME_EXPORTS.length} required exports`);
  }
  if (workerReport.esmLoaded && (workerReport.esmMissing ?? []).length === 0 && !workerReport.esmInteropLimited) {
    ok('ESM root loaded with all required exports');
  } else if (workerReport.esmInteropLimited) {
    ok('ESM root graph reached the bundler-only Fluent interop boundary');
  }
}

// ── 3. Browser-free people-data ESM leaves: hard requirement ─────────────

console.log('verify-package-exports: people-data ESM leaves');
let leavesOk = true;
for (const leaf of PEOPLE_DATA_LEAF_MODULES) {
  try {
    await import(join(packageRoot, 'dist', 'utils', `${leaf}.mjs`));
  } catch (error) {
    leavesOk = false;
    fail(`ESM leaf dist/utils/${leaf}.mjs failed to import: ${error.message.split('\n')[0]}`);
  }
}
if (leavesOk) ok(`all ${PEOPLE_DATA_LEAF_MODULES.length} people-data ESM leaves import`);

// ── 4. Functional ESM exercise of the people-data surface ────────────────

console.log('verify-package-exports: functional ESM checks');
try {
  const { buildGraphDirectoryPeoplePath, mapGraphCollectionToPeoplePage } = await import(
    join(packageRoot, 'dist', 'utils', 'graphPeople.mjs')
  );
  const { createPeopleServiceError, isPeopleServiceError } = await import(
    join(packageRoot, 'dist', 'utils', 'peopleErrors.mjs')
  );
  const path = buildGraphDirectoryPeoplePath({
    filter: "o'brien",
    sort: { column: 'displayName', direction: 'descending' },
  });
  if (!path.startsWith('/users?') || !decodeURIComponent(path).includes('startswith(')) {
    fail('buildGraphDirectoryPeoplePath produced an unexpected path');
  }
  const page = mapGraphCollectionToPeoplePage(
    {
      value: [
        { '@odata.type': '#microsoft.graph.user', id: 'u1', displayName: 'Ana', userPrincipalName: 'ana@contoso.com' },
        { '@odata.type': '#microsoft.graph.orgContact', id: 'oc1', displayName: 'Vendor' },
        { '@odata.type': '#microsoft.graph.group', id: 'g1', displayName: 'Team' },
      ],
    },
    'smoke',
  );
  const kinds = page.items.map((person) => person.personKind ?? 'user');
  if (page.items.length !== 2 || kinds.join(',') !== 'user,orgContact') {
    fail('mapGraphCollectionToPeoplePage mis-mapped polymorphic entries');
  }
  const typed = createPeopleServiceError('bad-request', 'smoke', { cause: new Error('x') });
  if (!isPeopleServiceError(typed) || !String(typed.stack).includes('Caused by:')) {
    fail('createPeopleServiceError/isPeopleServiceError round-trip failed');
  }
  if (failures === 0) ok('path builder, polymorphic mapping and typed errors behave');
} catch (error) {
  fail(`functional ESM checks threw: ${error.message}`);
}

if (failures > 0) {
  console.error(`\nverify-package-exports FAILED (${failures} problem(s))`);
  process.exit(1);
}
console.log('\nverify-package-exports PASSED');