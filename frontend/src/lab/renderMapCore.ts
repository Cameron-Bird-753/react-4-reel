// Recorder of the live render map (docs/architecture/render-map-spec.md).
//
// It notes which components rendered in each commit, why, and where they sit
// in the tree. It only reports what it saw: what it cannot know stays `null`
// and the panel says "not known".
//
// Rules for this file:
// - No imports at run time. The Sandbox compiles this same file and runs it
//   inside its locked frame (sandbox/mapSources.ts), next to another copy of
//   React, so React comes in as an argument.
// - Public React only (hooks, `isValidElement`, `element.type/key/props`). No
//   fibers: they can change in any version without an error here.
import type * as ReactNamespace from 'react';

export type MapReact = Pick<
  typeof ReactNamespace,
  'Fragment' | 'createContext' | 'isValidElement' | 'memo' | 'useInsertionEffect' | 'useRef'
>;

// What is new about a value: simple values can be shown, an object can only be
// called new, because its contents may change after the render.
export type MapChange = { name: string; now: 'function' | 'object' | 'value' };

export type MapReason =
  | { kind: 'first' }
  // `from` and `to` are null when one of them is not a simple value.
  // `rendering`: it set this state while it rendered, so React called it again
  // at once. That is not what started the render.
  | { kind: 'state'; hook: number; from: string | null; to: string | null; rendering: boolean }
  | { kind: 'context'; hook: number; name: string | null }
  // `by`: the component that wrote the element, or null when that was not
  // seen. `earlier`: not in this commit, but in a render before it.
  | { kind: 'props'; by: number | null; earlier: boolean; changed: MapChange[] };

export type MapNode = {
  // Given when the component is first called, so a parent is always lower.
  id: number;
  name: string;
  // 1, 2, ... per name, as in the Timeline.
  number: number;
  key: string | null;
  memo: boolean;
  parent: number | null;
  // False when the place in the tree was not seen; `parent` is null then.
  placeKnown: boolean;
  addedIn: number;
  removedIn: number | null;
  // Commits in which it rendered, and calls by React (without StrictMode's
  // second call). More calls than commits: React did not use some results.
  rendered: number;
  calls: number;
};

export type MapRender = { id: number; reasons: MapReason[] };

export type MapCommit = {
  n: number;
  t: number;
  renders: MapRender[];
  removed: number[];
  // Boxes that did not render although the box around them did. `same`: it
  // showed the same element as before. `unknown`: no evidence for a cause. The
  // ones in neither list were skipped by `memo`.
  same: number[];
  unknown: number[];
  // New order of the boxes inside a component, only when it changed.
  orders: { parent: number; children: number[] }[];
};

export type MapNotDrawn = { name: string; kind: 'class' | 'function' | 'special' };

export type MapSnapshot = {
  // Changes with each new demo session, so a chosen commit cannot survive it.
  session: number | string;
  nodes: MapNode[];
  commits: MapCommit[];
  // Commits that were forgotten to stay within the bounds.
  dropped: number;
  // Order of the boxes before the first commit that is still kept.
  orders: { parent: number; children: number[] }[];
  notDrawn: MapNotDrawn[];
};

export const EMPTY_MAP: MapSnapshot = {
  session: 0,
  nodes: [],
  commits: [],
  dropped: 0,
  orders: [],
  notDrawn: [],
};

export type MapHookKind = 'state' | 'reducer' | 'context' | 'other';

type HookEntry = { hook: number; kind: MapHookKind; value: unknown; name: string | null };

// An element of a component with a box, in the output of a call.
type Place = {
  props: Props;
  name: string;
  memo: boolean;
  key: string | null;
  // The same element can be there more than once.
  count: number;
  index: number;
  // Only HTML elements, fragments and providers around it: nothing that could
  // keep React from reaching it.
  direct: boolean;
};

type Props = Record<string, unknown>;

// One component instance.
type Rec = {
  id: number;
  session: number;
  name: string;
  memo: boolean;
  custom: boolean;
  number: number;
  key: string | null;
  parent: Rec | null;
  placeKnown: boolean;
  kids: Rec[];
  addedIn: number;
  removedIn: number | null;
  rendered: number;
  calls: number;
  pass: Pass | null;
  // The last call that React committed.
  last: Call | null;
};

// One render of a component by React. It can be more than one call: StrictMode
// calls twice, and so does a component that sets its own state while rendering.
// `n`: how many of its renders were on the page when this one began.
type Pass = { n: number; turn: number; first: Call | null };

// One call of a component function.
export type Call = {
  rec: Rec;
  pass: Pass;
  props: Props;
  hooks: HookEntry[];
  hookCount: number;
  // By props object, in the order of the output.
  places: ReadonlyMap<object, Place>;
  orderKnown: boolean;
  committed: boolean;
};

type Writer = { rec: Rec; pass: Pass };

type OpenRender = { rec: Rec; call: Call; reasons: MapReason[] };

type Drawn = { name: () => string; memo: boolean };

type FunctionLike = (...args: never[]) => unknown;
type AnyComponent = ReactNamespace.FunctionComponent<Props>;
type Compare = (previous: Props, next: Props) => boolean;

export const MAX_COMMITS = 200;
export const MAX_RENDERS = 20_000;
// One output is searched for components up to this many elements; what comes
// later gets "place not known".
const MAX_OUTPUT = 20_000;
const MAX_CHANGED = 8;
const MAX_TEXT = 40;

export function isPlainFunctionComponent(type: unknown): type is FunctionLike {
  if (typeof type !== 'function') {
    return false;
  }
  const prototype = (type as { prototype?: { isReactComponent?: unknown } }).prototype;
  return prototype?.isReactComponent === undefined;
}

export function componentName(type: unknown): string {
  const named = type as { displayName?: unknown; name?: unknown };
  const raw = named.displayName || named.name;
  const withoutSuffix = (typeof raw === 'string' ? raw : '').replace(/\$\d+$/, '');
  return withoutSuffix || 'Anonymous';
}

function cut(text: string): string {
  return text.length > MAX_TEXT ? `${text.slice(0, MAX_TEXT - 3)}...` : text;
}

// A simple value as text; null for everything that can change later.
function simpleText(value: unknown): string | null {
  if (typeof value === 'string') {
    return JSON.stringify(cut(value));
  }
  if (value === null || ['number', 'boolean', 'undefined', 'bigint'].includes(typeof value)) {
    return Object.is(value, -0) ? '-0' : String(value);
  }
  return null;
}

// The same test as React's own for `memo` without a compare function: the same
// prop names, and `Object.is` for each value.
function changedProps(previous: Props, next: Props): MapChange[] {
  const changed: MapChange[] = [];
  for (const name of new Set([...Object.keys(previous), ...Object.keys(next)])) {
    const same =
      Object.hasOwn(previous, name) &&
      Object.hasOwn(next, name) &&
      Object.is(previous[name], next[name]);
    if (!same) {
      const value = next[name];
      changed.push({
        name: cut(name),
        now:
          typeof value === 'function'
            ? 'function'
            : typeof value === 'object' && value !== null
              ? 'object'
              : 'value',
      });
    }
  }
  return changed;
}

function sameProps(previous: Props, next: Props): boolean {
  const names = Object.keys(previous);
  return (
    names.length === Object.keys(next).length &&
    names.every((name) => Object.hasOwn(next, name) && Object.is(previous[name], next[name]))
  );
}

// Most components show no other component: one empty map for all of them, and
// none to make for each row of a long list.
const NO_PLACES: ReadonlyMap<object, Place> = new Map();

function sizeOf(commit: MapCommit): number {
  let size = commit.renders.length + commit.same.length + commit.unknown.length;
  for (const order of commit.orders) {
    size += 1 + order.children.length;
  }
  return size;
}

export type RenderMap = ReturnType<typeof createRenderMap>;

export function createRenderMap(
  React: MapReact,
  limits: { commits: number; renders: number } = { commits: MAX_COMMITS, renders: MAX_RENDERS },
) {
  let session = 0;
  let startedAt = performance.now();
  let nextId = 1;
  let nextCommit = 1;
  let recs: Rec[] = [];
  let commits: MapCommit[] = [];
  let keptRenders = 0;
  let dropped = 0;
  let baseOrders = new Map<number, number[]>();
  let ordersNow = new Map<number, number[]>();
  const numbers = new Map<string, number>();
  let notDrawn = new Map<string, MapNotDrawn>();

  // The commit that is being written down right now.
  let openRenders: OpenRender[] = [];
  let openRemoved: Rec[] = [];

  let current: Call | null = null;
  let turn = 1;
  let turnEnds = false;
  let lastCalled: Rec | null = null;
  let changed = false;
  let snapshot: MapSnapshot | null = null;
  const listeners = new Set<() => void>();

  // Facts about an element, kept by its props object: React hands that same
  // object to the component. All of it belongs to one session.
  let writers = new WeakMap<object, Writer>();
  let placers = new WeakMap<object, Rec[]>();
  let tops = new WeakSet<object>();
  // Answers of a learner's own compare function for `memo`: false = different.
  let verdicts = new WeakMap<object, boolean>();
  const drawnTypes = new WeakMap<object, Drawn>();

  const sample = React.createContext(0);
  const providerTag = (sample.Provider as unknown as { $$typeof?: unknown }).$$typeof;
  const consumerTag = (sample.Consumer as unknown as { $$typeof?: unknown }).$$typeof;

  // ----- one turn and one commit -----

  function touch(): void {
    changed = true;
    snapshot = null;
    endTurnLater();
  }

  function endTurnLater(): void {
    if (turnEnds) {
      return;
    }
    turnEnds = true;
    queueMicrotask(() => {
      turnEnds = false;
      turn += 1;
      lastCalled = null;
      closeCommit();
      if (changed) {
        changed = false;
        for (const listener of Array.from(listeners)) {
          listener();
        }
      }
    });
  }

  function closeCommit(): void {
    if (openRenders.length === 0 && openRemoved.length === 0) {
      return;
    }
    const renders = openRenders;
    const removed = openRemoved;
    openRenders = [];
    openRemoved = [];
    const n = nextCommit;
    nextCommit += 1;

    for (const rec of removed) {
      rec.removedIn = n;
    }
    for (const parent of new Set(removed.map((rec) => rec.parent))) {
      if (parent) {
        parent.kids = parent.kids.filter((kid) => kid.removedIn === null);
      }
    }
    // A box that is gone stays in the list for a while, its props and values
    // must not: they can hold on to anything of the demo.
    for (const rec of removed) {
      rec.last = null;
      rec.pass = null;
      rec.kids = [];
    }
    // In the order of the calls, so the numbers run from the top to the bottom.
    const added = renders
      .filter(({ rec }) => rec.addedIn === 0)
      .map(({ rec }) => rec)
      .sort((a, b) => a.id - b.id);
    for (const rec of added) {
      rec.addedIn = n;
      if (rec.number === 0) {
        const name = `${rec.memo} ${rec.name}`;
        rec.number = (numbers.get(name) ?? 0) + 1;
        numbers.set(name, rec.number);
      }
    }
    placeNew(added);
    recs.push(...added);

    const passes = new Map(renders.map(({ rec, call }) => [rec, call.pass]));
    const byName = new Map<Call, Map<string, Place | null>>();
    const namesIn = (call: Call) => {
      let names = byName.get(call);
      if (!names) {
        names = placesByName(call);
        byName.set(call, names);
      }
      return names;
    };
    const orders: MapCommit['orders'] = [];
    const mayHaveNewOrder = new Set(passes.keys());
    for (const { parent } of added) {
      if (parent) {
        mayHaveNewOrder.add(parent);
      }
    }
    for (const rec of mayHaveNewOrder) {
      if (sortKids(rec, namesIn)) {
        orders.push({ parent: rec.id, children: rec.kids.map((kid) => kid.id) });
      }
    }
    const same: number[] = [];
    const unknown: number[] = [];
    for (const parent of passes.keys()) {
      for (const kid of parent.kids) {
        if (!passes.has(kid) && parent.last && kid.last) {
          if (parent.last.places.has(kid.last.props)) {
            same.push(kid.id);
          } else if (!skippedByMemo(kid, kid.last, namesIn(parent.last))) {
            unknown.push(kid.id);
          }
        }
      }
    }
    const commit: MapCommit = {
      n,
      t: performance.now() - startedAt,
      renders: renders.map(({ rec, call, reasons }) => ({
        id: rec.id,
        reasons: reasons.map((reason) => {
          const writer = reason.kind === 'props' ? writers.get(call.props) : undefined;
          return writer
            ? { ...reason, by: writer.rec.id, earlier: passes.get(writer.rec) !== writer.pass }
            : reason;
        }),
      })),
      removed: removed.map((rec) => rec.id),
      same,
      unknown,
      orders,
    };
    commits.push(commit);
    keptRenders += sizeOf(commit);
    forgetOld();
    touch();
  }

  // The boxes that show this element in their last output.
  function showing(props: object): Rec[] {
    return (placers.get(props) ?? []).filter((rec) => rec.last?.places.has(props));
  }

  // Finds the box around each new box. One element can be used in two places,
  // and a class can show it without being seen. So the place is only known
  // when one single box shows the element, at least as often as there are boxes
  // for it.
  function placeNew(added: readonly Rec[]): void {
    const byProps = new Map<object, Rec[]>();
    for (const rec of added) {
      if (rec.last) {
        const list = byProps.get(rec.last.props);
        if (list) {
          list.push(rec);
        } else {
          byProps.set(rec.last.props, [rec]);
        }
      }
    }
    // How often a box has this element already. Counted once per box: a list can
    // get thousands of new boxes in one commit.
    const counts = new Map<Rec, Map<object, number>>();
    const taken = (rec: Rec, props: object) => {
      let count = counts.get(rec);
      if (!count) {
        count = new Map();
        for (const { last } of rec.kids) {
          if (last) {
            count.set(last.props, (count.get(last.props) ?? 0) + 1);
          }
        }
        counts.set(rec, count);
      }
      return count.get(props) ?? 0;
    };
    for (const [props, twins] of byProps) {
      if (tops.has(props) && twins.length === 1) {
        twins[0].placeKnown = true;
        continue;
      }
      const around = showing(props);
      const places = around.map((rec) => rec.last?.places.get(props));
      const key = places[0]?.key ?? null;
      const known = around.length === 1 && (places[0]?.count ?? 0) - taken(around[0], props) >= twins.length;
      for (const rec of twins) {
        rec.key = places.every((place) => place?.key === key) ? key : null;
        // React calls the box around it first.
        if (known && around[0].id < rec.id) {
          rec.parent = around[0];
          rec.placeKnown = true;
          around[0].kids.push(rec);
        }
      }
    }
  }

  const nameIn = (item: { name: string; memo: boolean; key: string | null }) =>
    `${item.name}\u0000${item.memo}\u0000${item.key}`;

  // Twice the same name and key: null, no longer certain.
  function placesByName(call: Call): Map<string, Place | null> {
    const names = new Map<string, Place | null>();
    for (const place of call.places.values()) {
      const name = nameIn(place);
      names.set(name, names.has(name) || place.count > 1 ? null : place);
    }
    return names;
  }

  // Whether `memo` is certainly the reason that React did not call this one:
  // its new element was seen, React could reach it, and the comparison says
  // "the same".
  function skippedByMemo(kid: Rec, last: Call, names: Map<string, Place | null>): boolean {
    const place = kid.memo ? names.get(nameIn(kid)) : undefined;
    if (!place) {
      return false;
    }
    return kid.custom
      ? verdicts.get(place.props) === true
      : place.direct && sameProps(last.props, place.props);
  }

  // Puts the boxes inside `rec` in the order of its last output. Returns
  // whether the order is a new one. When one box cannot be found in the output
  // for certain, the old order stays.
  function sortKids(rec: Rec, namesIn: (call: Call) => Map<string, Place | null>): boolean {
    const { last } = rec;
    if (rec.kids.length < 2 || !last?.orderKnown) {
      return false;
    }
    const found = new Map<Rec, number>();
    for (const kid of rec.kids) {
      // A box that memo skipped still has its old props, so its name and key
      // have to do.
      const own = kid.last && last.places.get(kid.last.props);
      const place = own ?? namesIn(last).get(nameIn(kid));
      if (!place || place.count > 1) {
        break;
      }
      found.set(kid, place.index);
    }
    if (found.size === rec.kids.length) {
      rec.kids.sort((a, b) => (found.get(a) ?? 0) - (found.get(b) ?? 0));
    }
    const before = ordersNow.get(rec.id) ?? [];
    const after = rec.kids.map((kid) => kid.id);
    if (after.length === before.length && after.every((id, index) => id === before[index])) {
      return false;
    }
    ordersNow.set(rec.id, after);
    return true;
  }

  function forgetOld(): void {
    while (commits.length > 1 && (commits.length > limits.commits || keptRenders > limits.renders)) {
      const old = commits.shift();
      if (!old) {
        return;
      }
      dropped += 1;
      keptRenders -= sizeOf(old);
      for (const order of old.orders) {
        baseOrders.set(order.parent, order.children);
      }
      if (old.removed.length > 0) {
        recs = recs.filter((rec) => rec.removedIn === null || rec.removedIn > old.n);
        for (const id of old.removed) {
          baseOrders.delete(id);
          ordersNow.delete(id);
        }
      }
    }
  }

  // ----- called in React's commit phase -----

  function commit(call: Call): void {
    const { rec } = call;
    if (rec.session !== session || call.committed) {
      return;
    }
    call.committed = true;
    openRenders.push({ rec, call, reasons: reasonsFor(call, rec.last) });
    rec.rendered += 1;
    rec.last = call;
    call.pass.first = null;
    // Only what is on the page: a render that React threw away shows nothing.
    for (const props of call.places.keys()) {
      const before = placers.get(props);
      if (!before) {
        placers.set(props, [rec]);
      } else if (before.length > 1 || before[0] !== rec) {
        placers.set(props, [...showing(props).filter((other) => other !== rec), rec]);
      }
    }
    endTurnLater();
  }

  function remove(rec: Rec): void {
    if (rec.session === session && rec.removedIn === null) {
      openRemoved.push(rec);
      endTurnLater();
    } else if (rec.session !== session) {
      rec.last = null;
      rec.pass = null;
      rec.kids = [];
    }
  }

  // A function of its own: React keeps what this returns until the component
  // leaves, and a function made inside `useRender` would hold on to the props of
  // the first call.
  function whenRemoved(rec: Rec): () => () => void {
    return () => () => remove(rec);
  }

  function stateReason(hook: number, before: unknown, after: unknown, rendering: boolean): MapReason {
    const from = simpleText(before);
    const to = simpleText(after);
    const both = from !== null && to !== null;
    return { kind: 'state', hook, from: both ? from : null, to: both ? to : null, rendering };
  }

  function reasonsFor(call: Call, last: Call | null): MapReason[] {
    if (!last) {
      return [{ kind: 'first' }];
    }
    const reasons: MapReason[] = [];
    const whileRendering: MapReason[] = [];
    // The first call of this render has the values that it started with.
    const first = call.pass.first ?? call;
    if (last.hooks.length === call.hooks.length && first.hooks.length === call.hooks.length) {
      call.hooks.forEach((entry, index) => {
        const before = last.hooks[index];
        const start = first.hooks[index];
        if (before.kind !== entry.kind || start.kind !== entry.kind) {
          return;
        }
        if (entry.kind === 'context') {
          if (!Object.is(before.value, entry.value)) {
            reasons.push({ kind: 'context', hook: entry.hook, name: entry.name });
          }
          return;
        }
        if (!Object.is(before.value, start.value)) {
          reasons.push(stateReason(entry.hook, before.value, start.value, false));
        }
        if (!Object.is(start.value, entry.value)) {
          whileRendering.push(stateReason(entry.hook, start.value, entry.value, true));
        }
      });
    }
    if (call.props !== last.props) {
      const different = changedProps(last.props, call.props);
      const { memo, custom } = call.rec;
      const passedMemo = custom ? verdicts.get(call.props) === false : different.length > 0;
      if (!memo || passedMemo) {
        reasons.push({
          kind: 'props',
          by: null,
          earlier: false,
          changed: different.slice(0, MAX_CHANGED),
        });
      }
    }
    return [...reasons, ...whileRendering];
  }

  // ----- called in React's render phase -----

  // The hooks of a wrapper. They come before the component's own call, so the
  // demo's hooks keep their order.
  function useRender(name: string, memo: boolean, custom: boolean, props: Props, number?: number): Call {
    // A call after a commit: that commit is complete (spec section 1).
    closeCommit();
    const recRef = React.useRef<Rec | null>(null);
    if (recRef.current === null) {
      recRef.current = {
        id: nextId,
        session,
        name,
        memo,
        custom,
        number: number ?? 0,
        key: null,
        parent: null,
        placeKnown: false,
        kids: [],
        addedIn: 0,
        removedIn: null,
        rendered: 0,
        calls: 0,
        pass: null,
        last: null,
      };
      nextId += 1;
    }
    const rec = recRef.current;
    // React makes the extra calls of one render at once: in the same turn, with
    // no other component and no commit in between. A call whose result React
    // threw away leaves no trace, so the next one must not be taken for its
    // second call.
    let { pass } = rec;
    const isNew = pass === null || pass.n !== rec.rendered || pass.turn !== turn || lastCalled !== rec;
    if (pass === null || isNew) {
      pass = { n: rec.rendered, turn, first: null };
      rec.pass = pass;
    }
    lastCalled = rec;
    const call: Call = {
      rec,
      pass,
      props,
      hooks: [],
      hookCount: 0,
      places: NO_PLACES,
      orderKnown: true,
      committed: false,
    };
    if (isNew) {
      pass.first = call;
      rec.calls += 1;
      endTurnLater();
      if (rec.rendered > 0) {
        touch();
      }
    }
    React.useInsertionEffect(() => commit(call));
    React.useInsertionEffect(whenRemoved(rec), [rec]);
    return call;
  }

  function enter(call: Call): Call | null {
    const previous = current;
    current = call;
    return previous;
  }

  function leave(previous: Call | null): void {
    current = previous;
  }

  // Finds the components in what a component returned. They sit directly inside
  // it, with only HTML elements, fragments and types without a box in between.
  function output(call: Call, content: unknown): void {
    if (typeof content !== 'object' || content === null) {
      return;
    }
    const places = new Map<object, Place>();
    search(call, content, places);
    if (places.size > 0) {
      call.places = places;
    }
  }

  function search(call: Call, content: unknown, places: Map<object, Place>): void {
    const todo: unknown[] = [content];
    // What sits inside a type without a box, and what was given to it in other
    // props than `children`. That comes last: it can be a lot of plain data.
    let inside: Set<object> | null = null;
    const given: unknown[] = [];
    const follow = (value: unknown, behind: boolean) => {
      if (typeof value === 'object' && value !== null) {
        if (behind) {
          inside = (inside ?? new Set()).add(value);
        }
        todo.push(value);
      }
    };
    let late = false;
    let seen = 0;
    while (seen < MAX_OUTPUT) {
      if (todo.length === 0) {
        if (given.length === 0) {
          return;
        }
        todo.push(given.pop());
        late = true;
      }
      const item = todo.pop();
      if (typeof item !== 'object' || item === null) {
        continue;
      }
      seen += 1;
      const indirect: boolean = inside !== null && inside.has(item);
      if (Array.isArray(item)) {
        for (let index = Math.min(item.length, MAX_OUTPUT) - 1; index >= 0; index -= 1) {
          const part: unknown = item[index];
          if (indirect && typeof part === 'object' && part !== null) {
            inside?.add(part);
          }
          todo.push(part);
        }
        continue;
      }
      if (!React.isValidElement(item)) {
        // A portal. Its fields are not public: if they change, the parts in
        // portals get "place not known" and the test of this file fails.
        if ('containerInfo' in item && 'children' in item) {
          follow(item.children, indirect);
        }
        continue;
      }
      const props = item.props as Props;
      const type = item.type as unknown;
      if (typeof type === 'string' || type === React.Fragment || isContext(type)) {
        follow(props.children, indirect);
        continue;
      }
      const drawn =
        typeof type === 'function' || typeof type === 'object'
          ? drawnTypes.get(type as object)
          : undefined;
      if (drawn) {
        place(places, props, drawn, item.key, !indirect);
        // Only the type without a box knows where it shows this one.
        call.orderKnown &&= !late;
        continue;
      }
      noteNotDrawn(type);
      for (const name of Object.keys(props)) {
        if (name !== 'children' && typeof props[name] === 'object' && props[name] !== null) {
          inside = (inside ?? new Set()).add(props[name]);
          given.push(props[name]);
        }
      }
      follow(props.children, true);
    }
  }

  function place(
    places: Map<object, Place>,
    props: Props,
    drawn: Drawn,
    rawKey: string | null,
    direct: boolean,
  ): void {
    const known = places.get(props);
    if (known) {
      known.count += 1;
      known.direct &&= direct;
      return;
    }
    places.set(props, {
      props,
      name: drawn.name(),
      memo: drawn.memo,
      key: rawKey === null ? null : cut(String(rawKey)),
      count: 1,
      index: places.size,
      direct,
    });
  }

  function isContext(type: unknown): boolean {
    const tag =
      typeof type === 'object' && type !== null ? (type as { $$typeof?: unknown }).$$typeof : undefined;
    return tag !== undefined && (tag === providerTag || tag === consumerTag);
  }

  function noteNotDrawn(type: unknown): void {
    if (typeof type === 'symbol' || type === null || type === undefined) {
      return;
    }
    const inside = type as { type?: unknown; render?: unknown };
    const own = componentName(type);
    const name =
      own !== 'Anonymous' || typeof type === 'function'
        ? own
        : componentName(inside.type ?? inside.render ?? {});
    const kind =
      typeof type !== 'function' ? 'special' : isPlainFunctionComponent(type) ? 'function' : 'class';
    const id = `${kind} ${name}`;
    if (!notDrawn.has(id) && notDrawn.size < 20) {
      notDrawn.set(id, { name: cut(name), kind });
      touch();
    }
  }

  // A traced hook tells its value. Outside a traced component: nothing.
  function hook(kind: MapHookKind, value?: unknown, name: string | null = null): void {
    if (!current) {
      return;
    }
    current.hookCount += 1;
    if (kind !== 'other') {
      current.hooks.push({ hook: current.hookCount, kind, value, name });
    }
  }

  // The JSX runtime tells which element the running component wrote.
  function written(props: unknown): void {
    if (current && typeof props === 'object' && props !== null) {
      writers.set(props, { rec: current.rec, pass: current.pass });
    }
  }

  // ----- wrappers -----

  function draws(type: object, name: string | (() => string), memo: boolean): void {
    drawnTypes.set(type, { name: typeof name === 'string' ? () => name : name, memo });
  }

  // The element that the demo starts with. Only this one is called the top of
  // the tree: a class at the top has no box, and then no box is the top.
  function top(element: ReactNamespace.ReactElement): void {
    if (drawnTypes.has(element.type as unknown as object)) {
      tops.add(element.props as object);
    } else {
      noteNotDrawn(element.type);
    }
  }

  // A wrapper that reports to the map and to nothing else. It has the name of
  // the component, so React's messages name the learner's component.
  function quiet(
    Component: FunctionLike,
    name: string | (() => string),
    memo: boolean,
    custom: boolean,
  ): AnyComponent {
    const Quiet: AnyComponent = (props) => {
      const call = useRender(typeof name === 'string' ? name : name(), memo, custom, props);
      const previous = enter(call);
      let content: ReactNamespace.ReactNode;
      try {
        content = (Component as unknown as (props: Props) => ReactNamespace.ReactNode)(props);
      } finally {
        leave(previous);
      }
      output(call, content);
      return content;
    };
    const own = Component as unknown as { name: string; displayName?: string };
    Object.defineProperty(Quiet, 'name', { value: own.name, configurable: true });
    if (own.displayName) {
      Quiet.displayName = own.displayName;
    }
    return Quiet;
  }

  // `memo` of the traced React: React's own memo, with the same rule, around a
  // quiet wrapper. So `<Row />.type === Row` stays true. What cannot be wrapped
  // goes to React as it is and has no box.
  function memo(inner: unknown, compare?: unknown): object {
    const makeMemo = React.memo as unknown as (inner: unknown, compare?: unknown) => object;
    if (!isPlainFunctionComponent(inner) || 'defaultProps' in inner) {
      return makeMemo(inner, compare);
    }
    const custom = typeof compare === 'function';
    // Read late: a learner sets `displayName` after this call.
    let known: string | null = null;
    const name = () => {
      if (known === null) {
        const own = componentName(memoType);
        known = own === 'Anonymous' ? componentName(inner) : own;
      }
      return known;
    };
    const memoType = makeMemo(
      quiet(inner, name, true, custom),
      custom
        ? (previous: Props, next: Props) => {
            const same = (compare as Compare)(previous, next);
            verdicts.set(next, Boolean(same));
            return same;
          }
        : compare,
    );
    draws(memoType, name, true);
    return memoType;
  }

  // ----- reading -----

  function getSnapshot(): MapSnapshot {
    snapshot ??= {
      session,
      nodes: recs.map((rec) => ({
        id: rec.id,
        name: rec.name,
        number: rec.number,
        key: rec.key,
        memo: rec.memo,
        parent: rec.parent?.id ?? null,
        placeKnown: rec.placeKnown,
        addedIn: rec.addedIn,
        removedIn: rec.removedIn,
        rendered: rec.rendered,
        calls: rec.calls,
      })),
      commits: commits.slice(),
      dropped,
      orders: Array.from(baseOrders, ([parent, children]) => ({ parent, children })),
      notDrawn: Array.from(notDrawn.values()),
    };
    return snapshot;
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  function clear(): void {
    session += 1;
    startedAt = performance.now();
    nextId = 1;
    nextCommit = 1;
    recs = [];
    commits = [];
    keptRenders = 0;
    dropped = 0;
    baseOrders = new Map();
    ordersNow = new Map();
    numbers.clear();
    notDrawn = new Map();
    openRenders = [];
    openRemoved = [];
    // An element at the top of a file lives on; what was known about it is from
    // the old session.
    writers = new WeakMap();
    placers = new WeakMap();
    tops = new WeakSet();
    verdicts = new WeakMap();
    touch();
  }

  return {
    useRender,
    enter,
    leave,
    output,
    hook,
    written,
    draws,
    quiet,
    memo,
    top,
    getSnapshot,
    subscribe,
    clear,
  };
}
