import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import * as React from 'react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import configSource from '../../vite.config.ts?raw';
import { Counter } from '../lessons/__fixtures__/counter';
import {
  HookedCounter,
  NoHooks,
  Sibling,
  SiblingPair,
} from '../lessons/__fixtures__/trace-components';
import type { TraceEvent } from './bus';
import { labBus } from './bus';
import {
  getCurrentInstance,
  getLabJsxCallCount,
  isDemoFile,
  jsx,
  traceComponent,
} from './jsx-runtime';
import { labValues } from './values';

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

function eventText(event: TraceEvent): string {
  switch (event.kind) {
    case 'render':
    case 'unmount':
    case 'cleanup':
      return `${event.kind} ${event.comp}#${event.instance}`;
    default:
      return event.kind;
  }
}

const eventTexts = () => labBus.getEvents().map(eventText);
const renderTexts = () => eventTexts().filter((text) => text.startsWith('render '));

// engine-spec section 1: the named variants under lessons/ and
// fieldguide/entries/, plus every non-test fixture.
it.each([
  '/opt/dev/workspaces/dsh/react-4-reel/frontend/src/lessons/beginner/b18-closure/b18.good.tsx',
  'src/lessons/advanced/a01-effects/a01.bad.tsx',
  'src/lessons/beginner/b03-list/b03.demo.tsx',
  'src/lessons/__fixtures__/counter.tsx',
  'src/lessons/__fixtures__/nested/panel.tsx',
  'src/fieldguide/entries/effects/leak.good.tsx',
  'src/fieldguide/entries/state/stale.bad.tsx',
  'src/lessons/beginner/b18-closure/b18.good.tsx?t=1234',
  '/@fs/opt/dev/frontend/src/lessons/__fixtures__/counter.tsx',
  'src\\lessons\\__fixtures__\\counter.tsx',
  'src\\lessons\\beginner\\b18-closure\\b18.good.tsx',
])('treats %s as a demo file', (id) => {
  expect(isDemoFile(id)).toBe(true);
});

it.each([
  'src/lessons/beginner/b18-closure/index.tsx',
  'src/lessons/beginner/b18-closure/b18.test.tsx',
  'src/lessons/__fixtures__/counter.test.tsx',
  'src/lessons/__fixtures__/counter.ts',
  'src/app/App.tsx',
  'src/engine/types.ts',
  'src/lab/jsx-runtime.ts',
  'src/fieldguide/entries/effects/index.tsx',
  'src/lessons/b18-closure/b18.good.ts',
  'src/lessonsomething/foo.good.tsx',
])("keeps React's runtime for %s", (id) => {
  expect(isDemoFile(id)).toBe(false);
});

it('renders a fixture demo through the lab JSX runtime', () => {
  const callsBefore = getLabJsxCallCount();

  render(<Counter />);

  expect(screen.getByText('Count: 0')).toBeTruthy();
  expect(getLabJsxCallCount()).toBeGreaterThan(callsBefore);
});

it('configures the inline runtime plugin and keeps names in a build', () => {
  expect(configSource).toContain('resolveId');
  expect(configSource).toContain('react/jsx-runtime');
  expect(configSource).toContain('isDemoFile');
  expect(configSource).toMatch(/minify:\s*false/);
});

it('does not wrap a component created outside a demo file', () => {
  render(<Counter />);

  expect(eventTexts().filter((text) => text.startsWith('render '))).toEqual([]);
});

it('keeps the component name (displayName first, then name without $digits)', () => {
  function Original() {
    return null;
  }
  (Original as { displayName?: string }).displayName = 'Clock';
  const Clock$1 = () => null;
  const anonymous = (() => () => null)();

  const nameOf = (type: React.ElementType) =>
    (traceComponent(type) as { displayName?: string }).displayName;

  expect(nameOf(Original)).toBe('Clock');
  expect(nameOf(Clock$1)).toBe('Clock');
  expect(nameOf(anonymous)).toBe('Anonymous');
});

it('caches one wrapper per component type', () => {
  expect(traceComponent(Sibling)).toBe(traceComponent(Sibling));
  expect(jsx(Sibling, {}).type).toBe(jsx(Sibling, {}).type);
});

it('numbers two sibling instances 1 and 2 through the JSX runtime', () => {
  render(<SiblingPair />);

  expect(renderTexts()).toEqual(['render Sibling#1', 'render Sibling#2']);
});

it('keeps the wrapper identity across renders and emits render every call', () => {
  const Wrapped = traceComponent(HookedCounter);

  render(<Wrapped />);
  expect(renderTexts()).toEqual(['render HookedCounter#1']);

  fireEvent.click(screen.getByRole('button', { name: 'Count: 0' }));

  expect(renderTexts()).toEqual(['render HookedCounter#1', 'render HookedCounter#1']);
});

it('leaves class, memo, lazy and object types alone', () => {
  class Classy extends React.Component {
    render() {
      return <p>class</p>;
    }
  }
  const Memo = React.memo(NoHooks);
  const Lazy = React.lazy(async () => ({ default: NoHooks }));
  const Context = React.createContext<string | null>(null);

  expect(traceComponent(Classy)).toBe(Classy);
  expect(traceComponent(Memo)).toBe(Memo);
  expect(traceComponent(Lazy)).toBe(Lazy);
  expect(traceComponent(Context.Provider)).toBe(Context.Provider);
  expect(jsx(Classy, {}).type).toBe(Classy);
  expect(jsx(Memo, {}).type).toBe(Memo);
  expect(jsx(Lazy, {}).type).toBe(Lazy);
  expect(jsx(Context.Provider, { value: 'x' }).type).toBe(Context.Provider);
  expect(jsx('div', {}).type).toBe('div');
});

it('sets the current instance while the component runs and restores it after', () => {
  let seen: ReturnType<typeof getCurrentInstance> = null;
  function Probe() {
    seen = getCurrentInstance();
    return null;
  }
  const Wrapped = traceComponent(Probe);

  expect(getCurrentInstance()).toBeNull();
  render(<Wrapped />);

  expect(seen).toEqual({ comp: 'Probe', instance: 1 });
  expect(getCurrentInstance()).toBeNull();
});

it('emits render on mount and unmount in a microtask, and updates labValues', async () => {
  const Wrapped = traceComponent(NoHooks);

  const { unmount } = render(<Wrapped />);

  expect(renderTexts()).toEqual(['render NoHooks#1']);
  expect(labValues.getSnapshot().instances).toEqual([
    { comp: 'NoHooks', instance: 1, mounted: true, hooks: [] },
  ]);
  expect(labValues.isMounted({ comp: 'NoHooks', instance: 1 })).toBe(true);

  unmount();
  await waitFor(() => expect(eventTexts()).toContain('unmount NoHooks#1'));

  expect(labValues.isMounted({ comp: 'NoHooks', instance: 1 })).toBe(false);
});

it('does not mark the render after a bail-out as a dev-only re-run', async () => {
  function Bails() {
    const [state, dispatch] = React.useReducer((value: object) => value, {});
    return (
      <button type="button" onClick={() => dispatch()}>
        {Object.keys(state).length}
      </button>
    );
  }
  const Traced = traceComponent(Bails);
  render(<Traced />);
  for (let click = 0; click < 3; click += 1) {
    fireEvent.click(screen.getByRole('button'));
    await Promise.resolve();
  }
  const renders = labBus.getEvents().filter((event) => event.kind === 'render');
  expect(renders.length).toBeGreaterThan(2);
  expect(renders.filter((event) => event.devRerun)).toEqual([]);
});
