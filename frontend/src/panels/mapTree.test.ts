import { expect, it } from 'vitest';
import type { MapNode, MapReason, MapSnapshot } from '../lab/renderMapCore';
import { boxSentences, commitSentence, groupText, shortReasons } from './mapText';
import { MAX_BOXES, findBox, viewCommit } from './mapTree';
import type { MapGroup, MapItem } from './mapTree';

function node(id: number, name: string, parent: number | null, patch: Partial<MapNode> = {}): MapNode {
  return {
    id,
    name,
    number: 1,
    key: null,
    memo: false,
    parent,
    placeKnown: true,
    addedIn: 1,
    removedIn: null,
    rendered: 1,
    calls: 1,
    ...patch,
  };
}

const first: MapReason[] = [{ kind: 'first' }];

function map(nodes: MapNode[], commits: Partial<MapSnapshot['commits'][number]>[]): MapSnapshot {
  return {
    session: 1,
    nodes,
    commits: commits.map((commit, index) => ({
      n: index + 1,
      t: index,
      renders: [],
      removed: [],
      orders: [],
      ...commit,
    })),
    dropped: 0,
    orders: [],
    notDrawn: [],
  };
}

const names = (items: readonly MapItem[]): unknown[] =>
  items.map((item) =>
    item.kind === 'box' ? [item.node.id, item.count, ...names(item.inside)] : item.id,
  );

it('shows the tree, the order and the counts as they were at that commit', () => {
  const snapshot = map(
    [
      node(1, 'App', null, { rendered: 3 }),
      node(2, 'Row', 1),
      node(3, 'Row', 1, { rendered: 2 }),
      node(4, 'Old', 1, { removedIn: 2 }),
      node(5, 'New', 3, { addedIn: 3 }),
    ],
    [
      { renders: [1, 2, 3, 4].map((id) => ({ id, reasons: first })), orders: [{ parent: 1, children: [2, 3, 4] }] },
      { renders: [{ id: 1, reasons: [] }], removed: [4], orders: [{ parent: 1, children: [3, 2] }] },
      { renders: [1, 3, 5].map((id) => ({ id, reasons: first })) },
    ],
  );
  expect(names(viewCommit(snapshot, 1)?.tree ?? [])).toEqual([[1, 1, [2, 1], [3, 1], [4, 1]]]);
  expect(names(viewCommit(snapshot, 2)?.tree ?? [])).toEqual([[1, 2, [3, 1], [2, 1]]]);
  expect(names(viewCommit(snapshot, 3)?.tree ?? [])).toEqual([[1, 3, [3, 2, [5, 1]], [2, 1]]]);
  const second = viewCommit(snapshot, 2);
  expect(second && commitSentence(second, 3)).toBe(
    'Commit 2 of 3: 1 of 3 components rendered. Removed: Old.',
  );
  expect(viewCommit(snapshot, 9)).toBeNull();
});

it('puts many boxes of one name in a group that hides nothing', () => {
  const rows = Array.from({ length: 200 }, (_, index) => node(index + 2, 'Row', 1));
  const inside = node(900, 'Button', 2);
  const snapshot = map(
    [node(1, 'App', null), ...rows, inside],
    [{ renders: [3, 4, 900].map((id) => ({ id, reasons: [{ kind: 'state', hook: 1, from: '0', to: '1' }] })) }],
  );
  const app = findBox(viewCommit(snapshot, 1)?.tree ?? [], 1);
  const group = app?.inside[0] as MapGroup;
  expect(app?.inside).toHaveLength(1);
  expect(groupText(snapshot, group)).toBe('2 rendered (own state), 198 not. Inside them 1 rendered.');

  const open = viewCommit(snapshot, 1, new Set([group.id]));
  expect((findBox(open?.tree ?? [], 1)?.inside[0] as MapGroup).boxes).toHaveLength(30);
});

it('draws a bounded number of boxes and says how many are left out', () => {
  const many = Array.from({ length: 300 }, (_, index) => node(index + 2, `Part${index}`, 1));
  const view = viewCommit(map([node(1, 'App', null), ...many], [{}]), 1);
  expect(findBox(view?.tree ?? [], 1)?.inside).toHaveLength(MAX_BOXES - 1);
  expect(view?.leftOut).toBe(301 - MAX_BOXES);
});

it('keeps a box without a known place apart', () => {
  const view = viewCommit(map([node(1, 'App', null), node(2, 'Lost', null, { placeKnown: false })], [{}]), 1);
  expect(names(view?.tree ?? [])).toEqual([[1, 1]]);
  expect(names(view?.unplaced ?? [])).toEqual([[2, 1]]);
});

it('says who wrote a part, and never more than was seen', () => {
  const snapshot = map(
    [node(1, 'App', null), node(2, 'Frame', 1), node(3, 'Chart', 2), node(4, 'Row', 1, { memo: true })],
    [
      {
        renders: [
          { id: 1, reasons: [] },
          { id: 3, reasons: [{ kind: 'props', by: 1, changed: [] }] },
          { id: 4, reasons: [{ kind: 'props', by: null, changed: [{ name: 'onPick', now: 'function' }] }] },
        ],
      },
    ],
  );
  const view = viewCommit(snapshot, 1);
  if (!view) {
    throw new Error('no view');
  }
  const story = (id: number) => {
    const box = findBox(view.tree, id);
    return box ? boxSentences(snapshot, view, box, true).join(' ') : '';
  };
  expect(story(1)).toContain('Why: not known.');
  expect(story(2)).toContain('App around it rendered, but React did not need to call this one');
  expect(story(3)).toContain('App is not the box around it');
  expect(story(4)).toContain('the map did not see which component wrote them');
  expect(story(4)).toContain('Different props: onPick (a new function). So memo did not skip it.');
  expect(shortReasons(snapshot, snapshot.nodes[2], [{ kind: 'props', by: 2, changed: [] }])).toBe(
    'parent rendered',
  );
  expect(shortReasons(snapshot, snapshot.nodes[2], [])).toBe('cause not known');
});
