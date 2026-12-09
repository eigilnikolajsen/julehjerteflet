# AGENTS

## Coding guidelines

- **Style.** Mimic existing codebase. Concise, functional, typed.
- **Comments.** Only explain _why_ complex logic exists, not _what_ code does.
- **Types.** Strict TypeScript. Avoid `any`. Use `satisfies` for constants.
- **Concise.** Be extremely concise, sacrifice grammar for brevity.

## Memory / knowledge

- **Memory.** ALWAYS consult `/docs/KNOWLEDGE.md` before answering.
- **Knowledge.** Remember 'knowledge/gotchas' encountered while coding by noting them at the end of `/docs/KNOWLEDGE.md`.

## Core infrastructure

- **PM / runtime.** Vite-plus + Bun. NEVER use npm or npx. Use `vp run` (or `vpr`) for package scripts. Use `vpx` for binary execution.
- **Node.** Manage Node with `vp env` (reads `.node-version`). Do not use nvm/fnm/mise.
- **Linting and formatting.** Oxlint and Oxfmt via Vite-plus. ALWAYS verify code changes have no warnings, errors and is correctly formatted with `vp check --fix`.

## Cursor Cloud specific instructions

- **Install.** Bootstrap Vite+ if needed, then `vp install`. Cloud update script:

```bash
command -v vp >/dev/null 2>&1 || curl -fsSL https://vite.plus | VP_NODE_MANAGER=yes bash
. "$HOME/.vite-plus/env"
vp install
```

Bare `vp install` fails on a fresh image (`vp: command not found`). Shell should source `~/.vite-plus/env` so `node`/`pnpm`/`vpr` resolve through `vp env`.

- **Scripts.** Prefer root scripts via `vp run <script>` / `vpr`. Do not use raw `npm`/`pnpm`/`npx`. Lint: `vp check --fix` or `vp run check`. Tests: `vp run test`. Build: `vp run build`.
