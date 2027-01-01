// Trace shim for lessons (docs/decisions/instrumentation.md).
//
// Demo files import hooks from `@lab/react`; the code viewer shows `react`.
// Eight hooks are traced (engine-spec section 6): they report state, dispatch
// and live values to the lab bus/values store and otherwise behave exactly
// like React's hooks. Every other export is React's own runtime export.
//
// `memo` is React's own memo plus a note for the render map
// (docs/architecture/render-map-spec.md section 1); the eight hooks tell the
// map their values too. The map also follows components in `memo`, which the
// bus and the values store do not.
//
// Outside a wrapped component (`lab/jsx-runtime.ts` sets the instance only
// while it calls the demo function) the traced hooks do one thing: call
// React's hook and return its result; they emit nothing.
//
// The star re-export below is the runtime re-export the task asks for. It
// cannot be type-checked: @types/react declares the module with `export =`,
// so TypeScript rejects `export *` (TS2498). Vite/ESM handles it at runtime.
// The named list gives the type checker the same names; react.test.tsx
// compares both namespaces, so a name missing from the list fails the suite.
// The eight traced hooks and `memo` are declared below, so they take precedence over the
// star re-export.
import type {
  ActionDispatch,
  AnyActionArg,
  Context,
  DependencyList,
  Dispatch,
  EffectCallback,
  RefObject,
  SetStateAction,
} from 'react';
import * as React from 'react';
import type { Who } from './bus';
import { labBus } from './bus';
import { getCurrentInstance } from './jsx-runtime';
import { runWithOwner } from './owner';
import { labRenderMap } from './renderMap';
import { labValues } from './values';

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
  startTransition,
  use,
  useActionState,
  useDebugValue,
  useDeferredValue,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useInsertionEffect,
  useOptimistic,
  useSyncExternalStore,
  useTransition,
  version,
} from 'react';

export default React;

type AnyFn = (...args: never[]) => unknown;

export const memo = ((Component: unknown, compare?: unknown) => {
  const memoType = (React.memo as (...args: unknown[]) => object)(Component, compare);
  labRenderMap.rememberMemo(memoType, Component, compare);
  return memoType;
}) as unknown as typeof React.memo;

// The value a useState hook returned in the instance's last render: `from` of
// a `set-state` event ("value of the last render", engine-spec section 6).
const lastState = new WeakMap<Who, Map<number, unknown>>();
// React returns one setter/dispatch function per hook; wrapping each one once
// keeps the traced setter and dispatch stable across renders (section 6).
const wrappedSetters = new WeakMap<AnyFn, AnyFn>();
const wrappedDispatches = new WeakMap<AnyFn, AnyFn>();

function rememberState(who: Who, hook: number, value: unknown): void {
  let values = lastState.get(who);
  if (!values) {
    values = new Map();
    lastState.set(who, values);
  }
  values.set(hook, value);
}

function rememberedState(who: Who, hook: number): unknown {
  return lastState.get(who)?.get(hook);
}

function wrapOnce<F extends AnyFn>(cache: WeakMap<AnyFn, AnyFn>, real: F, make: () => F): F {
  const key = real as unknown as AnyFn;
  const existing = cache.get(key);
  if (existing) {
    return existing as unknown as F;
  }
  const wrapped = make();
  cache.set(key, wrapped as unknown as AnyFn);
  return wrapped;
}

export function useState<S>(initialState: S | (() => S)): [S, Dispatch<SetStateAction<S>>];
export function useState<S = undefined>(): [S | undefined, Dispatch<SetStateAction<S | undefined>>];
export function useState<S>(
  initialState?: S | (() => S),
): [S, Dispatch<SetStateAction<S>>] | [S | undefined, Dispatch<SetStateAction<S | undefined>>] {
  const real = React.useState(initialState as S | (() => S)) as [
    S,
    Dispatch<SetStateAction<S>>,
  ];
  labRenderMap.hook('state', real[0]);
  const who = getCurrentInstance();
  if (!who) {
    return real;
  }

  const [value, setValue] = real;
  const hook = labValues.nextHook(who);
  labValues.setHook(who, hook, 'state', value);
  rememberState(who, hook, value);

  const set = wrapOnce(wrappedSetters, setValue as unknown as AnyFn, () => {
    const wrapped = (action: SetStateAction<S>) => {
      labBus.emit({
        kind: 'set-state',
        hook,
        from: rememberedState(who, hook),
        to: typeof action === 'function' ? 'updater fn' : action,
        comp: who.comp,
        instance: who.instance,
      });
      setValue(action);
    };
    return wrapped as unknown as AnyFn;
  }) as unknown as Dispatch<SetStateAction<S>>;

  return [value, set];
}

export function useReducer<S, A extends AnyActionArg>(
  reducer: (prevState: S, ...args: A) => S,
  initialState: S,
): [S, ActionDispatch<A>];
export function useReducer<S, I, A extends AnyActionArg>(
  reducer: (prevState: S, ...args: A) => S,
  initialArg: I,
  init: (i: I) => S,
): [S, ActionDispatch<A>];
export function useReducer<S, I, A extends AnyActionArg>(
  reducer: (prevState: S, ...args: A) => S,
  initialArg: S | I,
  init?: (i: I) => S,
): [S, ActionDispatch<A>] {
  // React calls `init` only when it is defined. Passing an identity function
  // instead of a conditional third argument keeps this a single unconditional
  // hook call (no extra React hooks, no conditional hook) and leaves the
  // initial state exactly as React's two-argument form would.
  const identity = (arg: S | I) => arg as unknown as S;
  const real = (
    React.useReducer as unknown as (
      reducer: (prevState: S, ...args: A) => S,
      initialArg: S | I,
      init: (arg: S | I) => S,
    ) => [S, ActionDispatch<A>]
  )(reducer, initialArg, (init as unknown as (arg: S | I) => S) ?? identity);

  labRenderMap.hook('reducer', real[0]);
  const who = getCurrentInstance();
  if (!who) {
    return real;
  }

  const [value, dispatch] = real;
  const hook = labValues.nextHook(who);
  labValues.setHook(who, hook, 'reducer', value);

  const tracedDispatch = wrapOnce(wrappedDispatches, dispatch as unknown as AnyFn, () => {
    // React 19 reducers take any arguments; a single action is reported as-is
    // (event text prints `{"type":"tick"}`), several as their argument list.
    const wrapped = (...args: A) => {
      labBus.emit({
        kind: 'dispatch',
        hook,
        action: args.length <= 1 ? args[0] : args,
        comp: who.comp,
        instance: who.instance,
      });
      dispatch(...args);
    };
    return wrapped as unknown as AnyFn;
  }) as unknown as ActionDispatch<A>;

  return [value, tracedDispatch];
}

export function useRef<T>(initialValue: T): RefObject<T>;
export function useRef<T>(initialValue: T | null): RefObject<T | null>;
export function useRef<T>(initialValue: T | undefined): RefObject<T | undefined>;
export function useRef<T>(initialValue: T | null | undefined): RefObject<T | null | undefined> {
  const ref = React.useRef(initialValue);
  labRenderMap.hook('other');
  const who = getCurrentInstance();
  if (who) {
    // The store shows the live value, the way StatePanel previews a hook.
    labValues.setHook(who, labValues.nextHook(who), 'ref', ref.current);
  }
  return ref;
}

export function useMemo<T>(factory: () => T, deps: DependencyList): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps -- forwards the caller's deps unchanged
  const value = React.useMemo(factory, deps);
  labRenderMap.hook('other');
  const who = getCurrentInstance();
  if (who) {
    labValues.setHook(who, labValues.nextHook(who), 'memo', value);
  }
  return value;
}

export function useCallback<T extends AnyFn>(callback: T, deps: DependencyList): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps -- forwards the caller's deps unchanged
  const value = React.useCallback(callback, deps);
  labRenderMap.hook('other');
  const who = getCurrentInstance();
  if (who) {
    labValues.setHook(who, labValues.nextHook(who), 'callback', value);
  }
  return value;
}

export function useContext<T>(context: Context<T>): T {
  const value = React.useContext(context);
  labRenderMap.hook('context', value, context.displayName ?? null);
  const who = getCurrentInstance();
  if (who) {
    labValues.setHook(who, labValues.nextHook(who), 'context', value);
  }
  return value;
}

type EffectMeta = {
  ran: boolean;
  deps: DependencyList | undefined;
  renderCount: number;
  cleanupSeq: number | null;
};

const effectMetas = new WeakMap<Who, Map<number, EffectMeta>>();

function effectMeta(who: Who, effect: number): EffectMeta {
  let metas = effectMetas.get(who);
  if (!metas) {
    metas = new Map();
    effectMetas.set(who, metas);
  }
  let meta = metas.get(effect);
  if (!meta) {
    meta = { ran: false, deps: undefined, renderCount: 0, cleanupSeq: null };
    metas.set(effect, meta);
  }
  return meta;
}

// The 0-based indexes whose dependency changed (`Object.is`), engine-spec
// section 4. A shorter or longer deps array counts the extra indexes too.
function changedDeps(previous: DependencyList | undefined, next: DependencyList): number[] {
  const changed: number[] = [];
  const length = Math.max(previous?.length ?? 0, next.length);
  for (let index = 0; index < length; index += 1) {
    if (!Object.is(previous?.[index], next[index])) {
      changed.push(index);
    }
  }
  return changed;
}

// Builds the callback React runs for a traced effect. Numbering and metadata
// are read during the render (the caller's hook call order); the events happen
// when React runs the effect, before the user's function or its cleanup.
function tracedEffectRunner(
  who: Who,
  effect: EffectCallback,
  deps: DependencyList | undefined,
  layout: boolean,
): EffectCallback {
  labValues.nextHook(who);
  const effectNumber = labValues.nextEffect(who);
  const meta = effectMeta(who, effectNumber);
  const renderDeps = deps === undefined ? undefined : deps.slice();

  return () => {
    const renderCount = labValues.getRenderCount(who);
    // StrictMode runs mount effects a second time (cleanup, then setup) without
    // a render in between; a real deps change always renders first
    // (engine-spec section 7). Mark the extra events, and the cleanup that
    // already happened, as dev-only re-runs. React 19.3.1 only does this when
    // StrictMode is an ancestor of the Profiler (see jsx-runtime.ts).
    const devRerun = meta.ran && meta.renderCount === renderCount;
    if (devRerun && meta.cleanupSeq !== null) {
      labBus.amend(meta.cleanupSeq, { devRerun: true });
    }

    const depsInfo: 'mount' | 'none' | number[] = !meta.ran
      ? 'mount'
      : renderDeps === undefined
        ? 'none'
        : changedDeps(meta.deps, renderDeps);
    const seq = labBus.emit({
      kind: 'effect-run',
      effect: effectNumber,
      layout,
      deps: depsInfo,
      comp: who.comp,
      instance: who.instance,
    });
    if (devRerun) {
      labBus.amend(seq, { devRerun: true });
    }

    meta.ran = true;
    meta.renderCount = renderCount;
    meta.deps = renderDeps;
    meta.cleanupSeq = null;

    const cleanup = runWithOwner(who, effect);
    if (typeof cleanup !== 'function') {
      return undefined;
    }
    return () => {
      const cleanupSeq = labBus.emit({
        kind: 'cleanup',
        effect: effectNumber,
        layout,
        comp: who.comp,
        instance: who.instance,
      });
      meta.cleanupSeq = cleanupSeq;
      runWithOwner(who, cleanup);
    };
  };
}

export function useEffect(effect: EffectCallback, deps?: DependencyList): void {
  labRenderMap.hook('other');
  const who = getCurrentInstance();
  const run = who ? tracedEffectRunner(who, effect, deps, false) : effect;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- forwards the caller's deps unchanged
  React.useEffect(run, deps);
}

export function useLayoutEffect(effect: EffectCallback, deps?: DependencyList): void {
  labRenderMap.hook('other');
  const who = getCurrentInstance();
  const run = who ? tracedEffectRunner(who, effect, deps, true) : effect;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- forwards the caller's deps unchanged
  React.useLayoutEffect(run, deps);
}
