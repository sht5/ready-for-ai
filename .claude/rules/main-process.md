---
paths:
  - 'src/main/**/*.ts'
  - 'src/preload/**/*.ts'
  - 'src/shared/ipc-*.ts'
  - 'src/renderer/index.html'
---

# Main / preload / IPC rules (security-sensitive)

- Treat everything from the renderer as untrusted input. Every channel's request is parsed by its zod
  schema in `registerIpcHandlers` before your handler runs; do not bypass that loop.
- One channel per operation (`notes:create`), named `domain:verb`. Never add a generic
  "run anything" / "read any path" channel. File paths coming from the renderer must be resolved and
  checked against an allow-listed directory.
- Preload exposes only `window.api.invoke`. Do not expose `ipcRenderer`, `require`, `process` or
  callbacks that leak Electron objects.
- `webPreferences` stay `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`. CSP in
  `src/renderer/index.html` stays strict. Changing either needs an ADR and explicit user approval.
- Keep `src/main/index.ts` thin (wiring only). Put logic in modules that take dependencies as
  parameters (`createNotesStore(filePath, deps)`) so they are unit-testable without Electron.
- After changes here, consider asking the `electron-security-reviewer` subagent to review the diff and
  run `pnpm test:e2e` (the e2e suite asserts sandboxing and IPC validation).
