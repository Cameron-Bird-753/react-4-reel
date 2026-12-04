// Trace shim for lessons (docs/decisions/instrumentation.md).
// For now it re-exports the public React runtime API; a later task replaces
// the hooks with traced versions that report render/commit/effect events to
// the lab bus. Demo files import hooks from `@lab/react`; the code viewer
// shows `react`.
//
// The star re-export below is the runtime re-export the task asks for. It
// cannot be type-checked: @types/react declares the module with `export =`,
// so TypeScript rejects `export *` (TS2498). Vite/ESM handles it at runtime.
// The named list gives the type checker the same names; react.test.tsx
// compares both namespaces, so a name missing from the list fails the suite.
import * as React from 'react';

// @ts-expect-error TS2498: @types/react uses `export =`, not named exports.
export * from 'react';

export {
  Activity,
  Children,
  Component,
  Fragment,
  Profiler,
  PureComponent,
  StrictMode,
  Suspense,
  ViewTransition,
  act,
  addTransitionType,
  cache,
  cacheSignal,
  captureOwnerStack,
  cloneElement,
  createContext,
  createElement,
  createRef,
  forwardRef,
  isValidElement,
  lazy,
  memo,
  startTransition,
  use,
  useActionState,
  useCallback,
  useContext,
  useDebugValue,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useInsertionEffect,
  useLayoutEffect,
  useMemo,
  useOptimistic,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
  version,
} from 'react';

export default React;
