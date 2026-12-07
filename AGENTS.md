# AGENTS.md

Instructions for AI coding agents (Claude Code, Codex, Cursor, Copilot, Gemini, …).
Humans: see [README.md](README.md). Keep this file short; details live in `docs/` and skills.

## Project

Desktop app: **Electron + React 19 + TypeScript (strict)**, built with **electron-vite**, package
manager **pnpm** (never npm/yarn). Not packaged: users clone the repo, `pnpm install`, `pnpm start`.

```
src/main/       Electron main process (Node). Owns all I/O, filesystem, OS access.
src/preload/    Sandboxed bridge. Exposes `window.api.invoke()` only. No npm deps at runtime.
src/renderer/   React UI (browser context). No Node, no `electron` imports.
src/shared/     Pure TS used by every process: domain logic, zod schemas, IPC contract.
e2e/            Playwright tests driving the built Electron app.
docs/           Architecture, ADRs (docs/adr/), tooling research.
```

Data flow: `Component → useApi().invoke(channel) → preload → ipcMain handler (zod-validated) → service`.
The single source of truth for IPC is `src/shared/ipc-contract.ts`.

## Commands

Fast, file-scoped checks (prefer these while iterating):

```bash
pnpm exec eslint --fix path/to/file.ts        # lint one file
pnpm exec prettier --write path/to/file.ts    # format one file
pnpm exec vitest run path/to/file.test.ts     # run one test file
pnpm exec vitest related --run src/x.ts       # tests affected by a source file
pnpm typecheck                                # incremental `tsc -b` (fast after first run)
```

Whole-project:

```bash
pnpm verify        # format:check + typecheck + lint + unit tests + knip + depcruise  (run before saying "done")
pnpm test:e2e      # build + Playwright Electron tests (Linux headless: xvfb-run -a pnpm test:e2e)
pnpm dev           # run the app with HMR
pnpm start         # build + run the app (how end users run it)
pnpm dev:web       # renderer only, in a normal browser, with an in-memory fake API (http://localhost:5173)
pnpm screenshot    # build + launch Electron + save screenshots/app.png
```

## Conventions

- TypeScript strict incl. `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`. No `any`, no
  `@ts-ignore`, no `eslint-disable` without a comment explaining why.
- Use `type`, not `interface` (except for declaration merging). Use `import type` for types.
- Validate every value crossing a trust boundary (IPC, files, network) with zod in **main**.
- Renderer components get data via hooks that call `useApi()`; never touch `window.api` directly
  (only `src/renderer/src/lib/api.ts` does).
- Keep logic pure and in `src/shared` or small modules with injected dependencies (see
  `createNotesStore(filePath, { now, newId })`) so it is testable without Electron.
- Tests sit next to the code: `foo.ts` → `foo.test.ts`. Renderer tests use Testing Library queries by
  role/label, never CSS selectors or test ids unless unavoidable.
- Commits: Conventional Commits (`feat(notes): add search`). Enforced by a git hook.

## Recipes

Step-by-step skills live in `.claude/skills/*/SKILL.md` (Agent Skills format; readable by any agent):

- `add-ipc-channel`: new main-process capability exposed to the UI
- `add-react-component`: component + test + wiring
- `write-e2e-test`: Playwright test against the real Electron app
- `verify-change`: the full definition-of-done checklist

## Boundaries

- **Always**: run file-scoped checks after each edit and `pnpm verify` before finishing; add or update
  tests for behaviour changes; follow existing patterns in neighbouring files.
- **Ask first**: adding a dependency; changing `webPreferences` or the CSP;
  changing the IPC contract shape of an existing channel; deleting tests.
- **Never**: relax Electron security (`contextIsolation`, `sandbox`, `nodeIntegration`); expose
  `ipcRenderer` or Node APIs to the renderer; read or write `.env*` files; edit `pnpm-lock.yaml` or `out/`
  by hand; skip git hooks with `--no-verify`; weaken lint/TS config to make an error go away.

## Definition of done

1. `pnpm verify` passes (and `pnpm test:e2e` if UI or IPC changed).
2. New behaviour is covered by tests at the lowest sensible layer (shared → main → renderer → e2e).
3. Docs updated if you changed architecture (add an ADR in `docs/adr/` for significant decisions).
