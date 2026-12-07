# Architecture

```mermaid
flowchart LR
  subgraph Renderer["Renderer (sandboxed, React)"]
    C[Components] --> H[Hooks] --> U["useApi()"]
  end
  subgraph Preload["Preload (sandboxed, CJS)"]
    P["window.api.invoke(channel, req)"]
  end
  subgraph Main["Main (Node)"]
    R["registerIpcHandlers: zod-parse request"] --> HD[Handlers] --> S["Services (notes-store, …)"]
  end
  SH[("src/shared: domain + ipc-contract")]
  U --> P -->|ipcRenderer.invoke| R
  SH -.types + schemas.-> Renderer
  SH -.channel list.-> Preload
  SH -.schemas.-> Main
```

## Layers and allowed imports

| Layer          | May import                                              | Enforced by                                                                                |
| -------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `src/shared`   | itself, pure npm packages (zod)                         | ESLint `no-restricted-imports`, dependency-cruiser `shared-is-a-leaf`                      |
| `src/main`     | shared, Node, Electron, npm deps                        | dependency-cruiser `main-not-to-renderer`                                                  |
| `src/preload`  | `electron`, `src/shared/ipc-channels.ts` and types only | dependency-cruiser `preload-no-npm-deps` (sandboxed preloads can't `require` npm packages) |
| `src/renderer` | shared, React, browser APIs                             | ESLint (with fix-it messages), dependency-cruiser                                          |

## Adding functionality

- New capability from the OS / persistence → IPC channel (`.claude/skills/add-ipc-channel`).
- New UI → component + test (`.claude/skills/add-react-component`).
- Domain rule (validation, sorting, computing) → `src/shared/<domain>.ts` with unit tests.

## Testing pyramid

`src/shared/*.test.ts` (pure) → `src/main/*.test.ts` (node, temp dirs, fake ipcMain) →
`src/renderer/**/*.test.tsx` (jsdom + fake API) → `e2e/*.spec.ts` (real Electron).
