// The words of the render map (docs/architecture/render-map-spec.md section 2).
// Each sentence says only what the recorder saw.
import type { MapChange, MapNode, MapReason, MapSnapshot } from '../lab/renderMapCore';
import type { MapBox, MapView } from './mapTree';

// The same label as in the Timeline: the number only from the second one on.
export function nodeLabel(node: MapNode): string {
  return node.number > 1 ? `${node.name} (${node.number})` : node.name;
}

function labelOf(map: MapSnapshot, id: number | null): string | null {
  const node = id === null ? undefined : map.nodes.find((candidate) => candidate.id === id);
  return node ? nodeLabel(node) : null;
}

// Two or three words for the box.
export function shortReasons(map: MapSnapshot, node: MapNode, reasons: readonly MapReason[]): string {
  if (reasons.length === 0) {
    return 'cause not known';
  }
  const words = reasons.map((reason) => {
    switch (reason.kind) {
      case 'first':
        return 'first time';
      case 'state':
        return 'own state';
      case 'context':
        return 'context';
      case 'props': {
        if (node.memo) {
          return 'different props';
        }
        const by = labelOf(map, reason.by);
        return by === null ? 'new props' : reason.by === node.parent ? 'parent rendered' : `${by} rendered`;
      }
    }
  });
  return [...new Set(words)].join(' + ');
}

// "500 rendered (first time), 0 not."
export function groupText(
  map: MapSnapshot,
  size: number,
  rendered: readonly { node: MapNode; reasons: readonly MapReason[] }[],
  insideRendered: number,
): string {
  const tally = new Map<string, number>();
  for (const { node, reasons } of rendered) {
    const why = shortReasons(map, node, reasons);
    tally.set(why, (tally.get(why) ?? 0) + 1);
  }
  const why =
    tally.size === 1
      ? ` (${[...tally.keys()][0]})`
      : tally.size > 1
        ? ` (${Array.from(tally, ([text, count]) => `${count} ${text}`).join(', ')})`
        : '';
  const inside = insideRendered > 0 ? ` Inside them ${insideRendered} rendered.` : '';
  return `${rendered.length} rendered${why}, ${size - rendered.length} not.${inside}`;
}

function changeText(change: MapChange): string {
  const now = { function: 'a new function', object: 'a new object', value: 'another value' }[change.now];
  return `${change.name} (${now})`;
}

function reasonSentence(map: MapSnapshot, node: MapNode, reason: MapReason): string {
  switch (reason.kind) {
    case 'first':
      return 'this is its first time. React made it new in this commit.';
    case 'state':
      return reason.from !== null && reason.to !== null
        ? `its own state changed (hook ${reason.hook}: ${reason.from} -> ${reason.to}).`
        : `its own state changed (hook ${reason.hook} has a new object, function or other value).`;
    case 'context':
      return `a context value that it reads changed (${reason.name ? `${reason.name}, ` : ''}hook ${reason.hook}).`;
    case 'props': {
      const by = labelOf(map, reason.by);
      const who =
        by === null
          ? 'it got new props, but the map did not see which component wrote them.'
          : reason.by === node.parent
            ? `${by}, the component around it, rendered and wrote it again.`
            : `${by} rendered and wrote it again.${
                node.parent === null ? '' : ` ${by} is not the box around it: it handed this part on.`
              }`;
      const names = reason.changed.map(changeText).join(', ');
      const props = names
        ? ` Different props: ${names}.${node.memo ? ' So memo did not skip it.' : ''}`
        : node.memo
          ? ' Its own compare function said that the props are different.'
          : ' No prop is different, but without memo React renders it anyway.';
      return `${who}${props}`;
    }
  }
}

// The full story of one box in the commit on show.
export function boxSentences(map: MapSnapshot, view: MapView, box: MapBox, newest: boolean): string[] {
  const { node, reasons } = box;
  const parent = labelOf(map, node.parent);
  const sentences = [
    parent
      ? `It is inside ${parent}.`
      : node.placeKnown
        ? 'It is the top of the tree.'
        : 'Its place in the tree is not known.',
  ];
  if (reasons === null) {
    const parentRendered = view.commit.renders.some((entry) => entry.id === node.parent);
    sentences.push(
      `It did not render in commit ${view.commit.n}.`,
      parentRendered
        ? `${parent} around it rendered, but React did not need to call this one (${
            node.memo ? 'memo, or the same element as before' : 'it got the same element as before'
          }).`
        : '',
    );
  } else if (reasons.length === 0) {
    sentences.push(
      `It rendered in commit ${view.commit.n}. Why: not known. The map saw no change in its props, state or context. ` +
        'Hooks that it does not follow, like useSyncExternalStore or useTransition, can start a render.',
    );
  } else {
    sentences.push(`It rendered in commit ${view.commit.n}.`);
    reasons.forEach((reason, index) => {
      sentences.push(`${index === 0 ? 'Why' : 'Also'}: ${reasonSentence(map, node, reason)}`);
    });
  }
  sentences.push(`Renders up to this commit: ${box.count}.`);
  const extra = node.calls - node.rendered;
  if (newest && extra > 0) {
    sentences.push(
      `React also called it ${extra} ${extra === 1 ? 'time' : 'times'} without a commit: React did not use that result, or is not ready yet.`,
    );
  }
  return sentences.filter((sentence) => sentence !== '');
}

// "Row (3), Banner and 4 more"
function names(nodes: readonly MapNode[]): string {
  const shown = nodes.slice(0, 3).map(nodeLabel).join(', ');
  return nodes.length > 3 ? `${shown} and ${nodes.length - 3} more` : shown;
}

export function commitSentence(view: MapView, last: number): string {
  const { commit, rendered, alive, added, removed } = view;
  const parts = [
    `Commit ${commit.n} of ${last}: ${rendered} of ${alive} ${alive === 1 ? 'component' : 'components'} rendered.`,
  ];
  // The first commit adds everything; that needs no list.
  if (added.length > 0 && added.length < alive) {
    parts.push(`New: ${names(added)}.`);
  }
  if (removed.length > 0) {
    parts.push(`Removed: ${names(removed)}.`);
  }
  return parts.join(' ');
}
