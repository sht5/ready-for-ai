# ready-for-ai

A template for **Electron + React + TypeScript** desktop apps that are developed primarily with AI coding
agents (Claude Code first, but using cross-agent standards wherever they exist).

The app itself is a tiny notes app: just enough real code to show every tool and convention in use.
Replace it, keep the scaffolding.

- **Why each tool was chosen, and the alternatives:** [docs/RESEARCH.md](docs/RESEARCH.md)
- **How the code is organised:** [docs/architecture.md](docs/architecture.md)
- **Instructions agents read:** [AGENTS.md](AGENTS.md) (all agents), [CLAUDE.md](CLAUDE.md) (Claude Code)

## Install and run

Apps built from this template are installed straight from the git repository (no installers):

```bash
git clone <repo-url> && cd <repo>
corepack enable          # pnpm version comes from package.json "packageManager"
pnpm install             # also installs git hooks (lefthook)
pnpm start               # build and run the app
```

## Develop

| Command           | What it does                                                                             |
| ----------------- | ---------------------------------------------------------------------------------------- |
| `pnpm dev`        | Electron app with HMR                                                                    |
| `pnpm dev:web`    | renderer only, in a browser at http://localhost:5173, with an in-memory fake API         |
| `pnpm verify`     | format check, typecheck, lint, unit tests, knip, dependency-cruiser                      |
| `pnpm test:e2e`   | build + Playwright tests against the real Electron app (`xvfb-run -a` on headless Linux) |
| `pnpm screenshot` | build + capture the Electron window to `screenshots/app.png`                             |

## What makes it agent-ready

| Layer        | Where                                                                | What it gives agents                                                                                    |
| ------------ | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Instructions | `AGENTS.md`, `CLAUDE.md`, `.claude/rules/*.md`                       | Commands, layout, boundaries; path-scoped rules load only for matching files                            |
| Procedures   | `.claude/skills/*/SKILL.md`                                          | Step-by-step recipes (add IPC channel, add component, e2e test, verify) in the open Agent Skills format |
| Subagents    | `.claude/agents/*.md`                                                | `code-reviewer`, `electron-security-reviewer` with restricted tools                                     |
| Permissions  | `.claude/settings.json`                                              | Pre-approved check commands, approval for dependency changes and pushes, no reading `.env`              |
| Fast checks  | `eslint.config.ts`, `tsconfig.*.json`, `vitest.config.ts`            | File-scoped lint/test, incremental `tsc -b`, lint messages that say what to do instead                  |
| Architecture | `.dependency-cruiser.cjs`, `knip.json`, `src/shared/ipc-contract.ts` | Process boundaries, no dead code, a single typed + validated IPC contract                               |
| Seeing UI    | `scripts/screenshot.ts`, `vite.web.config.ts`                        | Screenshot of the real window; renderer in a plain browser with fake data                               |
| Backstops    | `lefthook.yml`, `.github/workflows/ci.yml`                           | Same checks for every commit and PR, from any tool or human                                             |
| Decisions    | `docs/adr/`                                                          | Why things are the way they are, so agents don't "fix" deliberate choices                               |

## Using this as a template

1. Rename `name` in `package.json` and the app id in `src/main/index.ts`.
2. Delete the notes example (`src/shared/notes.ts`, `src/main/notes-store.ts`, renderer components) or
   evolve it.
3. Edit `AGENTS.md`: project description, any new commands, boundaries specific to your domain.
4. Add an ADR for each significant change to the baseline.
