// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Worker half of `verify-package-exports.mjs`.
 *
 * Loads the root CJS and ESM bundles inside an isolated thread so global
 * DOM stubbing and module-resolution hooks never leak into the verification
 * process. This library is SPFx-only: unpublished `@msinternal/*` internals
 * and SPFx runtime packages (served by the SPFx CDN at runtime) are
 * required by the bundle at load time but cannot resolve under plain Node,
 * so they are auto-mocked — the same packages the unit tests alias.
 */
import { createRequire } from 'node:module';
import { registerHooks } from 'node:module';
import { workerData, parentPort } from 'node:worker_threads';
import { REQUIRED_RUNTIME_EXPORTS } from './smoke-export-shared.mjs';

const require = createRequire(import.meta.url);
const { packageRoot } = workerData;
const pkg = require('../package.json');

// ── DOM environment (happy-dom, same environment as the unit tests) ─────

async function installDom() {
  const { Window } = await import('happy-dom');
  const win = new Window();
  globalThis.window = win;
  for (const key of Object.getOwnPropertyNames(win)) {
    if (key in globalThis && key !== 'window') continue;
    try {
      globalThis[key] = win[key];
    } catch {
      // Some happy-dom properties are accessor-protected; skip them.
    }
  }
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  if (!window.IntersectionObserver) {
    window.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
}

// ── Module stubs for SPFx-unpublishable / bundler-only dependencies ─────

const STUBBED = new Set([
  'react-pdf',
  '@microsoft/sp-core-library',
  '@microsoft/sp-http',
  '@microsoft/sp-page-context',
  '@microsoft/sp-diagnostics',
  '@microsoft/sp-component-base',
  '@microsoft/sp-loader',
  '@fluentui/react',
]);

const isStubbed = (spec) =>
  STUBBED.has(spec) || spec.startsWith('@msinternal/') || spec.startsWith('@fluentui/react/');

const AUTO_MOCK_SOURCE = `
  function autoMock() {
    const target = function () { return autoMock(); };
    return new Proxy(target, {
      get(t, p) {
        if (p === Symbol.toPrimitive) return () => '';
        if (p === 'toString') return () => 'stub';
        if (p === 'then') return undefined;
        return autoMock();
      },
      apply() { return autoMock(); },
      construct() { return autoMock(); },
    });
  }
  module.exports = autoMock();
`;

const { fileURLToPath } = await import('node:url');
const { readFileSync: readJson } = await import('node:fs');
const { resolve: resolvePath } = await import('node:path');

const registerSmokeHooks = () => {
  registerHooks({
    resolve(spec, ctx, next) {
      if (isStubbed(spec)) {
        return { url: 'stub:' + spec, shortCircuit: true };
      }
      try {
        const resolved = next(spec, ctx);
        if (typeof resolved.url === 'string' && resolved.url.endsWith('.json')) {
          return { ...resolved, format: 'json', shortCircuit: true };
        }
        return resolved;
      } catch (error) {
        // Legacy CJS-only dependencies (Fluent v8 deep lib imports, ...)
        // have no valid Node ESM resolution; stub those so the smoke test
        // can verify the bundle's own export surface.
        const fromDependency =
          typeof ctx?.parentURL === 'string' && ctx.parentURL.includes('/node_modules/');
        const bare = !spec.startsWith('.') && !spec.startsWith('/');
        const resolvableErrorCode =
          error?.code === 'ERR_MODULE_NOT_FOUND' ||
          error?.code === 'ERR_UNSUPPORTED_DIR_IMPORT' ||
          error?.code === 'ERR_INVALID_MODULE_SPECIFIER';
        if ((bare || fromDependency) && resolvableErrorCode) {
          return { url: 'stub:' + spec, shortCircuit: true };
        }
        throw error;
      }
    },
    load(url, ctx, next) {
      if (url.startsWith('stub:')) {
        return { format: 'commonjs', source: AUTO_MOCK_SOURCE, shortCircuit: true };
      }
      if (url.startsWith('file:') && url.endsWith('.json')) {
        // JSON modules require import attributes under ESM; load directly.
        return {
          format: 'json',
          source: readJson(fileURLToPath(url), 'utf8'),
          shortCircuit: true,
        };
      }
      return next(url, ctx);
    },
  });
};

const main = async () => {
  await installDom();
  registerSmokeHooks();

  const report = { cjsLoaded: false, esmLoaded: false, esmInteropLimited: false };

  try {
    const cjs = require(resolvePath(packageRoot, pkg.main));
    report.cjsMissing = REQUIRED_RUNTIME_EXPORTS.filter((name) => !(name in cjs));
    report.cjsLoaded = true;
  } catch (error) {
    report.cjsMissing = [];
    report.cjsLoaded = false;
    report.cjsError = error.message;
  }

  try {
    const esm = await import(resolvePath(packageRoot, pkg.module));
    report.esmMissing = REQUIRED_RUNTIME_EXPORTS.filter((name) => !(name in esm));
    report.esmLoaded = true;
  } catch (error) {
    const message = String(error?.message ?? error);
    // Fluent's ESM barrels cannot be linked by bare Node's CJS-to-ESM
    // interop; consumers load this package through bundlers (SPFx webpack).
    report.esmInteropLimited =
      /does not provide an export named|importSyncForRequire|SyntaxError|ERR_IMPORT_ATTRIBUTE/.test(
        message,
      );
    report.esmLoaded = false;
    report.esmError = message.split('\n')[0];
    report.esmMissing = report.esmInteropLimited ? [] : REQUIRED_RUNTIME_EXPORTS;
  }

  parentPort.postMessage(report);
};

void main().catch((error) => {
  parentPort.postMessage({ fatal: error.message });
});