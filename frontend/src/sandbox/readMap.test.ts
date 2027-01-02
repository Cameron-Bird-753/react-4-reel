import { expect, it } from 'vitest';
import type { MapSnapshot } from '../lab/renderMapCore';
import { readMapSnapshot } from './readMap';

function good(): MapSnapshot {
  const node = { number: 1, key: null, memo: false, placeKnown: true, addedIn: 1, removedIn: null, rendered: 1, calls: 1 };
  return {
    session: 3,
    nodes: [
      { id: 1, name: 'App', parent: null, ...node },
      { id: 2, name: '<b>Row</b>', parent: 1, ...node },
    ],
    commits: [
      {
        n: 1,
        t: 0.5,
        renders: [
          { id: 1, reasons: [{ kind: 'first' }] },
          { id: 2, reasons: [{ kind: 'props', by: 1, earlier: false, changed: [{ name: 'a', now: 'object' }] }] },
        ],
        removed: [],
        same: [],
        unknown: [2],
        orders: [{ parent: 1, children: [2] }],
      },
    ],
    dropped: 0,
    orders: [],
    notDrawn: [{ name: 'Old', kind: 'class' }],
  };
}

it('takes a good map, with the run as its session and no extra fields', () => {
  const sent = { ...good(), extra: 'x' };
  expect(readMapSnapshot(sent, 'run-1')).toEqual({ ...good(), session: 'run-1' });
});

it('cuts long text', () => {
  const sent = good();
  sent.nodes[0].name = 'x'.repeat(500);
  expect(readMapSnapshot(sent, 'r')?.nodes[0].name).toHaveLength(60);
});

it.each<[string, (map: MapSnapshot) => unknown]>([
  ['nothing', () => undefined],
  ['a text', () => 'map'],
  ['no nodes', (map) => ({ ...map, nodes: undefined })],
  ['a loop', (map) => ({ ...map, nodes: [{ ...map.nodes[0], parent: 2 }, map.nodes[1]] })],
  ['its own parent', (map) => ({ ...map, nodes: [{ ...map.nodes[0], parent: 1 }] })],
  ['the same id twice', (map) => ({ ...map, nodes: [map.nodes[0], map.nodes[0]] })],
  ['a name that is an object', (map) => ({ ...map, nodes: [{ ...map.nodes[0], name: {} }] })],
  ['a count that is not a number', (map) => ({ ...map, nodes: [{ ...map.nodes[0], rendered: NaN }] })],
  ['a gap between commits', (map) => ({ ...map, commits: [map.commits[0], { ...map.commits[0], n: 7 }] })],
  ['too many commits', (map) => ({ ...map, commits: Array(51).fill(map.commits[0]) })],
  ['too many nodes', (map) => ({ ...map, nodes: Array(5001).fill(map.nodes[0]) })],
  ['boxes without a cause as a text', (map) => ({ ...map, commits: [{ ...map.commits[0], unknown: '2' }] })],
  ['a reason we do not know', (map) => ({ ...map, commits: [{ ...map.commits[0], renders: [{ id: 1, reasons: [{ kind: 'magic' }] }] }] })],
])('refuses %s', (_name, change) => {
  expect(readMapSnapshot(change(good()), 'r')).toBeNull();
});

it('refuses a small message that names one long list many times', () => {
  const sent = good();
  const renders = Array.from({ length: 5000 }, () => sent.commits[0].renders[1]);
  const commits = Array.from({ length: 50 }, (_, index) => ({ ...sent.commits[0], n: index + 1, renders }));
  // A structured clone, as in `postMessage`, keeps the shared list shared.
  const arrived = structuredClone({ ...sent, commits });
  expect(arrived.commits[0].renders).toBe(arrived.commits[1].renders);
  expect(readMapSnapshot(arrived, 'r')).toBeNull();
  // The budget is for one map, not for all of them together.
  expect(readMapSnapshot(good(), 'r')).not.toBeNull();
});
