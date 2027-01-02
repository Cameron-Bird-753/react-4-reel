// Reads a render map that the sandbox frame sent (docs/architecture/
// render-map-spec.md section 5). The learner's code runs in that frame and can
// send anything, so every field is checked and the map is built again from
// plain values. One bad field: no map.
import type {
  MapChange,
  MapCommit,
  MapNode,
  MapNotDrawn,
  MapReason,
  MapSnapshot,
} from '../lab/renderMapCore';

const MAX_ITEMS = 5000;
// Of all lists together. A message can name one list many times and still be
// small; here each copy is built again.
const MAX_TOTAL = 50_000;
const MAX_COMMITS = 50;
const MAX_TEXT = 60;

class BadMap extends Error {}

// What is left of MAX_TOTAL for the map that is being read.
let room = 0;

type Fields = Record<string, unknown>;

function fields(value: unknown): Fields {
  if (typeof value !== 'object' || value === null) {
    throw new BadMap();
  }
  return value as Fields;
}

function count(value: unknown): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > 1e9) {
    throw new BadMap();
  }
  return value;
}

function text(value: unknown): string {
  if (typeof value !== 'string') {
    throw new BadMap();
  }
  return value.slice(0, MAX_TEXT);
}

function flag(value: unknown): boolean {
  if (typeof value !== 'boolean') {
    throw new BadMap();
  }
  return value;
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[]): T {
  if (!allowed.includes(value as T)) {
    throw new BadMap();
  }
  return value as T;
}

function maybe<T>(value: unknown, read: (value: unknown) => T): T | null {
  return value === null ? null : read(value);
}

function list<T>(value: unknown, max: number, read: (value: unknown) => T): T[] {
  if (!Array.isArray(value) || value.length > max) {
    throw new BadMap();
  }
  room -= value.length;
  if (room < 0) {
    throw new BadMap();
  }
  return Array.from(value as unknown[], read);
}

function readNode(value: unknown): MapNode {
  const node = fields(value);
  const id = count(node.id);
  const parent = maybe(node.parent, count);
  // A parent is called before its child. This also rules out a loop.
  if (parent !== null && parent >= id) {
    throw new BadMap();
  }
  return {
    id,
    name: text(node.name),
    number: count(node.number),
    key: maybe(node.key, text),
    memo: flag(node.memo),
    parent,
    placeKnown: flag(node.placeKnown),
    addedIn: count(node.addedIn),
    removedIn: maybe(node.removedIn, count),
    rendered: count(node.rendered),
    calls: count(node.calls),
  };
}

function readChange(value: unknown): MapChange {
  const change = fields(value);
  return { name: text(change.name), now: oneOf(change.now, ['function', 'object', 'value']) };
}

function readReason(value: unknown): MapReason {
  const reason = fields(value);
  switch (reason.kind) {
    case 'first':
      return { kind: 'first' };
    case 'state':
      return {
        kind: 'state',
        hook: count(reason.hook),
        from: maybe(reason.from, text),
        to: maybe(reason.to, text),
        rendering: flag(reason.rendering),
      };
    case 'context':
      return { kind: 'context', hook: count(reason.hook), name: maybe(reason.name, text) };
    case 'props':
      return {
        kind: 'props',
        by: maybe(reason.by, count),
        earlier: flag(reason.earlier),
        changed: list(reason.changed, 20, readChange),
      };
    default:
      throw new BadMap();
  }
}

function readOrder(value: unknown): MapCommit['orders'][number] {
  const order = fields(value);
  return { parent: count(order.parent), children: list(order.children, MAX_ITEMS, count) };
}

function readCommit(value: unknown): MapCommit {
  const commit = fields(value);
  if (typeof commit.t !== 'number') {
    throw new BadMap();
  }
  return {
    n: count(commit.n),
    t: commit.t,
    renders: list(commit.renders, MAX_ITEMS, (entry) => {
      const render = fields(entry);
      return { id: count(render.id), reasons: list(render.reasons, 50, readReason) };
    }),
    removed: list(commit.removed, MAX_ITEMS, count),
    same: list(commit.same, MAX_ITEMS, count),
    unknown: list(commit.unknown, MAX_ITEMS, count),
    orders: list(commit.orders, MAX_ITEMS, readOrder),
  };
}

function readNotDrawn(value: unknown): MapNotDrawn {
  const item = fields(value);
  return { name: text(item.name), kind: oneOf(item.kind, ['class', 'function', 'special']) };
}

export function readMapSnapshot(data: unknown, runId: string): MapSnapshot | null {
  room = MAX_TOTAL;
  try {
    const map = fields(data);
    const nodes = list(map.nodes, MAX_ITEMS, readNode);
    const commits = list(map.commits, MAX_COMMITS, readCommit);
    const twice = new Set(nodes.map((node) => node.id)).size !== nodes.length;
    // The panel steps from one number to the next.
    const gap = commits.some((commit, index) => index > 0 && commit.n !== commits[index - 1].n + 1);
    if (twice || gap) {
      return null;
    }
    return {
      // Not the frame's word: a new run is a new session for the panel.
      session: runId,
      nodes,
      commits,
      dropped: count(map.dropped),
      orders: list(map.orders, MAX_ITEMS, readOrder),
      notDrawn: list(map.notDrawn, 20, readNotDrawn),
    };
  } catch (error) {
    if (error instanceof BadMap) {
      return null;
    }
    throw error;
  }
}
