# 0002. Electron security baseline

- Status: accepted
- Date: 2026-12-07

## Context

The renderer displays user content and must be treated as untrusted. Electron's security checklist
recommends isolation, sandboxing and narrow IPC.

## Decision

- `contextIsolation`, `sandbox` on; `nodeIntegration` off; strict CSP; deny new windows by default.
- Preload exposes a single `invoke(channel, request)` over an allow-list of channels.
- Every IPC request is validated with zod in main, from one contract in `src/shared/ipc-contract.ts`.
- E2E tests assert the renderer has no Node globals and that malformed IPC is rejected.

## Consequences

- Any feature needing OS access needs an explicit IPC channel (more code, but reviewable).
- Relaxing any of the above requires a new ADR that supersedes this one.
