import { defineConfig } from 'tsup';

export default defineConfig([
  // 1. Standalone minimal browser player (inlined into exported single-file HTML)
  {
    entry: { 'player/runtime': 'src/player/runtime.ts' },
    format: ['iife'],
    target: 'es2020',
    platform: 'browser',
    minify: true,
    clean: true,
    outExtension: () => ({ js: '.js' }),
  },
  // 2. Core library & CLI (Node ESM)
  {
    entry: {
      'core/index': 'src/core/index.ts',
      'cli/index': 'src/cli/index.ts',
    },
    format: ['esm'],
    target: 'node20',
    platform: 'node',
    dts: {
      entry: { 'core/index': 'src/core/index.ts' },
    },
    sourcemap: true,
    splitting: false,
    clean: false,
    banner: {
      js: '',
    },
  },
]);
