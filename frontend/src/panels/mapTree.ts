// From the recorder's snapshot to the boxes of one commit
// (docs/architecture/render-map-spec.md section 2). Pure, so the lessons and the
// Sandbox draw the same tree and each rule can be tested without a demo.
import type { MapCommit, MapNode, MapReason, MapSnapshot } from '../lab/renderMapCore';
import { groupText } from './mapText';

export const GROUP_FROM = 13;
export const GROUP_SHOWN = 30;
export const MAX_BOXES = 150;

export type MapBox = {
  kind: 'box';
  node: MapNode;
  // Commits in which it rendered, up to the commit on show.
  count: number;
  // Null when it did not render in this commit; empty when the cause is not known.
  reasons: MapReason[] | null;
  inside: MapItem[];
};

// Many boxes of one name beside each other.
export type MapGroup = {
  kind: 'group';
  id: string;
  name: string;
  memo: boolean;
  size: number;
  // One of them rendered, or a box inside them: a closed group must not hide it.
  lit: boolean;
  text: string;
  open: boolean;
  boxes: MapBox[];
};

export type MapItem = MapBox | MapGroup;

export type MapView = {
  commit: MapCommit;
  tree: MapItem[];
  // Boxes whose place in the tree was not seen.
  unplaced: MapItem[];
  alive: number;
  rendered: number;
  added: MapNode[];
  removed: MapNode[];
  // Boxes left out because there are too many.
  leftOut: number;
  hasMemo: boolean;
};

export function viewCommit(
  map: MapSnapshot,
  n: number,
  openGroups: ReadonlySet<string> = new Set(),
): MapView | null {
  const commit = map.commits.find((candidate) => candidate.n === n);
  if (!commit) {
    return null;
  }
  const alive = map.nodes.filter(
    (node) => node.addedIn <= n && (node.removedIn === null || node.removedIn > n),
  );
  const reasons = new Map(commit.renders.map((entry) => [entry.id, entry.reasons]));

  // The total of a box, less what came after this commit.
  const later = new Map<number, number>();
  const order = new Map(map.orders.map((entry) => [entry.parent, entry.children]));
  for (const other of map.commits) {
    if (other.n <= n) {
      for (const entry of other.orders) {
        order.set(entry.parent, entry.children);
      }
    } else {
      for (const { id } of other.renders) {
        later.set(id, (later.get(id) ?? 0) + 1);
      }
    }
  }

  const ids = new Set(alive.map((node) => node.id));
  const inside = new Map<number | null, MapNode[]>();
  for (const node of alive) {
    const parent = node.parent !== null && ids.has(node.parent) ? node.parent : null;
    const list = inside.get(parent);
    if (list) {
      list.push(node);
    } else {
      inside.set(parent, [node]);
    }
  }
  for (const [parent, nodes] of inside) {
    const known = new Map((parent === null ? [] : (order.get(parent) ?? [])).map((id, i) => [id, i]));
    const at = (node: MapNode) => known.get(node.id) ?? known.size + node.id;
    nodes.sort((a, b) => at(a) - at(b));
  }

  // With a list of its own: a long chain of boxes must not fill the call stack.
  function countRendered(nodes: readonly MapNode[]): number {
    const todo = [...nodes];
    let count = 0;
    for (let node = todo.pop(); node; node = todo.pop()) {
      count += reasons.has(node.id) ? 1 : 0;
      todo.push(...(inside.get(node.id) ?? []));
    }
    return count;
  }

  let room = MAX_BOXES;
  let drawn = 0;

  function toBox(node: MapNode): MapBox {
    room -= 1;
    drawn += 1;
    return {
      kind: 'box',
      node,
      count: Math.max(0, node.rendered - (later.get(node.id) ?? 0)),
      reasons: reasons.get(node.id) ?? null,
      inside: toItems(inside.get(node.id) ?? [], String(node.id)),
    };
  }

  function toItems(nodes: MapNode[], where: string): MapItem[] {
    const sameName = new Map<string, MapNode[]>();
    for (const node of nodes) {
      const name = `${node.memo} ${node.name}`;
      const list = sameName.get(name);
      if (list) {
        list.push(node);
      } else {
        sameName.set(name, [node]);
      }
    }
    const items: MapItem[] = [];
    for (const node of nodes) {
      const name = `${node.memo} ${node.name}`;
      const list = sameName.get(name) ?? [];
      if (list.length < GROUP_FROM) {
        if (room > 0) {
          items.push(toBox(node));
        }
      } else if (list[0] === node && room > 0) {
        room -= 1;
        const id = `${where}/${name}`;
        const open = openGroups.has(id);
        const boxes: MapBox[] = [];
        // What the group stands for is counted as drawn, its insides are not.
        drawn += list.length;
        if (open) {
          for (const member of list.slice(0, GROUP_SHOWN)) {
            if (room > 0) {
              boxes.push(toBox(member));
              drawn -= 1;
            }
          }
        }
        const renderedHere = list.flatMap((member) => {
          const why = reasons.get(member.id);
          return why ? [{ node: member, reasons: why }] : [];
        });
        const insideRendered = countRendered(list) - renderedHere.length;
        items.push({
          kind: 'group',
          id,
          name: node.name,
          memo: node.memo,
          size: list.length,
          lit: renderedHere.length > 0 || insideRendered > 0,
          text: groupText(map, list.length, renderedHere, insideRendered),
          open,
          boxes,
        });
      }
    }
    return items;
  }

  const top = inside.get(null) ?? [];
  const tree = toItems(
    top.filter((node) => node.placeKnown),
    'top',
  );
  const unplaced = toItems(
    top.filter((node) => !node.placeKnown),
    'unplaced',
  );

  return {
    commit,
    tree,
    unplaced,
    alive: alive.length,
    rendered: commit.renders.length,
    added: alive.filter((node) => node.addedIn === n),
    removed: map.nodes.filter((node) => node.removedIn === n),
    leftOut: alive.length - drawn,
    hasMemo: alive.some((node) => node.memo),
  };
}

export function findBox(items: readonly MapItem[], id: number): MapBox | null {
  for (const item of items) {
    if (item.kind === 'box' && item.node.id === id) {
      return item;
    }
    const found = findBox(item.kind === 'box' ? item.inside : item.boxes, id);
    if (found) {
      return found;
    }
  }
  return null;
}
