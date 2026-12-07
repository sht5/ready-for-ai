# 0001. Agent-ready tooling baseline

- Status: accepted
- Date: 2026-12-07

## Context

The repository is primarily developed with AI coding agents (Claude Code first, others possible).
Agents need fast deterministic feedback, clear boundaries, and cross-tool instructions.
See [docs/RESEARCH.md](../RESEARCH.md) for the evaluation.

## Decision

- `AGENTS.md` is the canonical instruction file; `CLAUDE.md` imports it and adds Claude-only notes.
- Agent tool hooks are not used (organisation policy). Rules that must hold are enforced by tooling
  that runs regardless of which agent wrote the code: strict TypeScript, ESLint, dependency-cruiser,
  knip, lefthook git hooks and CI. Instruction files tell agents to run file-scoped checks themselves.
- The app is not packaged; it is run from a git checkout (`pnpm install && pnpm start`).
- Toolchain: pnpm, electron-vite, TypeScript 6 (strict, project references),
  ESLint + typescript-eslint `strictTypeChecked`, Prettier, Vitest + Testing Library, Playwright
  `_electron`, lefthook.

## Consequences

- Feedback during editing depends on agents running the documented file-scoped commands; the
  pre-commit hook and CI catch anything they skip.
- ESLint typed linting is slower than Oxlint/Biome; revisit when Oxlint type-aware linting
  (TS 7 based) covers our rules, or when typescript-eslint supports TypeScript 7.
