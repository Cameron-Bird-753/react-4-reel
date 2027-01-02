# Instrumentation: real DOM observation + a trace shim for hooks

- Status: accepted (owner, 2026-12-04)
- Date: 2026-12-03

## Context
Learners must *see* the lifecycle, the DOM and leaked resources, and the code they read must be plain React, the same code they will meet in real projects.

## Decision
- **DOM panel:** a `MutationObserver` on the demo's container records real node adds, removals, attribute and text changes, and shows them as a live tree with flashes plus a change log. Nothing is simulated.
- **Trace shim `@lab/react`:** demo files import hooks from `@lab/react` (Vite alias), which re-exports React with traced `useState`, `useEffect`, `useLayoutEffect`, `useRef`, `useReducer`, `useContext`, `useMemo`, `useCallback` and the 19 hooks. Traced hooks report render, commit, effect run, cleanup and unmount to an event bus with the component name. The code viewer rewrites `@lab/react` to `react` when displaying, so the learner sees normal React.
- **Resource tracker:** while a demo is mounted, the lab wraps `setInterval`/`setTimeout`/`clearX`, `addEventListener`/`removeEventListener` on window/document, and the simulated socket/API, so the state panel can list resources still alive after unmount ("leaks"). Everything is restored when the lesson closes.
- **Render counting** uses the shim plus React's `<Profiler>` `onRender` around each demo.
- Each demo runs in its own React root so it can be reset (remount from scratch) without touching the shell.
- **Component names and instances** come from a wrapper that the lab JSX runtime puts around function components defined in demo files (selected by file path in `vite.config.ts`; the demo source stays plain React). Traced hooks ask the wrapper which component instance is rendering; no stack parsing. Build details: `docs/architecture/engine-spec.md` §5-§8.

## Consequences
- Panels are only as good as the shim: tests must cover that each traced hook reports the same events as the real lifecycle (including StrictMode's double invoke).
- The shim must not change behaviour (same return values, same identity semantics).
- In React DevTools a traced component keeps its name; the wrapper adds one Ref and its own effect hooks to the hook list. Lessons that point learners at DevTools hook values say so.
- Components inside `memo`, `forwardRef` or classes are not traced in the Timeline (their hooks work normally; the render map shows `memo` components, `docs/architecture/render-map-spec.md`); advanced lessons that need them extend the wrapper.
- The 19-only hooks (`use`, `useActionState`, `useOptimistic`) pass through untraced until a lesson needs them.
