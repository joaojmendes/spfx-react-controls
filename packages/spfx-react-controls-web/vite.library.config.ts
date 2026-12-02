import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

const projectRoot = import.meta.dirname;

const isBareImport = (id: string): boolean =>
  !id.startsWith('.') &&
  !id.startsWith('/') &&
  !id.startsWith('\0') &&
  !id.startsWith('virtual:');

export default defineConfig({
  plugins: [
    react(),
    dts({
      tsconfigPath: path.resolve(projectRoot, 'tsconfig.library.json'),
      outDir: 'dist-library/types',
      insertTypesEntry: false,
    }),
  ],
  build: {
    outDir: 'dist-library',
    emptyOutDir: true,
    assetsInlineLimit: 10_000_000,
    lib: {
      entry: path.resolve(projectRoot, 'src/ShowcaseApp.tsx'),
      formats: ['es'],
      fileName: () => 'ShowcaseApp.mjs',
    },
    rolldownOptions: {
      external: isBareImport,
      output: {
        codeSplitting: false,
      },
    },
  },
});
