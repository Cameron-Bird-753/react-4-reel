// Lab JSX runtime (docs/architecture/engine-spec.md section 5).
//
// Vite resolves `react/jsx-runtime` and `react/jsx-dev-runtime` to this module
// for demo files only (the inline plugin in `vite.config.ts`). Calls pass
// through to React unchanged, except that a plain function component type is
// replaced by a tracing wrapper. That wrapper gives the traced hooks an
// instance identity without parsing stacks and without changing demo source.
//
// Limits: components inside `memo`, `forwardRef` or a class are not traced
// (their hooks behave normally). Demo files do not hot-update (Fast Refresh);
// reload the page after editing one.
//
// The render map (docs/architecture/render-map-spec.md) listens here too, and
// it does show `memo` components of `@lab/react`: they get a stand-in that
// reports to the map only, so the Timeline stays as described above.

import type { ElementType, Key, ReactElement, ReactNode } from 'react';
import * as React from 'react';
import { Fragment, jsx as reactJsx, jsxs as reactJsxs } from 'react/jsx-runtime';
import type { JSXSource } from 'react/jsx-dev-runtime';
import { jsxDEV as reactJsxDEV } from 'react/jsx-dev-runtime';
import { labBus } from './bus';
import type { Who } from './bus';
import { labRenderMap } from './renderMap';
import { componentName, isPlainFunctionComponent } from './renderMapCore';
import { labValues } from './values';

export { Fragment };

// Demo files are the only files whose JSX goes through this runtime
// (engine-spec section 1): the named `.good`/`.bad`/`.demo` variants under
// `src/lessons/` and `src/fieldguide/entries/`, plus every non-test `.tsx`
// fixture. Ids arrive with a `?query` and sometimes with Windows separators;
// both are normalised here.
export function isDemoFile(id: string): boolean {
  const path = id.split('?')[0].replace(/\\/g, '/');
  const file = path.slice(path.lastIndexOf('/') + 1);
  if (!file.endsWith('.tsx') || /\.(?:test|spec)\.tsx$/.test(file)) {
    return false;
  }
  if (/(^|\/)src\/lessons\/__fixtures__\//.test(path)) {
    return true;
  }
  const inLesson = /(^|\/)src\/lessons\//.test(path);
  const inFieldGuideEntry = /(^|\/)src\/fieldguide\/entries\//.test(path);
  return (inLesson || inFieldGuideEntry) && /\.(?:good|bad|demo)\.tsx$/.test(file);
}

// Test-only counter proving which runtime served a fixture's JSX. It is not
// part of the app API.
let jsxCallCount = 0;

export function getLabJsxCallCount(): number {
  return jsxCallCount;
}

type ComponentFunction = (props: Record<string, unknown>) => ReactNode;
// A bare function type that any function component satisfies, without
// accepting every function-like value (`Function`) as a key.
type FunctionLike = (...args: never[]) => unknown;
type WrapperCache = WeakMap<FunctionLike, React.FunctionComponent<Record<string, unknown>>>;

const wrappers: WrapperCache = new WeakMap();
const tracedTypes = new WeakSet<FunctionLike>();
let currentInstance: Who | null = null;

// The traced hooks (next task) ask who is rendering; null outside a traced
// component call.
export function getCurrentInstance(): Who | null {
  return currentInstance;
}

function getWrapper(Component: FunctionLike): React.FunctionComponent<Record<string, unknown>> {
  const cached = wrappers.get(Component);
  if (cached) {
    return cached;
  }

  const name = componentName(Component);
  const Wrapped: React.FunctionComponent<Record<string, unknown>> = (props) => {
    // One internal ref holds this instance's identity. React reuses the hook
    // state of the first render call, so StrictMode's second call sees the
    // same record (engine-spec section 5).
    const recordRef = React.useRef<Who | null>(null);
    if (recordRef.current === null) {
      recordRef.current = labValues.registerInstance(name);
    }
    const who = recordRef.current;
    const mapCall = labRenderMap.useRender(name, false, false, props, who.instance);

    // React 19's StrictMode calls this function twice per render pass before
    // it commits. The first call leaves the flag set; the second one is the
    // dev-only re-run and its event is marked (engine-spec section 7). The
    // internal layout effect below clears the flag at commit, so the first
    // call of a real update is not marked.
    const pendingRenderRef = React.useRef(false);
    const devRender = pendingRenderRef.current;
    if (!devRender) {
      pendingRenderRef.current = true;
      // A render React bails out of never commits, so the layout effect below
      // does not clear the flag. StrictMode's second call is synchronous, so a
      // microtask is late enough for it and early enough for the next update.
      queueMicrotask(() => {
        pendingRenderRef.current = false;
      });
    }

    // All of the wrapper's own hooks come before the component call, so a demo
    // that breaks the rules of hooks changes only the end of the hook list and
    // React prints the same errors as it would without the wrapper
    // (engine-spec section 5). The marker below
    // schedules `unmount` in a microtask; a new run of the same effect (the
    // StrictMode simulation) bumps the generation and cancels it.
    //
    // React 19.3.1 note (engine-spec section 7): StrictMode runs the mount
    // effects twice (setup -> cleanup -> setup) when StrictMode is an ancestor
    // of the effects. DemoLab's shape does that: `<StrictMode>` wraps the
    // `<Profiler>`, so React both calls the component twice and simulates the
    // effect cycle. The generation check still keeps a cancelled `unmount` out
    // of the bus.
    const generationRef = React.useRef(0);
    React.useLayoutEffect(() => {
      pendingRenderRef.current = false;
    });
    React.useEffect(() => {
      const generation = generationRef.current + 1;
      generationRef.current = generation;
      labValues.setMounted(who, true);
      return () => {
        queueMicrotask(() => {
          if (generationRef.current !== generation) {
            return;
          }
          labValues.setMounted(who, false);
          labBus.emit({ kind: 'unmount', comp: who.comp, instance: who.instance });
        });
      };
    }, [who]);

    labValues.beginRender(who);
    const renderSeq = labBus.emit({ kind: 'render', comp: who.comp, instance: who.instance });
    if (devRender) {
      labBus.amend(renderSeq, { devRerun: true });
    }

    const previous = currentInstance;
    currentInstance = who;
    const previousMapCall = labRenderMap.enter(mapCall);
    let content: ReactNode;
    try {
      content = (Component as unknown as ComponentFunction)(props);
    } finally {
      currentInstance = previous;
      labRenderMap.leave(previousMapCall);
    }

    labRenderMap.output(mapCall, content);
    return content;
  };

  Wrapped.displayName = name;
  wrappers.set(Component, Wrapped);
  tracedTypes.add(Wrapped);
  labRenderMap.draws(Wrapped, name, false);
  return Wrapped;
}

function wrapType(type: ElementType): ElementType {
  if (isPlainFunctionComponent(type) && !tracedTypes.has(type)) {
    return getWrapper(type);
  }
  return (labRenderMap.memoStandIn(type) as ElementType | null) ?? type;
}

// Tells the render map which component wrote this element.
function noted(element: ReactElement): ReactElement {
  if (typeof element.type !== 'string') {
    labRenderMap.written(element.props);
  }
  return element;
}

// DemoLab and tests wrap a component explicitly; the JSX runtime uses the same
// cache, so the wrapper identity stays stable across renders.
export function traceComponent<T extends ElementType>(Component: T): T {
  return wrapType(Component) as T;
}

export function jsx(type: ElementType, props: unknown, key?: Key): ReactElement {
  jsxCallCount += 1;
  return noted(reactJsx(wrapType(type), props, key));
}

export function jsxs(type: ElementType, props: unknown, key?: Key): ReactElement {
  jsxCallCount += 1;
  return noted(reactJsxs(wrapType(type), props, key));
}

export function jsxDEV(
  type: ElementType,
  props: unknown,
  key: Key | undefined,
  isStatic: boolean,
  source?: JSXSource,
  self?: unknown,
): ReactElement {
  jsxCallCount += 1;
  return noted(reactJsxDEV(wrapType(type), props, key, isStatic, source, self));
}
