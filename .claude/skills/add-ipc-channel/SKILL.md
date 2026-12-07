---
name: add-ipc-channel
description: Add a new typed, validated IPC channel so the React renderer can call functionality in the Electron main process. Use when the UI needs data or an OS capability (files, dialogs, system info, persistence) that only the main process can provide.
---

# Add an IPC channel

The IPC contract is end-to-end typed: once the channel name exists, TypeScript points at every place
that still needs code. Follow the steps in order and let `pnpm typecheck` guide you.

## 1. Name it

`domain:verb` in kebab-case, one channel per operation, e.g. `notes:delete`, `settings:get`.
Never create a generic channel (`fs:read-any`, `exec`) — see `.claude/rules/main-process.md`.

## 2. Declare the name — `src/shared/ipc-channels.ts`

```ts
export const ipcChannels = ['app:get-info', 'notes:list', 'notes:create', 'notes:delete'] as const
```

## 3. Define request/response schemas — `src/shared/ipc-contract.ts`

```ts
'notes:delete': {
  request: z.object({ id: z.string().min(1) }),
  response: z.object({ deleted: z.boolean() }),
},
```

The `satisfies Record<IpcChannel, …>` clause makes `pnpm typecheck` fail until this exists.
Put reusable domain schemas in `src/shared/<domain>.ts`, not inline.

## 4. Implement the handler — `src/main/ipc.ts`

Add the entry to `createHandlers` (TypeScript requires it). Keep the handler a one-liner that delegates to
a service with injected dependencies (e.g. `store.delete(request.id)`), and implement the logic in the
service module (`src/main/notes-store.ts`). Do **not** call `ipcMain.handle` yourself: `registerIpcHandlers`
validates the request with the schema from step 3 for you.

## 5. Test the main side

- Service logic: `src/main/<service>.test.ts` using a temp dir (see `notes-store.test.ts`).
- Validation: add a case to `src/main/ipc.test.ts` proving an invalid payload is rejected and never
  reaches the service.

## 6. Use it from the renderer

1. Add the channel to the fake API in `src/renderer/src/lib/fake-api.ts` (TypeScript requires it).
2. Call it from a hook in `src/renderer/src/hooks/` via `useApi().invoke('notes:delete', { id })`.
3. Test the hook/component with `createFakeApi()` (see `App.test.tsx`).

Preload needs **no change**: it forwards any channel listed in `ipc-channels.ts`.

## 7. Verify

```bash
pnpm typecheck && pnpm exec vitest run src/main src/shared && pnpm lint
xvfb-run -a pnpm test:e2e   # Linux headless; plain `pnpm test:e2e` elsewhere
```
