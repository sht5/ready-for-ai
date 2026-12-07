import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

/**
 * Lint messages double as instructions for coding agents: when a rule
 * encodes a project convention, the message says what to do instead.
 */
const NODE_BUILTINS = ['node:*', 'fs', 'path', 'os', 'child_process', 'crypto']

export default defineConfig(
  globalIgnores(['out/', 'coverage/', 'playwright-report/', 'test-results/']),

  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      // Pairs with tsconfig `noPropertyAccessFromIndexSignature` (process.env['X']).
      '@typescript-eslint/dot-notation': ['error', { allowIndexSignaturePropertyAccess: true }],
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      eqeqeq: ['error', 'smart'],
    },
  },

  // ── Main + preload: Node/Electron environment ────────────────────────────
  {
    files: [
      'src/main/**/*.ts',
      'src/preload/**/*.ts',
      '*.config.ts',
      'e2e/**/*.ts',
      'scripts/**/*.ts',
    ],
    languageOptions: { globals: globals.node },
  },

  // ── Renderer: browser + React ───────────────────────────────────────────
  {
    files: ['src/renderer/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
    languageOptions: { globals: globals.browser },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'electron',
              message:
                'The renderer is sandboxed. Add an IPC channel instead (see .claude/skills/add-ipc-channel/SKILL.md).',
            },
          ],
          patterns: [
            {
              group: NODE_BUILTINS,
              message:
                'Node APIs are unavailable in the renderer. Do the work in src/main and expose it over IPC.',
            },
            {
              group: ['**/main/**', '**/preload/**'],
              message: 'Renderer may only import from @shared/* and its own files.',
            },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        {
          name: 'window',
          message:
            'Use useApi() for IPC and plain DOM globals otherwise. Only lib/api.ts touches window.api.',
        },
      ],
    },
  },
  {
    files: ['src/renderer/src/lib/api.ts', 'src/renderer/src/main.tsx'],
    rules: { 'no-restricted-globals': 'off' },
  },

  // ── Shared: must stay pure (runs in every process) ───────────────────────
  {
    files: ['src/shared/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: ['electron', 'react', 'react-dom'],
          patterns: [
            {
              group: [...NODE_BUILTINS, '**/main/**', '**/preload/**', '**/renderer/**'],
              message:
                'src/shared is imported by main, preload and renderer: keep it free of I/O and process-specific APIs.',
            },
          ],
        },
      ],
    },
  },

  // ── Tests: relax rules that fight common test idioms ─────────────────────
  {
    files: ['**/*.test.{ts,tsx}', 'e2e/**/*.ts', 'test/**/*.ts'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/unbound-method': 'off',
    },
  },
  {
    // Playwright fixtures require an object pattern even when no fixtures are used.
    files: ['e2e/fixtures.ts'],
    rules: { 'no-empty-pattern': 'off' },
  },
  {
    // CLI scripts communicate via stdout.
    files: ['scripts/**'],
    rules: { 'no-console': 'off' },
  },

  // Plain JS/CJS config files are not part of a TS project.
  {
    files: ['**/*.{js,cjs,mjs}'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: globals.node },
  },

  // Must be last: turns off stylistic rules that Prettier owns.
  prettier,
)
