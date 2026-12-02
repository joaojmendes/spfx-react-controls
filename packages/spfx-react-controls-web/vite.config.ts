import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const spfxCompatibilityPlugin = (): Plugin => ({
  name: 'spfx-react-controls-web-compatibility',
  enforce: 'pre',
  resolveId(source) {
    if (/[/\\]hooks[/\\]useBrandCenterFonts\.mjs$/.test(source)) {
      return path.resolve(import.meta.dirname, 'src/compat/useBrandCenterFonts.ts');
    }
    if (/[/\\]spfx[/\\](SPFxControlsProvider|useSPFxContext|useSPFxTheme|resolveSharePointTheme|logger)\.mjs$/.test(source)) {
      return path.resolve(import.meta.dirname, 'src/compat/spfx.tsx');
    }
    // `@microsoft/sp-http` statically imports the unpublished internal package
    // `@msinternal/sp-secure-broker-lib`, which Vite cannot resolve in a browser.
    if (source === '@microsoft/sp-http' || /[/\\]sp-http[/\\].*\.mjs$/.test(source)) {
      return path.resolve(import.meta.dirname, 'src/compat/sp-http.ts');
    }
    return undefined;
  },
});

export default defineConfig({
  plugins: [spfxCompatibilityPlugin(), react()],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    // Keep SPFx packages out of the pre-bundler so `spfxCompatibilityPlugin`
    // can redirect them to the browser-safe shims in `src/compat`.
    exclude: [
      '@microsoft/sp-http',
      '@microsoft/sp-http-base',
      '@microsoft/sp-core-library',
    ],
  },
  build: {
    rolldownOptions: {
      external: /^@(microsoft|msinternal)\//,
    },
  },
});
