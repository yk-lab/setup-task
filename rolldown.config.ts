import { defineConfig } from 'rolldown';

// The release tag carries only action.yml and the file package.json "main"
// names, so the bundle must be that one file: no chunks, no sourcemap, no npm
// package it needs left external (#91).
export default defineConfig({
  input: 'src/index.ts',
  platform: 'node', // the default for ESM output is 'browser'
  output: {
    dir: 'dist',
    // .mjs, not "type": "module": the tag has no package.json to say so.
    entryFileNames: 'index.mjs',
    format: 'esm',
    codeSplitting: false,
    cleanDir: true,
  },
});
