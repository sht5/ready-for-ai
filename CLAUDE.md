@AGENTS.md

## Claude Code specifics

The shared instructions above apply. This section only covers what is unique to Claude Code.

- **Nothing runs automatically after your edits.** After each edit, run the file-scoped checks from
  "Commands" yourself (`pnpm exec eslint --fix <file>`, `pnpm exec vitest related --run <file>`), and
  run the `verify-change` skill before you report a task as done. Fix lint errors; don't suppress them.
- The git pre-commit hook (lefthook) formats, lints, typechecks and runs related tests for staged files. If a commit fails, fix
  the reported problem and commit again; never use `--no-verify`.
- **Path-scoped rules** in `.claude/rules/` load automatically when you touch matching files
  (renderer, main/preload, tests).
- **Subagents** in `.claude/agents/`: use `code-reviewer` for a second opinion on a diff and
  `electron-security-reviewer` for anything touching main, preload, IPC or the CSP.
- To look at the UI: `pnpm screenshot` (real Electron window → `screenshots/app.png`, then read the
  image), or `pnpm dev:web` for the renderer in a browser at http://localhost:5173.
- For multi-file features, start in plan mode and get the plan approved before editing.
- Personal overrides go in `CLAUDE.local.md` / `.claude/settings.local.json` (both git-ignored).
