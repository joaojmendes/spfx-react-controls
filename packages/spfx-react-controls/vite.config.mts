import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const configRoot = fileURLToPath(new URL('.', import.meta.url));
const srcRoot = resolve(configRoot, 'src');
const focusedEntries = Object.fromEntries(
  readdirSync(srcRoot)
    .filter((fileName) => fileName.endsWith('.ts'))
    .map((fileName) => fileName.replace(/\.ts$/, ''))
    .filter((entryName) => entryName !== 'index' && entryName !== 'photo-album-server')
    .map((entryName) => [entryName, resolve(srcRoot, `${entryName}.ts`)]),
);

// Shared by both test projects (vitest projects do not inherit the root
// `test` options, so this must be spread into each project explicitly).
const spfxTestSettings = {
  environment: 'happy-dom' as const,
  // SM2B test determinism: the shared Iconify fixture must be installed
  // BEFORE each test file's module graph evaluates, because @iconify/react
  // captures the global fetch at module evaluation time. It intercepts every
  // Iconify host request (Icon loader + IconPicker REST hooks) with a tiny
  // deterministic icon set; production code is untouched.
  setupFiles: [resolve(configRoot, 'src/test/setup/vitest-setup.ts')],
  alias: {
    // The real @microsoft/sp-core-library imports the unpublished
    // `@msinternal/odsp-core-bundle` — unit tests use a stub instead.
    '@microsoft/sp-core-library': resolve(configRoot, 'src/test/mocks/sp-core-library.ts'),
    // The real @microsoft/sp-http imports the unpublished
    // `@msinternal/sp-secure-broker-lib` — unit tests use a stub instead.
    '@microsoft/sp-http': resolve(configRoot, 'src/test/mocks/sp-http.ts'),
    // The page-context package pulls diagnostic services that require a
    // running SPFx service scope. Permission checks only need SPPermission.
    '@microsoft/sp-page-context': resolve(configRoot, 'src/test/mocks/sp-page-context.ts'),
  },
};

export default defineConfig({
  test: {
    // Two projects: the default unit suite, plus the export smoke test
    // (run explicitly by `npm run verify:exports`, requires built
    // artifacts). The default run excludes the smoke file so a checkout
    // without dist still tests green.
    projects: [
      {
        test: {
          name: 'unit',
          ...spfxTestSettings,
          exclude: ['**/node_modules/**', '**/dist/**', 'src/test/package-exports.smoke.test.ts'],
        },
      },
      {
        test: {
          name: 'smoke',
          ...spfxTestSettings,
          include: ['src/test/package-exports.smoke.test.ts'],
        },
      },
    ],
  },
  plugins: [
    react(),
    dts({
      insertTypesEntry: true,
      include: ['src/**/*'],
      exclude: ['**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts', '**/*.spec.tsx']
    })
  ],
  build: {
    lib: {
      entry: {
        index: resolve(srcRoot, 'index.ts'),
        'photo-album/server': resolve(srcRoot, 'photo-album-server.ts'),
        'gantt/index': resolve(configRoot, 'src/gantt/index.ts'),
        'spfx/index': resolve(srcRoot, 'spfx/index.ts'),
        'spfx/SPFxControlsProvider': resolve(srcRoot, 'spfx/SPFxControlsProvider.tsx'),
        'spfx/resolveSharePointTheme': resolve(srcRoot, 'spfx/resolveSharePointTheme.ts'),
        'components/TypographyControl/index': resolve(srcRoot, 'components/TypographyControl/index.ts'),
        'components/UserCard/index': resolve(srcRoot, 'components/UserCard/index.ts'),
        ...focusedEntries,
      },
      name: 'SPFxReactControls',
      fileName: (format, entryName) => {
        if (format === 'es') return `${entryName}.mjs`;
        return `${entryName}.cjs`;
      }
    },
    rollupOptions: {
      // Externalize all bare-specifier (node_modules) imports except build-time helpers.
      // Only relative/absolute imports (our source code) get bundled.
      external: (id) => {
        // Always bundle OXC runtime helpers (decorator metadata from adaptivecards)
        if (id.startsWith('@oxc-project/')) return false;
        // Bundle component CSS so consumers such as SPFx do not need to configure
        // a separate stylesheet import.
        if (id.endsWith('.css')) return false;
        // Always bundle Vite-specific query imports (?inline, ?raw, etc.)
        if (id.includes('?')) return false;
        return !id.startsWith('.') && !id.startsWith('/') && !id.startsWith('\0');
      },
      output: [
        {
          format: 'es',
          preserveModules: true,
          preserveModulesRoot: srcRoot,
          entryFileNames: '[name].mjs',
          chunkFileNames: '[name]-[hash].mjs',
          globals: {
            react: 'React',
            'react-dom': 'ReactDOM',
            'react/jsx-runtime': 'jsxRuntime'
          }
        },
        {
          format: 'cjs',
          preserveModules: true,
          preserveModulesRoot: srcRoot,
          entryFileNames: '[name].cjs',
          chunkFileNames: '[name]-[hash].cjs',
          globals: {
            react: 'React',
            'react-dom': 'ReactDOM',
            'react/jsx-runtime': 'jsxRuntime'
          }
        }
      ]
    },
    sourcemap: true,
    minify: true
  }
});
