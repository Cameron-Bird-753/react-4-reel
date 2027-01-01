// Connects the render map to the learner's file inside the sandbox frame
// (docs/architecture/render-map-spec.md section 5). This file is not part of
// the app page: mapSources.ts reads it as text, and the run script calls
// `startFrameMap` with the frame's own React. Types are the only imports that
// are not in the run script's module table.
import type * as ReactNamespace from 'react';
import type * as JsxDevRuntime from 'react/jsx-dev-runtime';
import { createRenderMap, isPlainFunctionComponent, componentName } from '../lab/renderMapCore';

// Less than in the lessons, because each message carries the whole map.
const LIMITS = { commits: 50, renders: 2000 };
const SEND_MS = 100;

type Report = (type: 'map', payload: { map: unknown }) => void;
type AnyFunction = (...args: unknown[]) => unknown;

export function startFrameMap(
  React: typeof ReactNamespace,
  runtime: typeof JsxDevRuntime,
  report: Report,
) {
  const map = createRenderMap(React, LIMITS);
  const wrappers = new WeakMap<object, unknown>();
  // Kept before the learner's code runs, so it cannot replace it by accident.
  const later = window.setTimeout.bind(window);

  let watched = false;
  let waiting = false;
  function send(): void {
    if (!watched || waiting) {
      return;
    }
    waiting = true;
    later(() => {
      waiting = false;
      if (watched) {
        report('map', { map: map.getSnapshot() });
      }
    }, SEND_MS);
  }
  map.subscribe(send);
  window.addEventListener('message', (event) => {
    const data = event.data as { source?: unknown; type?: unknown; on?: unknown } | null;
    if (event.source === window.parent && data?.source === 'r4r-sandbox' && data.type === 'watch') {
      watched = data.on === true;
      send();
    }
  });

  function trace<T>(type: T): T {
    if (!isPlainFunctionComponent(type)) {
      return (map.memoStandIn(type) as T | null) ?? type;
    }
    let wrapper = wrappers.get(type);
    if (!wrapper) {
      const name = componentName(type);
      wrapper = map.quiet(type, name, false, false);
      wrappers.set(type, wrapper);
      map.draws(wrapper as object, name, false);
    }
    return wrapper as T;
  }

  // The same hooks as in lab/react.ts, so the hook numbers mean the same.
  const real = React as unknown as Record<string, AnyFunction>;
  function told(name: string, tell: (result: unknown, args: unknown[]) => void): AnyFunction {
    return (...args) => {
      const result = real[name](...args);
      tell(result, args);
      return result;
    };
  }
  const other = () => map.hook('other');
  const react = {
    ...React,
    useState: told('useState', (result) => map.hook('state', (result as unknown[])[0])),
    useReducer: told('useReducer', (result) => map.hook('reducer', (result as unknown[])[0])),
    useContext: told('useContext', (result, [context]) =>
      map.hook('context', result, (context as { displayName?: string }).displayName ?? null),
    ),
    useRef: told('useRef', other),
    useMemo: told('useMemo', other),
    useCallback: told('useCallback', other),
    useEffect: told('useEffect', other),
    useLayoutEffect: told('useLayoutEffect', other),
    memo: told('memo', (result, [inner, compare]) =>
      map.rememberMemo(result as object, inner, compare),
    ),
  };

  const jsxDevRuntime = {
    ...runtime,
    jsxDEV: (type: unknown, ...rest: unknown[]) => {
      const element = (runtime.jsxDEV as unknown as AnyFunction)(
        trace(type),
        ...rest,
      ) as ReactNamespace.ReactElement;
      if (typeof element.type !== 'string') {
        map.written(element.props);
      }
      return element;
    },
  };

  return { react, jsxDevRuntime, trace };
}
