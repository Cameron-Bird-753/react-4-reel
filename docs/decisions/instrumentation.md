# Instrumentation: real DOM observation + a trace shim for hooks

- Status: proposed
- Date: 2026-12-03

## Context
Learners must *see* the lifecycle, the DOM and leaked resources, and the code they read must be plain React, the same code they will meet in real projects.

## Decision
- **DOM panel:** a `MutationObserver` on the demo's container records real node adds, removals, attribute and text changes, and shows them as a live tree with flashes plus a change log. Nothing is simulated.
- **Trace shim `@lab/react`:** demo files import hooks from `@lab/react` (Vite alias), which re-exports React with traced `useState`, `useEffect`, `useLayoutEffect`, `useRef`, `useReducer`, `useContext`, `useMemo`, `useCallback` and the 19 hooks. Traced hooks report render, commit, effect run, cleanup and unmount to an event bus with the component name. The code viewer rewrites `@lab/react` to `react` when displaying, so the learner sees normal React.
- **Resource tracker:** while a demo is mounted, the lab wraps `setInterval`/`setTimeout`/`clearX`, `addEventListener`/`removeEventListener` on window/document, and the simulated socket/API, so the state panel can list resources still alive after unmount ("leaks"). Everything is restored when the lesson closes.
- **Render counting** uses the shim plus React's `<Profiler>` `onRender` around each demo.
- Each demo runs in its own React root so it can be reset (remount from scratch) without touching the shell.

## Consequences
- Panels are only as good as the shim: tests must cover that each traced hook reports the same events as the real lifecycle (including StrictMode's double invoke).
- The shim must not change behaviour (same return values, same identity semantics).
