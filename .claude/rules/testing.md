---
paths:
  - '**/*.test.{ts,tsx}'
  - 'e2e/**/*.ts'
---

# Testing rules

- Pick the lowest layer that can prove the behaviour: `src/shared` (pure) → `src/main` (node, temp dirs,
  fake `ipcMain`) → renderer (jsdom + Testing Library + fake API) → `e2e/` (real Electron, slow; only for
  wiring, security and critical user journeys).
- Tests must be deterministic: inject clocks and id generators (`{ now, newId }`), use temp dirs, never
  depend on test order, network or the real user data directory.
- Query the DOM like a user: `getByRole`, `getByLabelText`, `findByText`. Use `userEvent`, not `fireEvent`.
- Never weaken or delete an assertion to make a test pass. If behaviour changed intentionally, say so in
  your summary.
- Run just what you touched: `pnpm exec vitest run <file>`; e2e: `pnpm test:e2e -- <file>` (Linux
  headless: prefix with `xvfb-run -a`).
