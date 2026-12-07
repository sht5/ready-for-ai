# Making a repo agent-ready: research notes (December 2026)

Scope: what makes a TypeScript / React / Electron repository easy and safe for AI coding agents to work
in, with Claude Code as the primary agent but preferring cross-agent standards. Each section gives
the choice made in this template, the alternatives, and the trade-offs. Sources are at the end; where
sources disagreed, that is called out.

---

## 1. Principles (tool-agnostic)

These came up consistently across vendor docs and practitioner write-ups, and drive every choice below.

1. **Tight, fast, file-scoped feedback loops.** Agents iterate many times per task. A per-file lint +
   one test file + incremental typecheck should take seconds. Document those exact commands at the top
   of the instruction file. A slow or flaky loop leads agents to "fix" working code to chase green.
2. **Enforce deterministically; advise sparingly.** Instruction files (AGENTS.md / CLAUDE.md) are
   advisory: the model _usually_ follows them. Lint rules, type checks, architecture checks, git hooks
   and CI are deterministic. Anything that _must_ hold belongs in the second group; keep the
   instruction file for context that cannot be expressed as a check, and for telling the agent which
   checks to run while it works.
3. **Error messages are prompts.** Custom lint messages that say _what to do instead_ ("Add an IPC
   channel instead (see .claude/skills/add-ipc-channel)") let the agent self-correct in one step. Same
   for test names and assertion messages.
4. **Make wrong code hard to write.** Strict TypeScript, a single typed IPC contract, zod at trust
   boundaries, and architectural lint rules shrink the space of plausible-but-wrong changes.
5. **Short root instructions, progressive disclosure.** Keep AGENTS.md roughly under 150–200 lines;
   push procedures into on-demand skills and path-scoped rules so they cost context only when relevant.
6. **Determinism in tests.** Inject clocks/ids, temp dirs, isolated app data. Flaky tests poison agent
   loops more than human ones.
7. **Let the agent see.** For UI work, give a way to render and screenshot (a screenshot
   script for the real window that the agent can read as an image, a browser-only dev mode).
8. **Least privilege and secrets hygiene.** Deny reads of `.env*`, require approval for
   destructive commands, keep personal config out of git, scan for secrets on commit and in CI.

---

## 2. Agent instruction files and artifacts

### 2.1 AGENTS.md (cross-agent) + CLAUDE.md (Claude Code)

| File                                                     | Read by                                                                                                                                               | Notes                                                                                                                                                                       |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AGENTS.md`                                              | Codex, Cursor, GitHub Copilot, Windsurf, Amp, Devin, Aider, Zed, Jules, and Claude Code ≥ v2.1.277 (only when no CLAUDE.md exists, unless configured) | Open format, now stewarded by the Agentic AI Foundation (Linux Foundation). Plain markdown, no schema. Nested files in sub-directories apply to that subtree in most tools. |
| `CLAUDE.md`                                              | Claude Code                                                                                                                                           | Supports `@path` imports (up to 4 hops), nested per-directory files, `CLAUDE.local.md` for personal notes.                                                                  |
| `GEMINI.md`                                              | Gemini CLI                                                                                                                                            | Gemini can be configured to read AGENTS.md; sources disagree on whether that is the default.                                                                                |
| `.github/copilot-instructions.md`, `.cursor/rules/*.mdc` | Copilot, Cursor                                                                                                                                       | Legacy/tool-specific. Both tools read AGENTS.md now; only add these for tool-specific features.                                                                             |

**Choice:** `AGENTS.md` is the single source of truth; `CLAUDE.md` is `@AGENTS.md` plus a short
Claude-only section. This is the approach Anthropic's memory docs recommend for sharing with other
tools. A symlink also works but the docs warn Edit/Write won't write through it and Windows checkouts
can break it.

**What to put in it** (consensus across sources): stack and layout in a few lines, exact commands
(file-scoped first), conventions that are not visible from code, boundaries in three tiers
(always / ask first / never), and a definition of done. Leave out: things a linter enforces, long
style guides, anything the agent can read from `package.json`.

### 2.2 Claude Code project configuration (`.claude/`)

| Artifact                         | Purpose                                                                                                                | Deterministic?                        |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `.claude/settings.json`          | Team-shared permissions (`allow` / `ask` / `deny`, evaluated deny → ask → allow) and env                               | yes                                   |
| `.claude/settings.local.json`    | Personal overrides (git-ignored)                                                                                       | yes                                   |
| `.claude/rules/*.md`             | Instructions with `paths:` frontmatter that load only when Claude reads/edits matching files                           | advisory                              |
| `.claude/skills/<name>/SKILL.md` | On-demand procedures (Agent Skills standard). Custom slash commands (`.claude/commands/`) have been merged into skills | advisory                              |
| `.claude/agents/*.md`            | Subagents with their own prompt, tool allow-list and model (`name`, `description`, `tools`, `model`, …)                | advisory, but tool lists are enforced |

This template does not use agent lifecycle hooks. Because nothing runs automatically after an agent's
edit, `CLAUDE.md` and `AGENTS.md` list the file-scoped commands and tell the agent to run them after
every edit, and the `verify-change` skill holds the definition of done. Deterministic enforcement
comes from the lefthook pre-commit hook and CI, which apply to every agent and human alike.

### 2.3 Agent Skills (`SKILL.md`)

An open standard (published by Anthropic Dec 2025, donated to the Agentic AI Foundation) supported by
Claude Code, Codex, Cursor, GitHub Copilot, VS Code and many others. A folder with `SKILL.md`
(YAML frontmatter `name` + `description`, then markdown) and optional scripts/resources. Only the
description is loaded up front; the body loads when relevant.

Discovery paths differ per tool: Claude Code `.claude/skills/`; Codex `.agents/skills/`; Cursor reads
`.agents/skills/`, `.cursor/skills/` **and** `.claude/skills/`; Copilot `.github/skills/` (and reportedly
`.claude/skills/`). **Choice:** keep skills in `.claude/skills/` (widest native reach) and point to them
from AGENTS.md so any agent can read them as plain docs. If you rely on Codex, copy or symlink to
`.agents/skills/` (symlinks need `core.symlinks=true` on Windows).

### 2.4 Other agent-facing artifacts

- **ADRs** (`docs/adr/`): agents can read _why_ a decision was made and are told to add one for
  significant changes, which stops them from "helpfully" reverting deliberate choices.
- **`.env.example`**: documents variables without exposing values (agents are denied `.env`).
- **PR template** with a "how verified" checklist; **Claude GitHub Action** (`.github/workflows/claude.yml`)
  for `@claude` mentions on issues/PRs.

---

## 3. Build tooling for Electron + React

| Option                                                 | Pros                                                                                                                                                                 | Cons                                                                                              |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| **electron-vite** (chosen)                             | One config for main/preload/renderer; React template; HMR for renderer and hot-restart for main; handles sandboxed-preload CJS output and dependency externalization | Third-party (single maintainer org); its README itself points people at Forge long-term           |
| **Electron Forge + Vite plugin**                       | Official Electron project; Vite plugin now stable and semver-covered; integrated makers/publishers and signing docs                                                  | No React template (add manually); more config files (one per target); packaging and build coupled |
| vite-plugin-electron / electron-vite-react boilerplate | Plain Vite config                                                                                                                                                    | Less structure; community maintained                                                              |

Agent relevance: electron-vite gives agents one config file and one `pnpm build`; Forge splits it.
Either is fine — the agent-facing parts of this template (AGENTS.md, skills, IPC contract, tests)
are independent of the build tool.

Distribution: apps from this template are run from a git checkout (`pnpm install && pnpm start`,
where `start` is `electron-vite preview`, which builds and launches). No installer, code signing or
auto-update tooling is included; add electron-builder or Electron Forge makers if that changes.

---

## 4. Linting

| Tool                                                             | Strengths                                                                                                                                                                                                                             | Weaknesses                                                                                                                                             |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **ESLint 10 + typescript-eslint (`strictTypeChecked`)** (chosen) | Only fully mature type-aware linter (`no-floating-promises`, `no-misused-promises`, `switch-exhaustiveness-check`…); huge plugin ecosystem (react-hooks v7 with React Compiler rules, react-refresh); custom messages per restriction | Slowest; type-aware rules load the TS program; typescript-eslint supports TS < 6.1 only (no TS 7 API yet)                                              |
| **Biome 2.x**                                                    | One Rust binary for lint + format; very fast; some type-aware rules without tsc                                                                                                                                                       | Its type inference approximates tsc (one source: ~75% recall on floating promises); smaller plugin ecosystem (GritQL plugins); no React Compiler rules |
| **Oxlint 1.x**                                                   | 50–100× faster than ESLint; type-aware via `tsgolint` (reported 59/61 typescript-eslint typed rules) built on TS 7; JS plugin support (ESLint-compatible)                                                                             | Typed linting and JS plugins newer; speed drops (~5×) with JS plugins; sources disagree on maturity                                                    |

**Choice:** ESLint for correctness depth. A popular hybrid is to run **Oxlint first** (fast, for the
per-edit loop) and ESLint with only the rules Oxlint lacks (`eslint-plugin-oxlint` disables
duplicates). Consider that once Oxlint type-aware linting is stable for your rule set — it is the most
likely future default given TS 7.

Architecture enforcement:

| Tool                           | Scope                                     | Use here                                                                                                            |
| ------------------------------ | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| ESLint `no-restricted-imports` | Per file, in-editor, in the per-edit loop | Process boundaries (renderer ↛ electron/node/main; shared ↛ anything process-specific) with agent-directed messages |
| `eslint-plugin-boundaries`     | Per file, element-type based rules        | Alternative to the above for larger apps with many layers/features                                                  |
| **dependency-cruiser**         | Whole import graph                        | Cycles, orphans, layer rules, "preload has no runtime npm deps"; can render the graph (mermaid/dot) for docs        |
| **Knip**                       | Whole project                             | Unused files, exports, dependencies — agents tend to leave dead code and speculative exports behind                 |

## 5. Formatting

| Tool                    | Pros                                                                                            | Cons                              |
| ----------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------- |
| **Prettier 3** (chosen) | Ubiquitous, formats md/yaml/json/html/css too, plugin ecosystem, every agent "knows" its output | Slowest (fine per-file)           |
| Biome formatter         | ~97% Prettier-compatible, fast, pairs with Biome lint                                           | Fewer languages; plugins missing  |
| Oxfmt (beta)            | Prettier-compatible, ~30× faster than Prettier                                                  | Beta; Prettier plugins on roadmap |

Formatting is applied by lefthook on commit (and by editors on save), so the agent never needs to
spend effort on formatting by hand.

## 6. Type checking

- **TypeScript 6.0** with `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
  `noPropertyAccessFromIndexSignature`, `verbatimModuleSyntax`. Project references
  (`tsconfig.node.json` / `tsconfig.web.json`) + `tsc -b` give incremental re-checks — fast for agent
  loops — and correct `lib`/`types` per process (no DOM types in main, no Node types in renderer).
- **TypeScript 7** (native Go port, ~10× faster) is stable since July 2026, but ships without a stable
  programmatic API until 7.1; typescript-eslint cannot use it yet. Upgrade path: keep `typescript@6`
  for ESLint (or `@typescript/typescript6`), use TS 7's `tsc` for `pnpm typecheck` once your tooling
  allows, or move to Oxlint + tsgolint.

## 7. Testing

| Layer                            | Tool                                 | Notes                                                                                                                                                                 |
| -------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pure/shared + main-process logic | **Vitest 5** (node env)              | Fast, Vite-native, `vitest related` runs just the tests affected by a changed file                                                                                    |
| React components/hooks           | **Vitest + jsdom + Testing Library** | Role/label queries double as a11y checks. Alternative: **Vitest Browser Mode** (stable since v4, real Chromium via Playwright) — more faithful, slower, heavier setup |
| Electron E2E                     | **Playwright `_electron`**           | Drives the built app; fixtures isolate data per test; asserts security properties (no Node globals in renderer, IPC validation). Linux CI needs `xvfb-run`            |
| Visual check by agents           | `pnpm screenshot`, `pnpm dev:web`    | Lets an agent see the UI it changed                                                                                                                                   |

Jest is not recommended for new Vite projects (ESM/transform friction). WebdriverIO has an Electron
service and is a valid alternative to Playwright if you need more native-OS automation.

## 8. Git hooks

| Option                               | Pros                                                                                                               | Cons                                                                        |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| **lefthook** (chosen)                | Single YAML, parallel jobs, `{staged_files}` + `stage_fixed` (no lint-staged needed), Go binary, monorepo-friendly | Extra binary via npm postinstall (pnpm needs it in `onlyBuiltDependencies`) |
| husky + lint-staged (or nano-staged) | Most common; tiny                                                                                                  | Two tools; sequential by default; shell scripts in `.husky/`                |
| pre-commit (Python)                  | Language-agnostic, huge hook catalog                                                                               | Python dependency in a JS repo                                              |

Git hooks are the deterministic backstop for _any_ agent (or human). AGENTS.md forbids
`--no-verify`, and CI re-runs every check in case hooks were skipped. Commit messages follow
Conventional Commits via a tiny dependency-free script (swap for commitlint if you need more).

## 9. Electron security baseline (encoded in code, lint, tests and a subagent)

- `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`, `webSecurity: true`.
- Preload exposes one function (`invoke`) over an allow-listed channel set; never `ipcRenderer`.
- All IPC payloads validated with **zod** in main from a single contract (`src/shared/ipc-contract.ts`);
  one channel per operation.
- Strict CSP meta tag; `setWindowOpenHandler` denies by default and only opens `https:` externally.
- Sandboxed preload is bundled to a single CJS file (sandboxed preloads cannot `require` npm packages);
  dependency-cruiser enforces "no runtime npm imports in preload".

## 10. CI

GitHub Actions: `pnpm verify` + coverage + gitleaks on Ubuntu; Electron E2E on Linux (xvfb), macOS and
Windows. Dependabot groups dev-dependency updates. Optional `claude.yml` runs Claude Code on `@claude`
mentions.

## 11. Alternatives considered but not included

- **Nx / Turborepo**: valuable for monorepos (affected-only tasks are great for agents), overkill for a
  single app. Add when you split into packages.
- **Packaging** (electron-builder / Forge makers, code signing, auto-update, Electron fuses): not
  needed while apps are run from a git checkout.
- **Devcontainer**: good for sandboxing autonomous agents. Electron GUI in containers needs xvfb/VNC;
  add if you run agents unattended (Claude Code's docs ship a reference devcontainer).
- **Storybook**: useful visual catalog for agents too, but heavy; `pnpm dev:web` + screenshots cover
  the core need.
- **llms.txt**: for documentation sites consumed by agents, not for app repos.

---

## Sources

Agent instruction files / Claude Code

- Claude Code docs — memory, skills, settings, subagents: https://code.claude.com/docs/en/memory,
  https://code.claude.com/docs/en/skills,
  https://code.claude.com/docs/en/settings, https://code.claude.com/docs/en/sub-agents
- Anthropic, Steering Claude Code (CLAUDE.md vs skills vs hooks vs subagents):
  https://claude.com/resources/articles/steering-claude-code-skills-hooks-rules-subagents-and-more
- Anthropic, Donating Agent Skills to the Agentic AI Foundation:
  https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation
- AGENTS.md guides: https://www.morphllm.com/agents-md-guide, https://codersera.com/blog/agents-md-complete-guide-2026/,
  https://axonbuild.com/blog/agents-md/, https://www.builder.io/blog/agents-md
- Agent-ready checklists: https://blog.getdiffer.com/agent-ready-codebase-repo-readiness-checklist,
  https://addyosmani.com/blog/self-improving-agents/
- Skills discovery paths: https://flaviocopes.com/ai-glossary/agent-skills/, https://simonwillison.net/2025/dec/19/agent-skills

Linting / formatting / types

- https://blogs.abhipanseriya.dev/blog/typescript-eslint-owns-typed-linting-oxlint-and-biome-are-coming-from-opposite-directions
- https://dev.to/fabwaseem/oxlint-vs-biome-vs-eslint-in-2026-benchmarked-on-a-real-nextjs-codebase-3lal
- https://dev.to/alanwest/eslint-vs-oxlint-vs-biome-oxlints-50-100x-drops-to-48x-with-js-plugins-3n8m
- https://oxc.rs/blog/2026-02-24-oxfmt-beta, https://oxc.rs/docs/guide/usage/formatter
- https://www.pkgpulse.com/guides/best-code-formatting-tools-2026
- https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/, https://infoq.com/news/2026/09/tsgolint-oxlint-typescript
- https://github.com/facebook/react/blob/main/packages/eslint-plugin-react-hooks/README.md
- https://knip.dev/reference/faq, https://xebia.com/blog/taking-frontend-architecture-serious-with-dependency-cruiser/,
  https://github.com/javierbrea/eslint-plugin-boundaries

Electron

- Security checklist: https://www.electronjs.org/docs/latest/tutorial/security
- Context isolation: https://www.electronjs.org/docs/latest/tutorial/context-isolation
- Automated testing: https://www.electronjs.org/docs/latest/tutorial/automated-testing
- electron-vite: https://github.com/electron-vite ; Forge releases: https://github.com/electron/forge/releases
- Boilerplates 2026: https://licensemanager.dev/blog/best-electron-boilerplate

Testing / git hooks

- https://www.epicweb.dev/vitest-browser-mode-vs-playwright, https://vitest.dev/guide/browser/playwright
- https://www.pkgpulse.com/guides/husky-vs-lefthook-vs-lint-staged-git-hooks-nodejs-2026,
  https://stevekinney.com/courses/self-testing-ai-agents/git-hooks-with-lefthook
