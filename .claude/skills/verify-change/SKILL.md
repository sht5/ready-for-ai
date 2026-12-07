---
name: verify-change
description: Run the full definition-of-done checklist for the current change and report results. Use before saying a task is complete, before committing, or when the user asks to verify, check, or validate work.
---

# Verify a change

Run these in order and stop at the first failure, fix it, then restart from that step.

1. **Static checks + unit tests** (one command):
   ```bash
   pnpm verify
   ```
   It runs `format:check → typecheck → lint → test → knip → depcruise`. Read the failing tool's output:
   - `prettier --check` failed → `pnpm format`
   - `knip` reports unused exports/files/deps → delete them (don't export "just in case").
   - `depcruise` reports a boundary violation → move code to the right layer; don't add exceptions.
2. **E2E** — only if UI, preload, IPC, or `src/main/index.ts` changed:
   ```bash
   xvfb-run -a pnpm test:e2e   # Linux headless; plain `pnpm test:e2e` elsewhere
   ```
3. **Review the diff yourself**: `git diff` — look for leftover debug code, commented-out code, TODOs
   without context, unrelated changes.
4. **Report** to the user in this shape:
   - What changed (1–3 bullets)
   - Checks run and their result (paste the summary lines, not full logs)
   - Anything skipped and why, and anything that needs human attention
