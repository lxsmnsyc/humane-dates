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
      // Grammar rules are matcher functions stored in SCREAMING_CASE
      // constants, and the lexer calls the top-level rule directly.
      files: ['packages/humane-dates/src/en/lexer.ts'],
      rules: {
        'new-cap': 'off',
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
