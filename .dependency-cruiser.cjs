/**
 * Architecture rules over the WHOLE import graph (ESLint only sees one file).
 * Run: pnpm depcruise   Visualise: pnpm depcruise --output-type mermaid
 * @type {import('dependency-cruiser').IConfiguration}
 */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment: 'Circular imports make module init order fragile. Extract the shared part.',
      from: {},
      to: { circular: true },
    },
    {
      name: 'renderer-not-to-main-or-preload',
      severity: 'error',
      comment: 'Renderer talks to main only via IPC (src/shared/ipc-contract.ts).',
      from: { path: '^src/renderer' },
      to: { path: '^src/(main|preload)' },
    },
    {
      name: 'main-not-to-renderer',
      severity: 'error',
      from: { path: '^src/(main|preload)' },
      to: { path: '^src/renderer' },
    },
    {
      name: 'shared-is-a-leaf',
      severity: 'error',
      comment: 'src/shared runs in every process; it may only import itself and pure npm deps.',
      from: { path: '^src/shared' },
      to: { path: '^src/(main|preload|renderer)|^electron$|^node:' },
    },
    {
      name: 'preload-no-npm-deps',
      severity: 'error',
      comment: 'Sandboxed preload scripts cannot require npm packages at runtime.',
      from: { path: '^src/preload' },
      to: {
        dependencyTypes: ['npm'],
        pathNot: '^node_modules/electron/',
        dependencyTypesNot: ['type-only'],
      },
    },
    {
      name: 'no-orphans',
      severity: 'warn',
      from: { orphan: true, pathNot: ['\\.d\\.ts$', '\\.test\\.tsx?$'] },
      to: {},
    },
    {
      name: 'not-to-test',
      severity: 'error',
      from: { pathNot: '\\.test\\.tsx?$' },
      to: { path: '\\.test\\.tsx?$' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.web.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
  },
}
