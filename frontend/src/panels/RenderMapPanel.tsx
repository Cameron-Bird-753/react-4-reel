// The live render map (docs/architecture/render-map-spec.md section 2): the
// running demo as a tree of boxes, and which of them rendered in the commit on
// show. The panel reads a snapshot and keeps no copy of it, so the demo runs on
// while the learner steps through earlier commits.
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { KeyboardEvent } from 'react';
import { labRenderMap } from '../lab/renderMap';
import type { MapSnapshot } from '../lab/renderMapCore';
import { boxSentences, commitSentence, nodeLabel, shortReasons } from './mapText';
import { GROUP_SHOWN, findBox, viewCommit } from './mapTree';
import type { MapBox, MapGroup, MapItem } from './mapTree';
import './panels.css';

export const PLAY_MS = 1500;

// The commit that the learner chose; null follows the newest one. The session
// makes a choice from before a Reset worthless.
export type ChosenCommit = { session: number | string; n: number } | null;

export type RenderMapPanelProps = {
  // A new function for each new map, never the map itself: in development React
  // compares changed props deeply for the browser's Performance panel, and a map
  // can hold 20,000 records (render-map-spec section 6).
  getMap: () => MapSnapshot;
  // The owner keeps it, so it survives a change of tab.
  chosen: ChosenCommit;
  onChoose: (chosen: ChosenCommit) => void;
  // Lessons have a Timeline beside the map; the Sandbox has none.
  besideTimeline?: boolean;
};

// The map of the running lesson demo.
export function LabRenderMap(props: Omit<RenderMapPanelProps, 'getMap' | 'besideTimeline'>) {
  const map = useSyncExternalStore(labRenderMap.subscribe, labRenderMap.getSnapshot);
  return <RenderMapPanel {...props} getMap={() => map} besideTimeline />;
}

export function RenderMapPanel({ getMap, chosen, onChoose, besideTimeline = false }: RenderMapPanelProps) {
  const map = getMap();
  const [playing, setPlaying] = useState(false);
  // What a screen reader says: only the answer to a step or a press. The commit
  // line itself changes with every click in the demo, so it stays silent.
  const [said, setSaid] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<{ session: number | string; id: number } | null>(null);
  const [openGroups, setOpenGroups] = useState<ReadonlySet<string>>(new Set());

  const oldest = map.commits[0]?.n ?? 0;
  const newest = map.commits[map.commits.length - 1]?.n ?? 0;
  const paused = chosen !== null && chosen.session === map.session && newest > 0;
  const at = paused ? Math.min(Math.max(chosen.n, oldest), newest) : newest;
  const running = playing && paused && at < newest;
  const view = viewCommit(map, at, openGroups);

  useEffect(() => {
    if (!running) {
      return;
    }
    const timer = setTimeout(() => {
      onChoose({ session: map.session, n: at + 1 });
      if (at + 1 >= newest) {
        setPlaying(false);
      }
    }, PLAY_MS);
    return () => clearTimeout(timer);
  }, [running, at, newest, map.session, onChoose]);

  function show(n: number) {
    onChoose({ session: map.session, n });
  }

  // Another commit can have no box where the focus was. Then the panel takes the
  // focus, so the arrow keys go on.
  const stepped = useRef(false);
  useLayoutEffect(() => {
    if (stepped.current && document.activeElement === document.body) {
      panelRef.current?.focus();
    }
    stepped.current = false;
  }, [at]);

  // The story under the tree takes room; the pressed box must stay in sight.
  useEffect(() => {
    if (selected) {
      const pressed = panelRef.current?.querySelector('.map-box[aria-pressed="true"]');
      pressed?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [selected]);

  function step(by: -1 | 1) {
    const next = at + by;
    if (next < oldest || next > newest) {
      return;
    }
    const nextView = viewCommit(map, next, openGroups);
    setPlaying(false);
    setSaid(nextView ? commitSentence(nextView, newest) : '');
    stepped.current = true;
    show(next);
  }

  function togglePause() {
    setPlaying(false);
    setSaid('');
    if (paused) {
      onChoose(null);
    } else {
      show(at);
    }
  }

  function togglePlay() {
    if (oldest === newest) {
      return;
    }
    setSaid('');
    if (running) {
      setPlaying(false);
      return;
    }
    show(at < newest ? at : oldest);
    setPlaying(true);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }

  function toggleGroup(id: string) {
    setOpenGroups((current) => {
      const next = new Set(current);
      if (!next.delete(id)) {
        next.add(id);
      }
      return next;
    });
  }

  if (!view) {
    return (
      <div className="render-map">
        <p className="map-note">No render yet. Run the demo and its components appear here.</p>
      </div>
    );
  }

  const storyOf = (told: MapBox) =>
    `${nodeLabel(told.node)}: ${boxSentences(map, view, told, at === newest).join(' ')}`;
  const selectedId = selected?.session === map.session ? selected.id : null;
  const box =
    selectedId === null ? null : (findBox(view.tree, selectedId) ?? findBox(view.unplaced, selectedId));
  const selectedNode = map.nodes.find((node) => node.id === selectedId);

  const gone = !selectedNode || selectedNode.addedIn > at || (selectedNode.removedIn ?? Infinity) <= at;

  const boxes = {
    getMap,
    at,
    selectedId,
    onSelect: (pressed: MapBox) => {
      const { id } = pressed.node;
      const closes = id === selectedId;
      setSelected(closes ? null : { session: map.session, id });
      setSaid(closes ? '' : storyOf(pressed));
    },
    onToggleGroup: toggleGroup,
  };

  return (
    // The arrow keys only step; every control inside works without them.
    <div
      className="render-map"
      role="group"
      aria-label="Render map"
      tabIndex={-1}
      ref={panelRef}
      onKeyDown={onKeyDown}
    >
      <div className="map-actions">
        <button type="button" aria-pressed={paused} onClick={togglePause}>
          Pause map
        </button>
        <button type="button" onClick={() => step(-1)} aria-disabled={at <= oldest}>
          Back
        </button>
        <button type="button" onClick={() => step(1)} aria-disabled={at >= newest}>
          Next
        </button>
        <button type="button" onClick={togglePlay} aria-disabled={oldest === newest}>
          {running ? 'Stop' : 'Play slowly'}
        </button>
        <button type="button" onClick={() => paused && togglePause()} aria-disabled={!paused}>
          Newest
        </button>
      </div>
      <p className="map-commit">{commitSentence(view, newest)}</p>
      <p className="map-said" role="status">
        {said}
      </p>

      <div className="map-scroll">
        {paused && (
          <p className="map-note">
            Map paused: the demo keeps running.
            {newest > at && ` ${newest - at} newer ${newest - at === 1 ? 'commit' : 'commits'}.`}
          </p>
        )}
        {view.tree.length > 0 ? (
          <MapList items={view.tree} label="Components in the tree" {...boxes} />
        ) : (
          <p className="map-note">No component is on the page in this commit.</p>
        )}
        {view.unplaced.length > 0 && (
          <>
            <p className="map-note">Place in the tree not known:</p>
            <MapList items={view.unplaced} label="Components without a known place" {...boxes} />
          </>
        )}

        {view.leftOut > 0 && <p className="map-note">{view.leftOut} more components are not drawn.</p>}
        {map.notDrawn.length > 0 && (
          <p className="map-note">
            No box for: {map.notDrawn.map(({ name, kind }) => `${name} (${NOT_DRAWN[kind]})`).join(', ')}.
            What is inside them hangs from the next box above, if the map could see it.
          </p>
        )}
        {besideTimeline && view.hasMemo && (
          <p className="map-note">The Timeline does not list components in memo. This map does.</p>
        )}
        {map.dropped > 0 && (
          <p className="map-note">The first {map.dropped} commits are no longer kept. The counts include them.</p>
        )}
        <details className="map-limits">
          <summary>How to read this map, and what it cannot show</summary>
          <ul>
            <li>
              Each box is one component of the demo. A thick border and a full mark: it rendered in
              this commit. A thin dashed border and an empty mark: it did not. &quot;3x&quot; is the number of
              commits in which it has rendered. Press a box to read why.
            </li>
            <li>
              &quot;Rendered&quot; means that React called the function and used the result. The page does not
              have to change. The DOM panel shows what did.
            </li>
            <li>
              There is no box for HTML elements, fragments, context providers, Suspense, classes,
              lazy, forwardRef and components that helper files write.
            </li>
            <li>
              The map sees changes in props, useState, useReducer and useContext. When something else
              started a render, it says &quot;cause not known&quot;.
            </li>
            <li>
              After two flushSync updates directly after each other, where the first changes nothing,
              the map can say that the state was set while the component rendered. That is not so.
            </li>
            <li>
              &quot;Hook 2&quot; counts only useState, useReducer, useContext, useRef, useMemo, useCallback,
              useEffect and useLayoutEffect. It skips useId, useTransition and all others.
            </li>
            <li>
              To see a component, the page puts a wrapper around it. So
              {' '}<code>{'<Tab />.type === Tab'}</code> is false here for a component without memo.
              {besideTimeline
                ? ' In these demos that is always so, also when the map is closed.'
                : ' Close the map and press Run to run the code without wrappers.'}
            </li>
            <li>
              Boxes beside each other are in page order when the map is certain of it, else in the
              order in which they came.
            </li>
            <li>
              A commit in which no box rendered or left is not counted.
              {besideTimeline &&
                ' The Timeline also lists calls without a commit, and the extra calls of StrictMode.'}
            </li>
          </ul>
        </details>
      </div>
      {selectedNode && (
        <div className="map-story">
          <p>
            {box
              ? storyOf(box)
              : gone
                ? `${nodeLabel(selectedNode)} is not in the tree in commit ${at}.`
                : `${nodeLabel(selectedNode)} is in the tree in commit ${at}, but inside a closed group or not drawn.`}
          </p>
        </div>
      )}
    </div>
  );
}

const NOT_DRAWN = {
  class: 'a class',
  function: 'not written with the JSX of this demo',
  special: 'lazy, forwardRef or another special type',
} as const;

type BoxProps = {
  getMap: () => MapSnapshot;
  at: number;
  selectedId: number | null;
  onSelect: (box: MapBox) => void;
  onToggleGroup: (id: string) => void;
};

function MapList({ items, label, ...rest }: { items: readonly MapItem[]; label?: string } & BoxProps) {
  return (
    <ul className="map-list" aria-label={label}>
      {items.map((item) =>
        item.kind === 'box' ? (
          <MapBoxItem key={item.node.id} box={item} {...rest} />
        ) : (
          <MapGroupItem key={item.id} group={item} {...rest} />
        ),
      )}
    </ul>
  );
}

// The mark is drawn again for each commit, so its short flash starts again.
function Mark({ at, lit }: { at: number; lit: boolean }) {
  return <span key={at} className={lit ? 'map-mark map-mark-lit' : 'map-mark'} aria-hidden="true" />;
}

function MapBoxItem({ box, ...rest }: { box: MapBox } & BoxProps) {
  const { getMap, at, selectedId, onSelect } = rest;
  const { node, reasons } = box;
  const lit = reasons !== null;
  return (
    <li className={box.inside.length > 0 ? 'map-item map-item-wide' : 'map-item'}>
      <button
        type="button"
        className={lit ? 'map-box map-box-lit' : 'map-box'}
        aria-pressed={selectedId === node.id}
        onClick={() => onSelect(box)}
      >
        <span className="map-box-head">
          <Mark at={at} lit={lit} />
          <span className="map-name">{nodeLabel(node)}</span>{' '}
          {node.memo && <span className="map-tag">memo</span>}{' '}
          <span className="map-count">{box.count}x</span>
        </span>{' '}
        {node.key !== null && <span className="map-key">key {node.key}</span>}{' '}
        <span className="map-why">
          {lit ? `rendered: ${shortReasons(getMap(), node, reasons)}` : 'not rendered'}
        </span>
      </button>
      {box.inside.length > 0 && <MapList items={box.inside} {...rest} />}
    </li>
  );
}

function MapGroupItem({ group, ...rest }: { group: MapGroup } & BoxProps) {
  return (
    <li className="map-item map-item-wide">
      <button
        type="button"
        className={group.lit ? 'map-box map-box-lit' : 'map-box'}
        aria-expanded={group.open}
        onClick={() => rest.onToggleGroup(group.id)}
      >
        <span className="map-box-head">
          <Mark at={rest.at} lit={group.lit} />
          <span className="map-name">
            {group.name}: {group.size} of them
          </span>{' '}
          {group.memo && <span className="map-tag">memo</span>}
        </span>{' '}
        <span className="map-why">
          {group.text} {group.open ? 'Close' : 'Open'}
        </span>
      </button>
      {group.open && (
        <>
          <MapList items={group.boxes} {...rest} />
          {group.size > GROUP_SHOWN && (
            <p className="map-note">Only the first {GROUP_SHOWN} are drawn.</p>
          )}
        </>
      )}
    </li>
  );
}
