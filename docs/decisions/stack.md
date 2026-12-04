# Stack: React 19 + TypeScript + Vite, static, no backend

- Status: accepted (owner, 2026-12-03)
- Date: 2026-12-03

## Context
A local teaching SPA for the owner and their team. Agents on CT 200 never install packages: the owner creates the lock on the PC and admin installs it into the shared `/opt/dev/node/react-4-reel` (same flow as switchback, `plans\switchback\frontend-setup.md`). So the package list should be settled up front.

## Decision
- Layout: app in `frontend/` (keeps the platform's `frontend/node_modules` symlink convention).
- Runtime: `react`, `react-dom` 19 (exact pins).
- Build/test: `vite`, `@vitejs/plugin-react`, `typescript`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@types/react`, `@types/react-dom`.
- Lint (also shown in lesson B16): `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`.
- Code highlighting: `prism-react-renderer` (small, no runtime config).
- No router or markdown library: a ~50-line hash router and lesson prose written as TSX.
- Later (advanced phase, separate approval): `@codesandbox/sandpack-react` for the editor sandbox.
- Node 24.22.2 via `.nvmrc`; CI from `knowledge-keep\templates\ci\node-ci.yml`, job named `test`.
- Test command (`.agent-flow.json`): `["npm", "--prefix", "frontend", "test"]`; `npm test` grows to eslint + `tsc --noEmit` + vitest in the scaffold task (as in switchback).

## Consequences
- One toolchain. Adding a package later means an owner-made lock PR and admin re-running `npm ci` on CT 200.
- Learners need nothing but a browser once it runs.
