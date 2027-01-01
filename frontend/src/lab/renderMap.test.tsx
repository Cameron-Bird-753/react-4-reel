// The recorder of the render map (docs/architecture/render-map-spec.md). The
// demos here are written with the lab's `jsx`, as the JSX runtime does for demo
// files; some tests use the real lesson demos.
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import * as React from 'react';
import { createPortal } from 'react-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { memo, useContext, useMemo, useReducer, useState } from '@lab/react';
import { ConditionalPositionShift } from '../lessons/advanced/a01-reconciliation/conditional-position-shift.bad';
import { WidgetSwap } from '../lessons/advanced/a01-reconciliation/WidgetSwap.good';
import { FilteredGrid } from '../lessons/advanced/a02-memoisation/Grid.good';
import { MemoNewProps } from '../lessons/advanced/a02-memoisation/memo-new-props.bad';
import { StateWhereItIsUsed } from '../lessons/optimisation/o05-state-placement/NoteFrame.good';
import { labBus } from './bus';
import { jsx, traceComponent } from './jsx-runtime';
import { labRenderMap } from './renderMap';
import { createRenderMap } from './renderMapCore';
import type { MapCommit, MapReason, MapSnapshot } from './renderMapCore';
import { labValues } from './values';

vi.mock('../lessons/optimisation/slow-work', () => ({
  drawChart: () => [1, 2],
  timed: (work: () => unknown) => ({ value: work(), cost: 'under 1 ms' }),
}));

beforeEach(reset);
afterEach(async () => {
  cleanup();
  await Promise.resolve();
  reset();
});

function reset() {
  labBus.clear();
  labValues.clear();
  labRenderMap.clear();
}

async function settle(): Promise<MapSnapshot> {
  await act(async () => {
    await Promise.resolve();
  });
  return labRenderMap.getSnapshot();
}

async function show(Demo: React.ComponentType) {
  const Traced = traceComponent(Demo);
  const element = <Traced />;
  labRenderMap.top(element);
  const view = render(element);
  await settle();
  return view;
}

function label(map: MapSnapshot, id: number): string {
  const node = map.nodes.find((candidate) => candidate.id === id);
  if (!node) {
    return `?${id}`;
  }
  return node.key ?? (node.number > 1 ? `${node.name} (${node.number})` : node.name);
}

function reasonText(map: MapSnapshot, reason: MapReason): string {
  switch (reason.kind) {
    case 'first':
      return 'first';
    case 'state':
      return `state ${reason.hook}: ${reason.from} -> ${reason.to}${reason.rendering ? ' while rendering' : ''}`;
    case 'context':
      return `context ${reason.hook}`;
    case 'props':
      return `${reason.earlier ? 'older ' : ''}props from ${reason.by === null ? '?' : label(map, reason.by)}: ${reason.changed
        .map((change) => `${change.name}=${change.now}`)
        .join(', ')}`;
  }
}

function lines(map: MapSnapshot, commit: MapCommit | undefined): string[] {
  return (commit?.renders ?? [])
    .map(
      ({ id, reasons }) =>
        [id, `${label(map, id)}: ${reasons.map((r) => reasonText(map, r)).join(' + ') || 'not known'}`] as const,
    )
    .sort((a, b) => a[0] - b[0])
    .map(([, text]) => text);
}

const last = (map: MapSnapshot) => lines(map, map.commits.at(-1));
const parentOf = (map: MapSnapshot, name: string) => {
  const node = map.nodes.find((candidate) => label(map, candidate.id) === name);
  return node?.parent == null ? null : label(map, node.parent);
};

it('notes own state, the parent and the quiet siblings', async () => {
  function Counter() {
    const [count, setCount] = useState(0);
    return jsx('button', { onClick: () => setCount(count + 1), children: [`n${count}`, jsx(Leaf, {}, 'l')] });
  }
  function Leaf() {
    return jsx('i', { children: 'leaf' });
  }
  function App() {
    return jsx('div', { children: [jsx(Counter, {}, 'a'), jsx(Leaf, {}, 'b')] });
  }
  await show(App);
  let map = labRenderMap.getSnapshot();
  expect(last(map)).toEqual(['App: first', 'a: first', 'l: first', 'b: first']);
  expect(map.nodes.map((node) => node.placeKnown)).toEqual([true, true, true, true]);
  expect([parentOf(map, 'App'), parentOf(map, 'a'), parentOf(map, 'l'), parentOf(map, 'b')]).toEqual([
    null,
    'App',
    'a',
    'App',
  ]);

  fireEvent.click(screen.getByRole('button'));
  map = await settle();
  expect(map.commits).toHaveLength(2);
  expect(last(map)).toEqual(['a: state 1: 0 -> 1', 'l: props from a: ']);
  expect(map.nodes.map((node) => [label(map, node.id), node.rendered])).toEqual([
    ['App', 1],
    ['a', 2],
    ['l', 2],
    ['b', 1],
  ]);
});

it('follows memo components without a line in the Timeline (a02, good)', async () => {
  await show(FilteredGrid);
  let map = labRenderMap.getSnapshot();
  const rows = map.nodes.filter((node) => node.memo);
  expect(rows).toHaveLength(8);
  expect(rows.every((row) => row.name === 'GridRow' && row.placeKnown)).toBe(true);
  expect(labBus.getEvents().filter((event) => event.kind === 'render')).toHaveLength(1);
  expect(labValues.getSnapshot().instances).toHaveLength(1);

  // Typing leaves the rows alone ...
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'e' } });
  map = await settle();
  expect(last(map)).toEqual(['FilteredGrid: state 1: "" -> "e"']);
  expect(screen.getByText('Queue renders: 1')).toBeTruthy();

  // ... a selection renders the one row whose prop is different.
  fireEvent.click(screen.getByRole('button', { name: 'Select Queue' }));
  map = await settle();
  expect(last(map)).toEqual([
    'FilteredGrid: state 2: null -> "queue"',
    'queue: props from FilteredGrid: selected=value',
  ]);
  expect(screen.getByText('Queue renders: 2')).toBeTruthy();
});

it('names the props that make memo useless (a02, bad)', async () => {
  await show(MemoNewProps);
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'e' } });
  const map = await settle();
  const rows = last(map).slice(1);
  expect(rows.length).toBeGreaterThan(3);
  expect(rows.every((row) => /props from MemoNewProps: .*=(function|object)/.test(row))).toBe(true);
});

it('keeps children from above quiet, inside the frame that shows them (o05, good)', async () => {
  await show(StateWhereItIsUsed);
  let map = labRenderMap.getSnapshot();
  expect(parentOf(map, 'Chart')).toBe('NoteFrame');

  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'a' } });
  map = await settle();
  expect(last(map)).toEqual(['NoteFrame: state 1: "" -> "a"']);
});

it('follows a move of keyed boxes and the order per commit (a01, good)', async () => {
  await show(WidgetSwap);
  const order = (map: MapSnapshot, at: number) =>
    map.commits
      .filter((commit) => commit.n <= at)
      .flatMap((commit) => commit.orders)
      .filter((entry) => entry.parent === 1)
      .at(-1)
      ?.children.map((id) => label(map, id));
  fireEvent.click(screen.getByRole('button', { name: /Move Queue up/ }));
  const map = await settle();
  expect(order(map, 1)).toEqual(['requests', 'queue', 'faults']);
  expect(order(map, 2)).toEqual(['queue', 'requests', 'faults']);
  expect(map.nodes.every((node) => node.rendered === 2 && node.removedIn === null)).toBe(true);
});

it('shows removed and new boxes (a01, missing keys)', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  await show(ConditionalPositionShift);
  fireEvent.click(screen.getByRole('button', { name: 'Show banner' }));
  let map = await settle();
  // Without keys React compares by position: the first card is thrown away.
  const removed = map.commits[1].removed.map((id) => label(map, id));
  expect(removed).toEqual(['WidgetCard']);
  expect(lines(map, map.commits[1])).toContain('Banner: first');
  fireEvent.click(screen.getByRole('button', { name: 'Hide banner' }));
  map = await settle();
  expect(map.commits[2].removed.map((id) => label(map, id))).toContain('Banner');
  vi.restoreAllMocks();
});

it('knows a changed context value, also behind memo, and two reasons at once', async () => {
  const Theme = React.createContext('light');
  Theme.displayName = 'Theme';
  const Reader = memo(function Reader() {
    return jsx('p', { children: useContext(Theme) });
  });
  const Wall = memo(function Wall() {
    return jsx(Reader, {});
  });
  function App() {
    const [theme, setTheme] = useState('light');
    return jsx(Theme.Provider, {
      value: theme,
      children: [
        jsx('button', { onClick: () => setTheme('dark'), children: 'go' }, 'x'),
        jsx(Wall, {}, 'w'),
        jsx(Plain, {}, 'p'),
      ],
    });
  }
  function Plain() {
    return jsx('b', { children: useContext(Theme) });
  }
  await show(App);
  fireEvent.click(screen.getByRole('button'));
  const map = await settle();
  expect(last(map)).toEqual([
    'App: state 1: "light" -> "dark"',
    'Reader: context 1',
    'p: context 1 + props from App: ',
  ]);
  expect(parentOf(map, 'Reader')).toBe('w');
  expect(map.notDrawn).toEqual([]);
});

it('asks a compare function exactly as often as React and believes its answer', async () => {
  const compare = vi.fn((a: { n: number }, b: { n: number }) => a.n % 2 === b.n % 2);
  const Odd = memo(function Odd({ n }: { n: number }) {
    return jsx('p', { children: `odd ${n}` });
  }, compare);
  function App() {
    const [n, add] = useReducer((value: number) => value + 1, 0);
    return jsx('div', {
      children: [jsx('button', { onClick: () => add(), children: 'go' }, 'x'), jsx(Odd, { n }, 'o')],
    });
  }
  await show(App);
  fireEvent.click(screen.getByRole('button'));
  let map = await settle();
  expect(last(map)).toEqual(['App: state 1: 0 -> 1', 'o: props from App: n=value']);
  fireEvent.click(screen.getByRole('button'));
  map = await settle();
  expect(last(map)).toEqual(['App: state 1: 1 -> 2', 'o: props from App: n=value']);
  expect(compare).toHaveBeenCalledTimes(2);
});

it('says "not known" for a cause that nobody reports', async () => {
  let listener = () => {};
  let value = 0;
  function Store() {
    const shown = React.useSyncExternalStore(
      (callback) => {
        listener = callback;
        return () => {};
      },
      () => value,
    );
    return jsx('p', { children: shown });
  }
  await show(Store);
  act(() => {
    value = 1;
    listener();
  });
  expect(last(await settle())).toEqual(['Store: not known']);
});

it('counts a call that React threw away without a commit', async () => {
  function Same() {
    const [value, setValue] = useState(0);
    return jsx('button', { onClick: () => setValue(1), children: value });
  }
  await show(Same);
  for (let click = 0; click < 3; click += 1) {
    fireEvent.click(screen.getByRole('button'));
    await settle();
  }
  const map = labRenderMap.getSnapshot();
  expect(map.commits).toHaveLength(2);
  expect(map.nodes[0]).toMatchObject({ rendered: 2, calls: 3 });
  // The Timeline lists all three calls.
  expect(labBus.getEvents().filter((event) => event.kind === 'render')).toHaveLength(3);
});

it.each([false, true])('knows the cause after a call that React threw away, strict %s', async (strict) => {
  function Form() {
    const [n, setN] = useState(0);
    const [same, setSame] = useState('a');
    return jsx('div', {
      children: [
        jsx('button', { onClick: () => setN((value) => value + 1), children: `add ${n}` }, 'x'),
        jsx('button', { onClick: () => setSame('b'), children: `same ${same}` }, 'y'),
      ],
    });
  }
  const element = React.createElement(traceComponent(Form));
  render(strict ? <React.StrictMode>{element}</React.StrictMode> : element);
  await settle();
  fireEvent.click(screen.getByText(/^same/));
  await settle();
  // React calls it for this one, sees no change and commits nothing.
  fireEvent.click(screen.getByText(/^same/));
  let map = await settle();
  expect(map.commits).toHaveLength(2);
  expect(map.nodes[0]).toMatchObject({ rendered: 2, calls: 3 });
  fireEvent.click(screen.getByText(/^add/));
  map = await settle();
  expect(last(map)).toEqual(['Form: state 1: 0 -> 1']);
  expect(map.nodes[0]).toMatchObject({ rendered: 3, calls: 4 });
});

it('gives StrictMode no extra calls, commits or removals', async () => {
  const Inner = memo(function Inner() {
    return null;
  });
  function App() {
    const [n, setN] = useState(0);
    return jsx('button', { onClick: () => setN(n + 1), children: jsx(Inner, {}) });
  }
  const Traced = traceComponent(App);
  render(
    <React.StrictMode>
      <Traced />
    </React.StrictMode>,
  );
  await settle();
  fireEvent.click(screen.getByRole('button'));
  const map = await settle();
  expect(map.commits.map((commit) => commit.renders.length)).toEqual([2, 1]);
  expect(map.commits.flatMap((commit) => commit.removed)).toEqual([]);
  expect(map.nodes.map((node) => [node.name, node.rendered, node.calls])).toEqual([
    ['App', 2, 2],
    ['Inner', 1, 1],
  ]);
});

it('splits two commits of one turn (a layout effect that sets state)', async () => {
  function Twice() {
    const [n, setN] = useState(0);
    React.useLayoutEffect(() => setN(1), []);
    return jsx('p', { children: n });
  }
  await show(Twice);
  const map = labRenderMap.getSnapshot();
  expect(map.commits.map((commit) => lines(map, commit))).toEqual([
    ['Twice: first'],
    ['Twice: state 1: 0 -> 1'],
  ]);
});

it('finds the place through a portal and a class, and names what has no box', async () => {
  function Leaf() {
    return null;
  }
  class Boundary extends React.Component<{ children: React.ReactNode }> {
    render() {
      return this.props.children;
    }
  }
  class Writer extends React.Component {
    render() {
      return jsx(Leaf, {}, 'hidden');
    }
  }
  function App() {
    return jsx(React.Fragment, {
      children: [
        createPortal(jsx(Leaf, {}, 'portal'), document.body, 'p'),
        jsx(Boundary, { children: jsx(Leaf, {}, 'class') }, 'b'),
        jsx(Writer, {}, 'w'),
      ],
    });
  }
  await show(App);
  const map = labRenderMap.getSnapshot();
  expect(parentOf(map, 'portal')).toBe('App');
  expect(parentOf(map, 'class')).toBe('App');
  expect(map.notDrawn).toEqual([
    { name: 'Boundary', kind: 'class' },
    { name: 'Writer', kind: 'class' },
  ]);
  // Nobody saw who shows this one: no guess.
  expect(map.nodes.filter((node) => !node.placeKnown)).toHaveLength(1);
});

it('does not choose a place for one element that two components show', async () => {
  const Leaf = traceComponent(() => null);
  const shared = jsx(Leaf, {});
  const Left = () => jsx('div', { children: shared });
  const Right = () => jsx('div', { children: shared });
  const App = () => jsx('div', { children: [jsx(Left, {}, 'left'), jsx(Right, {}, 'right')] });
  await show(App);
  const map = labRenderMap.getSnapshot();
  expect(map.nodes.filter((node) => !node.placeKnown)).toHaveLength(2);
});

it('records the unmount and forgets a session on clear', async () => {
  const view = await show(FilteredGrid);
  view.unmount();
  let map = await settle();
  expect(map.commits.at(-1)?.removed).toHaveLength(9);
  const { session } = map;
  labRenderMap.clear();
  map = labRenderMap.getSnapshot();
  expect(map.session).not.toBe(session);
  expect([map.nodes, map.commits, map.notDrawn]).toEqual([[], [], []]);
});

it('stays within its bounds and keeps the counts right', async () => {
  const small = createRenderMap(React, { commits: 3, renders: 100 });
  let bump = () => {};
  const Item = small.quiet(() => null, 'Item', false, false);
  small.draws(Item, 'Item', false);
  const App = small.quiet(
    () => {
      const [n, setN] = React.useState(0);
      bump = () => setN((value) => value + 1);
      // A new key each time: one box goes, one comes.
      return <Item key={n} />;
    },
    'App',
    false,
    false,
  );
  render(<App />);
  for (let index = 0; index < 9; index += 1) {
    await act(async () => bump());
  }
  const map = small.getSnapshot();
  expect(map.commits.map((commit) => commit.n)).toEqual([8, 9, 10]);
  expect(map.dropped).toBe(7);
  expect(map.nodes.find((node) => node.name === 'App')?.rendered).toBe(10);
  // Only the boxes that a kept commit can still show.
  expect(map.nodes.filter((node) => node.name === 'Item').map((node) => node.key)).toEqual([
    '6', '7', '8', '9',
  ].slice(-map.nodes.length + 1));
  expect(map.nodes.length).toBeLessThanOrEqual(5);
});

it('counts a changed order too, because the sandbox page refuses a map that is too big', async () => {
  const small = createRenderMap(React, { commits: 50, renders: 100 });
  let flip = () => {};
  const Row = small.memo(function Row() {
    return null;
  }) as React.FC;
  const ids = Array.from({ length: 30 }, (_, index) => index);
  const App = small.quiet(
    () => {
      const [up, setUp] = React.useState(true);
      flip = () => setUp((value) => !value);
      return (up ? ids : [...ids].reverse()).map((id) => <Row key={id} />);
    },
    'App',
    false,
    false,
  );
  render(<App />);
  for (let index = 0; index < 9; index += 1) {
    await act(async () => flip());
  }
  const places = small
    .getSnapshot()
    .commits.flatMap((commit) => commit.orders.flatMap((order) => order.children));
  expect(places.length).toBeGreaterThan(0);
  expect(places.length).toBeLessThanOrEqual(100);
});

// ----- what the map must not claim -----

const quietOnes = (map: MapSnapshot, at = -1) => {
  const commit = map.commits.at(at);
  return {
    same: commit?.same.map((id) => label(map, id)),
    unknown: commit?.unknown.map((id) => label(map, id)),
  };
};

it('has evidence for a skipped box, or says that there is none', async () => {
  const calls: string[] = [];
  const Part = ({ name }: { name: string }) => {
    calls.push(name);
    return null;
  };
  const Skipped = memo(Part);
  const Asked = memo(Part, () => true);
  class Frozen extends React.Component<{ children: React.ReactNode }> {
    shouldComponentUpdate() {
      return false;
    }
    render() {
      return this.props.children;
    }
  }
  const same = jsx(Part, { name: 'same' }, 'same');
  function App() {
    const [n, setN] = useState(0);
    return jsx('div', {
      children: [
        jsx('button', { onClick: () => setN(n + 1), children: 'go' }, 'go'),
        same,
        jsx(Skipped, { name: 'memo' }, 'memo'),
        jsx(Asked, { name: `asked ${n}` }, 'asked'),
        jsx(Frozen, { children: jsx(Part, { name: 'frozen' }, 'frozen') }, 'f'),
        jsx(Frozen, { children: jsx(Skipped, { name: 'frozen memo' }, 'frozen memo') }, 'g'),
        jsx(React.Activity, { mode: 'hidden', children: jsx(Part, { name: 'hidden' }, 'hidden') }, 'a'),
      ],
    });
  }
  await show(App);
  calls.length = 0;
  fireEvent.click(screen.getByRole('button'));
  await waitFor(() => expect(labRenderMap.getSnapshot().commits.at(-1)?.renders[0].id).not.toBe(1));
  const map = await settle();
  const click = map.commits.findIndex((commit) => commit.n > 1 && commit.renders.some(({ id }) => id === 1));
  // React called the hidden one later, and none of the others.
  expect(calls).toEqual(['hidden']);
  expect(lines(map, map.commits[click])).toEqual(['App: state 1: 0 -> 1']);
  expect(quietOnes(map, click)).toEqual({ same: ['same'], unknown: ['frozen', 'frozen memo', 'hidden'] });
  // App did not render in that later commit.
  expect(last(map)).toEqual(['hidden: older props from App: ']);
});

it('does not say "the same element" or "App rendered" around a part that waits (Suspense)', async () => {
  const calls: string[] = [];
  let go = () => {};
  const wait = new Promise<void>((resolve) => {
    go = resolve;
  });
  function Slow({ n }: { n: number }) {
    if (n > 0) {
      React.use(wait);
    }
    return jsx('i', { children: `slow ${n}` });
  }
  function Sibling() {
    calls.push('Sibling');
    return null;
  }
  function App() {
    const [n, setN] = useState(0);
    return jsx('div', {
      children: [
        jsx('button', { onClick: () => setN(1), children: 'go' }, 'x'),
        jsx(React.Suspense, { fallback: 'wait', children: [jsx(Slow, { n }, 's'), jsx(Sibling, {}, 'b')] }, 'y'),
      ],
    });
  }
  await show(App);
  await act(async () => {
    fireEvent.click(screen.getByRole('button'));
  });
  let map = await settle();
  expect(last(map)).toEqual(['App: state 1: 0 -> 1']);
  expect(quietOnes(map)).toEqual({ same: [], unknown: ['s', 'b'] });
  calls.length = 0;
  await act(async () => go());
  map = await settle();
  expect(screen.getByText('slow 1')).toBeTruthy();
  expect(calls).toEqual(['Sibling']);
  expect(last(map)).toEqual(['s: older props from App: n=value', 'b: older props from App: ']);
});

it.each([false, true])('tells state set while rendering apart from the cause, strict %s', async (strict) => {
  function Follow({ page }: { page: number }) {
    const [shown, setShown] = useState(page);
    const [own, setOwn] = useState(0);
    if (shown !== page) {
      setShown(page);
    }
    if (own === 1) {
      setOwn(2);
    }
    return jsx('button', { onClick: () => setOwn(1), children: `own ${own} page ${shown}` });
  }
  function App() {
    const [page, setPage] = useState(0);
    return jsx('div', {
      children: [jsx('button', { onClick: () => setPage(1), children: 'next' }, 'x'), jsx(Follow, { page }, 'f')],
    });
  }
  const Traced = traceComponent(App);
  const element = <Traced />;
  labRenderMap.top(element);
  render(strict ? <React.StrictMode>{element}</React.StrictMode> : element);
  await settle();
  fireEvent.click(screen.getByText('next'));
  let map = await settle();
  expect(last(map)).toEqual([
    'App: state 1: 0 -> 1',
    'f: props from App: page=value + state 1: 0 -> 1 while rendering',
  ]);
  fireEvent.click(screen.getByText(/^own/));
  map = await settle();
  expect(screen.getByText('own 2 page 1')).toBeTruthy();
  expect(last(map)).toEqual(['f: state 2: 0 -> 1 + state 2: 1 -> 2 while rendering']);
  expect(map.nodes.map((node) => node.calls - node.rendered)).toEqual([0, 0]);
});

it('knows an element from an earlier render (two cached elements change places)', async () => {
  function Part({ name }: { name: string }) {
    return jsx('b', { children: name });
  }
  function App() {
    const [turned, setTurned] = useState(false);
    const one = useMemo(() => jsx(Part, { name: 'one' }), []);
    const two = useMemo(() => jsx(Part, { name: 'two' }), []);
    return jsx('div', {
      children: jsx(React.Fragment, {
        children: [
          jsx('button', { onClick: () => setTurned(true), children: 'turn' }, 'x'),
          jsx('p', { children: turned ? two : one }, 'p'),
          jsx('q', { children: turned ? one : two }, 'q'),
        ],
      }),
    });
  }
  await show(App);
  fireEvent.click(screen.getByRole('button'));
  expect(last(await settle())).toEqual([
    'App: state 1: false -> true',
    'Part: older props from App: name=value',
    'Part (2): older props from App: name=value',
  ]);
});

it('gives no place when a class shows the same element too', async () => {
  const Leaf = traceComponent(() => null);
  const shared = jsx(Leaf, {});
  class Hidden extends React.Component {
    render() {
      return shared;
    }
  }
  const Seen = () => jsx('div', { children: shared });
  const Twice = () => jsx('div', { children: [jsx('p', { children: shared }, 1), jsx('p', { children: shared }, 2)] });
  const App = () => jsx('div', { children: [jsx(Hidden, {}, 'h'), jsx(Seen, {}, 's')] });
  const view = await show(App);
  let map = labRenderMap.getSnapshot();
  expect(map.nodes.filter((node) => !node.placeKnown)).toHaveLength(2);
  expect(map.nodes.every((node) => node.parent === null || node.parent < node.id)).toBe(true);
  view.unmount();
  labRenderMap.clear();
  // Twice in one component is still one certain place.
  await show(Twice);
  map = labRenderMap.getSnapshot();
  expect(map.nodes.map((node) => node.parent)).toEqual([null, 1, 1]);
});

it('forgets what it knew about an element at the top of a file', async () => {
  const Leaf = traceComponent(() => null);
  const shared = jsx(Leaf, {});
  const Before = () => jsx('div', { children: shared });
  const After = () => jsx('div', { children: shared });
  await show(Before);
  // The old demo is still there when the new session starts.
  labRenderMap.clear();
  await show(After);
  const map = labRenderMap.getSnapshot();
  expect(map.nodes.map((node) => [node.name, node.parent, node.placeKnown])).toEqual([
    ['After', null, true],
    ['Anonymous', 1, true],
  ]);
});

it('calls nothing the top of the tree when the demo starts with a class', async () => {
  const Leaf = () => null;
  class Root extends React.Component {
    render() {
      return [jsx(Leaf, {}, 'a'), jsx(Leaf, {}, 'b')];
    }
  }
  await show(Root as unknown as React.ComponentType);
  const map = labRenderMap.getSnapshot();
  expect(map.nodes.map((node) => node.placeKnown)).toEqual([false, false]);
  expect(map.notDrawn).toEqual([{ name: 'Root', kind: 'class' }]);
});

it('finds the children of a provider with a big value, and of a type without a box', async () => {
  const Data = React.createContext<unknown>(null);
  const big = Array.from({ length: 30_000 }, (_, id) => ({ id }));
  const List = React.forwardRef((props: { rows: unknown; children?: React.ReactNode }, ref: React.Ref<HTMLDivElement>) => (
    <div ref={ref}>{props.children}</div>
  ));
  const Leaf = () => null;
  const App = () =>
    jsx(Data.Provider, {
      value: big,
      children: [jsx(List, { rows: big, children: jsx(Leaf, {}, 'in') }, 'l'), jsx(Leaf, {}, 'out')],
    });
  await show(App);
  const map = labRenderMap.getSnapshot();
  expect([parentOf(map, 'in'), parentOf(map, 'out')]).toEqual(['App', 'App']);
});

it('leaves `element.type` of a memo component and the names as they are in React', () => {
  const Row = memo(function Row() {
    return null;
  });
  expect(jsx(Row, {}).type).toBe(Row);
  // The name that React prints in its messages.
  expect((Row as unknown as { type: { name: string } }).type.name).toBe('Row');
  const Named = memo(() => null);
  Named.displayName = 'Given';
  expect((Named as unknown as { type: { name: string } }).type.name).toBe('Given');
});

it('does not keep the props and values of a component that left', async () => {
  // Public Node API; the garbage collector has to run now, not some day.
  type Node = { getBuiltinModule(name: string): { setFlagsFromString(flag: string): void } & { runInNewContext(code: string): () => void } };
  const node = (globalThis as unknown as { process: Node }).process;
  node.getBuiltinModule('node:v8').setFlagsFromString('--expose_gc');
  const gc = node.getBuiltinModule('node:vm').runInNewContext('gc');
  // A recorder of its own: State & leaks keeps values until Reset.
  const own = createRenderMap(React);
  const kept: WeakRef<object>[] = [];
  const Heavy = own.quiet(
    ({ data }: { data: object }) => {
      const [value] = React.useState(() => ({ big: 'value' }));
      own.hook('state', value);
      if (kept.length < 2) {
        kept.push(new WeakRef(data), new WeakRef(value));
      }
      return null;
    },
    'Heavy',
    false,
    false,
  );
  own.draws(Heavy, 'Heavy', false);
  let bump = () => {};
  const App = own.quiet(
    () => {
      const [n, setN] = React.useState(0);
      bump = () => setN((before) => before + 1);
      return n < 2 ? <Heavy data={{ big: 'props' }} /> : null;
    },
    'App',
    false,
    false,
  );
  render(<App />);
  // Several renders, so React itself has let go of the old tree.
  for (let index = 0; index < 5; index += 1) {
    await act(async () => bump());
  }
  await new Promise((resolve) => setTimeout(resolve, 20));
  gc();
  expect(own.getSnapshot().nodes.map((item) => item.name)).toEqual(['App', 'Heavy']);
  expect(kept.map((ref) => typeof ref.deref())).toEqual(['undefined', 'undefined']);
});
