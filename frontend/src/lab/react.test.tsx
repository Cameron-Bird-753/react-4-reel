import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import * as Lab from '@lab/react';
import * as React from 'react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { Counter } from '../lessons/__fixtures__/counter';
import { HooksProbe, ProbeContext, StableHandles } from '../lessons/__fixtures__/trace-hooks';
import type { TraceEvent } from './bus';
import { labBus } from './bus';
import { traceComponent } from './jsx-runtime';
import { labValues } from './values';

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

// Step 1 traces the state hooks; the effect hooks join the set in step 2.
const tracedHooks = ['useCallback', 'useContext', 'useMemo', 'useReducer', 'useRef', 'useState'];

it('traces the state hooks and leaves every other export React’s own', () => {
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
