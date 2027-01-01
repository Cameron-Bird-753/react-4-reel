import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import * as Lab from '@lab/react';
import * as React from 'react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { Counter } from '../lessons/__fixtures__/counter';
import { StateAndEffect } from '../lessons/__fixtures__/trace-order';
import {
  CleanupOnChange,
  DepsEffect,
  LayoutProbe,
  MultiDepsEffect,
  NoDepsEffect,
  OwnerProbe,
  ownerSeen,
  resetOwnerSeen,
} from '../lessons/__fixtures__/trace-effects';
import { HooksProbe, ProbeContext, StableHandles } from '../lessons/__fixtures__/trace-hooks';
import type { TraceEvent } from './bus';
import { labBus } from './bus';
import { traceComponent } from './jsx-runtime';
import { getCurrentOwner } from './owner';
import { labValues } from './values';

type EffectRun = Extract<TraceEvent, { kind: 'effect-run' }>;
type Cleanup = Extract<TraceEvent, { kind: 'cleanup' }>;

const effectRuns = (): EffectRun[] =>
  labBus.getEvents().filter((event): event is EffectRun => event.kind === 'effect-run');
const cleanups = (): Cleanup[] =>
  labBus.getEvents().filter((event): event is Cleanup => event.kind === 'cleanup');
// Human-readable event list for the order tests (engine-spec section 7).
function eventSummary(): string[] {
  return labBus.getEvents().map((event) => {
    const dev = event.devRerun ? ' (dev-only)' : '';
    switch (event.kind) {
      case 'render':
        return `render ${event.comp}#${event.instance}${dev}`;
      case 'commit':
        return `commit ${event.phase}${dev}`;
      case 'effect-run':
        return `effect ${event.effect} (${event.layout ? 'layout' : 'passive'}) deps ${JSON.stringify(event.deps)}${dev}`;
      case 'cleanup':
        return `cleanup ${event.effect} (${event.layout ? 'layout' : 'passive'})${dev}`;
      case 'unmount':
        return `unmount ${event.comp}#${event.instance}${dev}`;
      case 'set-state':
        return `set-state ${event.hook} ${JSON.stringify(event.from)}->${JSON.stringify(event.to)}${dev}`;
      case 'dispatch':
        return `dispatch ${event.hook} ${JSON.stringify(event.action)}${dev}`;
      default:
        return event.kind;
    }
  });
}

function renderWithCommit(element: React.ReactElement) {
  return render(
    <React.Profiler
      id="test"
      onRender={(_id, phase) => {
        labBus.emit({ kind: 'commit', phase });
      }}
    >
      {element}
    </React.Profiler>,
  );
}

const runsAndCleanups = (): string[] =>
  labBus
    .getEvents()
    .filter((event) => event.kind === 'effect-run' || event.kind === 'cleanup')
    .map((event) => event.kind);

// The same six hooks, but React's own. Wrapping both components and comparing
// React's internal hook list (test-only; React has no public hook counter)
// proves each traced hook calls React exactly once: `useContext` adds no slot.
function PlainHooksProbe() {
  const [count] = React.useState(2);
  const [total] = React.useReducer((state: number) => state, 10);
  const renders = React.useRef(0);
  const doubled = React.useMemo(() => count * 2, [count]);
  const label = React.useCallback(() => count, [count]);
  const theme = React.useContext(ProbeContext);

  return (
    <p>{`count:${count} total:${total} doubled:${doubled} renders:${renders.current} theme:${theme} label:${label()}`}</p>
  );
}

type FiberNode = {
  type?: unknown;
  return?: FiberNode | null;
  memoizedState?: { next?: FiberNode['memoizedState'] } | null;
};

function reactHookCount(container: HTMLElement): number {
  const node = container.firstElementChild as (HTMLElement & Record<string, unknown>) | null;
  if (!node) {
    throw new Error('no rendered node');
  }
  const fiberKey = Object.keys(node).find((key) => key.startsWith('__reactFiber$'));
  if (!fiberKey) {
    throw new Error('no React fiber on the rendered node');
  }
  let fiber = node[fiberKey] as FiberNode | null;
  while (fiber && typeof fiber.type !== 'function') {
    fiber = fiber.return ?? null;
  }
  if (!fiber) {
    throw new Error('no function component fiber');
  }
  let count = 0;
  let hook = fiber.memoizedState;
  while (hook) {
    count += 1;
    hook = hook.next ?? null;
  }
  return count;
}

const runtimeKeys = (module: object) =>
  Object.keys(module)
    .filter((key) => key !== 'default')
    .sort();

beforeEach(() => {
  labBus.clear();
  labValues.clear();
  resetOwnerSeen();
});

afterEach(async () => {
  cleanup();
  await Promise.resolve();
  labBus.clear();
  labValues.clear();
});

it('re-exports every React runtime export', () => {
  // The star re-export in src/lab/react.ts is the runtime source of truth;
  // this guards the typed named list against silently dropping a name.
  expect(runtimeKeys(Lab)).toEqual(runtimeKeys(React));
});

// `memo` is React's memo plus a note for the render map (renderMap.test.tsx).
const tracedHooks = [
  'memo',
  'useCallback',
  'useContext',
  'useEffect',
  'useLayoutEffect',
  'useMemo',
  'useReducer',
  'useRef',
  'useState',
];

it('traces the eight hooks and memo, and leaves every other export React’s own', () => {
  const lab = Lab as unknown as Record<string, unknown>;
  const react = React as unknown as Record<string, unknown>;

  for (const name of runtimeKeys(React)) {
    if (tracedHooks.includes(name)) {
      expect(lab[name]).not.toBe(react[name]);
    } else {
      expect(lab[name]).toBe(react[name]);
    }
  }
});

it('returns the same values as React', () => {
  const Traced = traceComponent(HooksProbe);
  const { container } = render(
    <ProbeContext.Provider value="ocean">
      <Traced />
      <HooksProbe />
    </ProbeContext.Provider>,
  );

  const [traced, plain] = Array.from(container.querySelectorAll('p'));
  expect(traced.textContent).toBe(plain.textContent);
  expect(traced.textContent).toContain('count:2 total:10 doubled:4 renders:0 theme:ocean');
});

it('records every state-hook kind in call order', () => {
  const Traced = traceComponent(HooksProbe);
  render(
    <ProbeContext.Provider value="ocean">
      <Traced />
    </ProbeContext.Provider>,
  );

  const [instance] = labValues.getSnapshot().instances;
  expect(instance.hooks.map((hook) => [hook.hook, hook.kind])).toEqual([
    [1, 'state'],
    [2, 'reducer'],
    [3, 'ref'],
    [4, 'memo'],
    [5, 'callback'],
    [6, 'context'],
  ]);
  expect(instance.hooks[0].value).toBe(2);
  expect(instance.hooks[1].value).toBe(10);
  expect(instance.hooks[2].value).toBe(0);
  expect(instance.hooks[3].value).toBe(4);
  expect(typeof instance.hooks[4].value).toBe('function');
  expect(instance.hooks[5].value).toBe('ocean');
});

it('keeps the setter and dispatch identity across renders', () => {
  const seen: { setCount: unknown; dispatch: unknown }[] = [];
  const Traced = traceComponent(StableHandles);

  render(
    <Traced
      onHandles={(setCount, dispatch) => {
        seen.push({ setCount, dispatch });
      }}
    />,
  );
  fireEvent.click(screen.getByRole('button', { name: 'count:0 total:0' }));

  expect(seen).toHaveLength(2);
  expect(seen[1].setCount).toBe(seen[0].setCount);
  expect(seen[1].dispatch).toBe(seen[0].dispatch);
  expect(screen.getByRole('button').textContent).toBe('count:1 total:1');
});

it('emits set-state (updater) and updates the fixture counter value', () => {
  const Traced = traceComponent(Counter);
  render(<Traced />);

  const [before] = labValues.getSnapshot().instances;
  expect(before.hooks).toEqual([{ hook: 1, kind: 'state', value: 0 }]);

  fireEvent.click(screen.getByRole('button', { name: 'Add one' }));

  const setState = labBus.getEvents().find((event) => event.kind === 'set-state');
  expect(setState).toMatchObject({
    kind: 'set-state',
    hook: 1,
    from: 0,
    to: 'updater fn',
    comp: 'Counter',
    instance: 1,
  });
  const [after] = labValues.getSnapshot().instances;
  expect(after.hooks).toEqual([{ hook: 1, kind: 'state', value: 1 }]);
});

it('emits set-state from the last render value and the value passed in', () => {
  const Traced = traceComponent(HooksProbe);
  render(
    <ProbeContext.Provider value="ocean">
      <Traced />
    </ProbeContext.Provider>,
  );

  fireEvent.click(screen.getByRole('button', { name: 'Set seven' }));

  const setState = labBus
    .getEvents()
    .filter((event): event is TraceEvent & { kind: 'set-state' } => event.kind === 'set-state');
  expect(setState).toHaveLength(1);
  expect(setState[0]).toMatchObject({ hook: 1, from: 2, to: 7 });
});

it('emits dispatch with the action and updates reducer state', () => {
  const Traced = traceComponent(HooksProbe);
  render(
    <ProbeContext.Provider value="ocean">
      <Traced />
    </ProbeContext.Provider>,
  );

  fireEvent.click(screen.getByRole('button', { name: 'Add three' }));

  const dispatch = labBus.getEvents().find((event) => event.kind === 'dispatch');
  expect(dispatch).toMatchObject({
    kind: 'dispatch',
    hook: 2,
    action: 3,
    comp: 'HooksProbe',
    instance: 1,
  });
  const hook = labValues.getSnapshot().instances[0].hooks.find((entry) => entry.hook === 2);
  expect(hook).toMatchObject({ kind: 'reducer', value: 13 });
});

it('adds no extra React hooks', () => {
  const Traced = traceComponent(HooksProbe);
  const Plain = traceComponent(PlainHooksProbe);
  const tracedRender = render(
    <ProbeContext.Provider value="ocean">
      <Traced />
    </ProbeContext.Provider>,
  );
  const plainRender = render(
    <ProbeContext.Provider value="ocean">
      <Plain />
    </ProbeContext.Provider>,
  );

  expect(reactHookCount(tracedRender.container)).toBe(reactHookCount(plainRender.container));
});

it('emits nothing outside a wrapped component', () => {
  render(<HooksProbe />);

  fireEvent.click(screen.getByRole('button', { name: 'Add one' }));

  expect(labBus.getEvents()).toEqual([]);
  expect(labValues.getSnapshot().instances).toEqual([]);
});

it('reports effect deps: mount, none and the changed indexes', () => {
  const Deps = traceComponent(DepsEffect);
  const { rerender } = render(<Deps dep={1} />);
  expect(effectRuns().map((event) => event.deps)).toEqual(['mount']);

  rerender(<Deps dep={1} />);
  expect(effectRuns()).toHaveLength(1);

  rerender(<Deps dep={2} />);
  expect(effectRuns().map((event) => event.deps)).toEqual(['mount', [0]]);
});

it('reports "none" when an effect has no deps array', () => {
  const NoDeps = traceComponent(NoDepsEffect);
  const { rerender } = render(<NoDeps tick={0} />);
  rerender(<NoDeps tick={1} />);

  expect(effectRuns().map((event) => event.deps)).toEqual(['mount', 'none']);
});

it('reports every changed dependency index', () => {
  const Multi = traceComponent(MultiDepsEffect);
  const { rerender } = render(<Multi a={1} b={2} c={3} />);
  rerender(<Multi a={1} b={9} c={8} />);

  expect(effectRuns().map((event) => event.deps)).toEqual(['mount', [1, 2]]);
});

it('marks layout effects and numbers effect calls', () => {
  const Layout = traceComponent(LayoutProbe);
  const { rerender } = render(<Layout dep={1} />);
  rerender(<Layout dep={2} />);

  expect(
    effectRuns().map((event) => ({ effect: event.effect, layout: event.layout, deps: event.deps })),
  ).toEqual([
    { effect: 1, layout: true, deps: 'mount' },
    { effect: 1, layout: true, deps: [0] },
  ]);
});

it('emits cleanup before the next run', () => {
  const CleanupProbe = traceComponent(CleanupOnChange);
  const { rerender } = render(<CleanupProbe dep={1} />);
  rerender(<CleanupProbe dep={2} />);

  expect(runsAndCleanups()).toEqual(['effect-run', 'cleanup', 'effect-run']);
  expect(cleanups()[0]).toMatchObject({
    effect: 1,
    layout: false,
    comp: 'CleanupOnChange',
    instance: 1,
  });
});

it('runs unmount cleanups before the unmount event', async () => {
  const CleanupProbe = traceComponent(CleanupOnChange);
  const { unmount } = render(<CleanupProbe dep={1} />);

  unmount();
  await waitFor(() => expect(labBus.getEvents().some((event) => event.kind === 'unmount')).toBe(true));

  expect(
    labBus
      .getEvents()
      .filter((event) => event.kind === 'cleanup' || event.kind === 'unmount')
      .map((event) => event.kind),
  ).toEqual(['cleanup', 'unmount']);
});

it('getCurrentOwner is the instance inside an effect and its cleanup, null outside', () => {
  expect(getCurrentOwner()).toBeNull();

  const Owner = traceComponent(OwnerProbe);
  const { unmount } = render(<Owner />);

  expect(ownerSeen.inside).toEqual({ comp: 'OwnerProbe', instance: 1 });
  expect(getCurrentOwner()).toBeNull();

  unmount();

  expect(ownerSeen.cleanup).toEqual({ comp: 'OwnerProbe', instance: 1 });
  expect(getCurrentOwner()).toBeNull();
});

// Order tests (engine-spec section 7). The Profiler is the root element here,
// exactly as DemoLab mounts a demo with StrictMode off. React 19.3.1 calls
// onRender after the layout effects and before the passive effects.
it('emits the order React uses for mount, update and unmount (StrictMode off)', async () => {
  const Traced = traceComponent(StateAndEffect);
  const view = renderWithCommit(<Traced />);

  expect(eventSummary()).toEqual([
    'render StateAndEffect#1',
    'commit mount',
    'effect 1 (passive) deps "mount"',
  ]);

  fireEvent.click(screen.getByRole('button', { name: 'Count: 0' }));

  expect(eventSummary().slice(3)).toEqual([
    'set-state 1 0->"updater fn"',
    'render StateAndEffect#1',
    'commit update',
  ]);

  view.unmount();
  await waitFor(() => expect(eventSummary()).toContain('unmount StateAndEffect#1'));

  expect(eventSummary().slice(-2)).toEqual(['cleanup 1 (passive)', 'unmount StateAndEffect#1']);
  expect(labValues.getSnapshot().instances).toHaveLength(1);
});

// React 19.3.1 deviates from engine-spec section 7 here: when the StrictMode
// subtree sits below a <Profiler onRender>, React still calls the component
// twice per render but does NOT run the mount effects a second time
// (setup -> cleanup -> setup). That is not DemoLab's shape: DemoLab puts
// StrictMode outside the Profiler. Following React: only the extra render is
// a dev-only re-run, and the simulation never emits `unmount`.
it('marks only StrictMode’s extra render when the Profiler is outside StrictMode', async () => {
  const Traced = traceComponent(StateAndEffect);
  const view = renderWithCommit(
    <React.StrictMode>
      <Traced />
    </React.StrictMode>,
  );
  await Promise.resolve();

  expect(eventSummary()).toEqual([
    'render StateAndEffect#1',
    'render StateAndEffect#1 (dev-only)',
    'commit mount',
    'effect 1 (passive) deps "mount"',
  ]);
  expect(labValues.getSnapshot().instances).toHaveLength(1);
  expect(eventSummary().some((line) => line.startsWith('unmount'))).toBe(false);

  fireEvent.click(screen.getByRole('button', { name: 'Count: 0' }));
  expect(eventSummary().slice(4)).toEqual([
    'set-state 1 0->"updater fn"',
    'render StateAndEffect#1',
    'render StateAndEffect#1 (dev-only)',
    'commit update',
  ]);

  view.unmount();
  await waitFor(() => expect(eventSummary()).toContain('unmount StateAndEffect#1'));

  expect(eventSummary().slice(-2)).toEqual(['cleanup 1 (passive)', 'unmount StateAndEffect#1']);
});

// Proof that the dev-only marking itself is right: React 19.3.1 does run the
// StrictMode effect simulation when StrictMode is an ancestor of the
// Profiler - DemoLab's shape with StrictMode on. The cleanup and the re-run
// are dev-only; the simulation still never emits `unmount`.
it('marks StrictMode’s simulated cleanup and re-run as dev-only', async () => {
  const Traced = traceComponent(StateAndEffect);
  const view = render(
    <React.StrictMode>
      <React.Profiler
        id="test"
        onRender={(_id, phase) => {
          labBus.emit({ kind: 'commit', phase });
        }}
      >
        <Traced />
      </React.Profiler>
    </React.StrictMode>,
  );
  await Promise.resolve();

  expect(eventSummary()).toEqual([
    'render StateAndEffect#1',
    'render StateAndEffect#1 (dev-only)',
    'commit mount',
    'effect 1 (passive) deps "mount"',
    'cleanup 1 (passive) (dev-only)',
    'effect 1 (passive) deps [] (dev-only)',
  ]);
  expect(
    labBus.getEvents().filter((event) => event.kind === 'unmount'),
  ).toHaveLength(0);
  expect(labValues.getSnapshot().instances).toHaveLength(1);

  view.unmount();
  await waitFor(() => expect(eventSummary()).toContain('unmount StateAndEffect#1'));

  expect(eventSummary().slice(-2)).toEqual(['cleanup 1 (passive)', 'unmount StateAndEffect#1']);
});
