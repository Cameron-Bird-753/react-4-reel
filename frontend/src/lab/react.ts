// Trace shim for lessons (docs/decisions/instrumentation.md).
// For now it re-exports the public React runtime API; a later task replaces
// the hooks with traced versions that report render/commit/effect events to
// the lab bus. Demo files import hooks from `@lab/react`; the code viewer
// shows `react`.
//
// Why not `export * from 'react'`? @types/react declares the module with
// `export =`, so TypeScript rejects a star re-export (TS2498). Listing the
// public runtime API explicitly gives the same named exports and keeps types.
import * as React from 'react';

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
