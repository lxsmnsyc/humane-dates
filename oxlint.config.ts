import selfConfig from '@lxsmnsyc/oxlint-config';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [selfConfig],
  ignorePatterns: ['**/dist/**', '**/node_modules/**'],
  overrides: [
    {
      // The entry point only re-exports each locale as a namespace
      // (`export * as en`), which has no default-export equivalent.
      files: ['packages/humane-dates/src/index.ts'],
      rules: {
        'import/prefer-default-export': 'off',
      },
    },
    {
      // `sequence` builds each result tuple slot by slot, which the type
      // checker cannot follow, so the finished tuple is asserted once.
      files: ['packages/humane-dates/src/core/combinators.ts'],
      rules: {
        'typescript/no-unsafe-type-assertion': 'off',
      },
    },
    {
      // The example script logs its results on purpose.
      files: ['packages/*/example.js'],
      rules: {
        'no-console': 'off',
      },
    },
  ],
});
