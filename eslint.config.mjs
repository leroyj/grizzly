import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['dist/**', 'node_modules/**', 'test-output/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,
  {
    files: ['src/**/*.ts'],
    rules: {
      // Types are checked by tsc; ESLint does not know DOM globals.
      'no-undef': 'off',
      // Application code must go through src/scripts/logger.ts.
      'no-console': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
  {
    files: ['src/scripts/logger.ts'],
    rules: {
      'no-console': 'off',
    },
  },
);
