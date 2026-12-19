# Editor sandbox: TypeScript compiler in the page, code runs in a locked iframe (no Sandpack)

- Status: accepted (owner, at approval of battle r4r-m21-sandbox)
- Date: 2026-12-19 (drafted); accepted on approval

## Context
The curriculum's a12 lesson ends with an editor sandbox, and `stack.md` planned `@codesandbox/sandpack-react` for it, subject to a separate package approval. Reading the Sandpack 2.20.0 / sandpack-client 2.19.8 sources showed: the preview iframe loads from `*-sandpack.codesandbox.io` by default; even a self-hosted bundler fetches npm packages (React included) from CodeSandbox's packager, jsdelivr and unpkg, and POSTs load timings to `col.csbops.io` unless an on-premises flag is set. That breaks the app's rule "runs locally, no network calls" (`overview.md`). Sandpack also adds 49 packages (one under a source-available licence, one with an install script) and has had no release since 2025-02.
Local options compared (planner notes `plans/react-4-reel/editor-sandbox/` on the owner's PC): the installed TypeScript compiler (0 new packages), sucrase (10 new), esbuild-wasm (1 new, 14.5 MB), @babel/standalone 8 (24 new).

## Decision
No Sandpack. The sandbox page compiles the learner's TSX with `ts.transpileModule` from the already installed `typescript` 6.0.3 (lazy-loaded), and runs it only inside `<iframe sandbox="allow-scripts allow-forms" srcdoc>` (opaque origin) with a deny-all Content-Security-Policy, using the installed React development builds read as text by an inline Vite plugin. App and frame talk only through `postMessage`. This replaces the "Later: @codesandbox/sandpack-react" line of `stack.md`. Build spec: `docs/architecture/sandbox-spec.md`.

## Consequences
- No new package and no network: the frame cannot fetch, load remote scripts, read the app's storage or reach the parent page. Learner code can still navigate its own frame; the app detects a second frame load, stops the frame and says so.
- The browser compiler is the pinned `typescript`; a TypeScript 7 upgrade (native compiler) needs this decision revisited (fallback: sucrase, one file, `sandbox/compile.ts`, after a package approval).
- No type check in the sandbox (transpile only); the editor is a plain textarea (CodeMirror would be 18 new packages, a later decision).
- The lessons' live panels do not watch the sandbox.
- An endless loop in learner code can freeze the tab if the browser runs the frame on the page's thread; a 5-second answer timeout and a Reset frame button recover when it does not.
