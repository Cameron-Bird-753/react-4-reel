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
  'createContext' | 'isValidElement' | 'memo' | 'useInsertionEffect' | 'useRef'
>;

// What is new about a value: simple values can be shown, an object can only be
// called new, because its contents may change after the render.
export type MapChange = { name: string; now: 'function' | 'object' | 'value' };

export type MapReason =
  | { kind: 'first' }
  // `from` and `to` are null when one of them is not a simple value.
  | { kind: 'state'; hook: number; from: string | null; to: string | null }
  | { kind: 'context'; hook: number; name: string | null }
  // `by`: the component that wrote the element again in the same commit, or
  // null when that was not seen.
  | { kind: 'props'; by: number | null; changed: MapChange[] };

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

type Place = { props: object; name: string; memo: boolean; key: string | null };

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
  turn: number;
  // The last call that React committed.
  last: Call | null;
};

// One call of a component function.
export type Call = {
  rec: Rec;
  props: Props;
  hooks: HookEntry[];
  hookCount: number;
  places: Place[];
  committed: boolean;
};

type OpenRender = { rec: Rec; call: Call; reasons: MapReason[]; writer: Rec | null };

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
  let changed = false;
  let snapshot: MapSnapshot | null = null;
  const listeners = new Set<() => void>();

  // Facts about an element, kept by its props object: React hands that same
  // object to the component.
  const writers = new WeakMap<object, Rec>();
  const placers = new WeakMap<object, { recs: Rec[]; key: string | null }>();
  // Answers of a learner's own compare function for `memo`: false = different.
  const verdicts = new WeakMap<object, boolean>();
  const drawnTypes = new WeakMap<object, { name: string; memo: boolean }>();
  const memoParts = new WeakMap<object, { inner: FunctionLike; compare: Compare | null }>();
  const memoStandIns = new WeakMap<object, object>();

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
    // In the order of the calls, so the numbers run from the top to the bottom.
    const added = renders
      .filter(({ rec }) => rec.addedIn === 0)
      .map(({ rec }) => rec)
      .sort((a, b) => a.id - b.id);
    for (const rec of added) {
      rec.addedIn = n;
      placeNew(rec);
      if (rec.number === 0) {
        const name = `${rec.memo} ${rec.name}`;
        rec.number = (numbers.get(name) ?? 0) + 1;
        numbers.set(name, rec.number);
      }
    }
    // React calls the top component first. So the oldest box without a place
    // is the top of the tree when there is no top yet.
    if (!recs.some((rec) => rec.removedIn === null && rec.parent === null && rec.placeKnown)) {
      const top = added.find((rec) => rec.parent === null);
      if (top) {
        top.placeKnown = true;
      }
    }
    recs.push(...added);

    const inCommit = new Set(renders.map(({ rec }) => rec));
    const orders: MapCommit['orders'] = [];
    const mayHaveNewOrder = new Set(inCommit);
    for (const { parent } of added) {
      if (parent) {
        mayHaveNewOrder.add(parent);
      }
    }
    for (const rec of mayHaveNewOrder) {
      if (sortKids(rec)) {
        orders.push({ parent: rec.id, children: rec.kids.map((kid) => kid.id) });
      }
    }
    commits.push({
      n,
      t: performance.now() - startedAt,
      renders: renders.map(({ rec, reasons, writer }) => ({
        id: rec.id,
        reasons: reasons.map((reason) =>
          reason.kind === 'props'
            ? { ...reason, by: writer && inCommit.has(writer) ? writer.id : null }
            : reason,
        ),
      })),
      removed: removed.map((rec) => rec.id),
      orders,
    });
    keptRenders += renders.length;
    forgetOld();
    touch();
  }

  function placeNew(rec: Rec): void {
    const place = rec.last && placers.get(rec.last.props);
    rec.key = place?.key ?? null;
    // The same element can be used in two places. Then the place is not known.
    const alive = place?.recs.filter((candidate) => candidate.removedIn === null && candidate.last);
    if (place && alive?.length === 1) {
      rec.parent = alive[0];
      rec.placeKnown = true;
      alive[0].kids.push(rec);
    }
  }

  // Puts the boxes inside `rec` in the order of its last output. Returns
  // whether the order is a new one. When one box cannot be found in the output
  // for certain, the old order stays.
  function sortKids(rec: Rec): boolean {
    if (rec.kids.length < 2 || !rec.last) {
      return false;
    }
    const byProps = new Map<object, number>();
    const byName = new Map<string, number | null>();
    const nameOf = (item: { name: string; memo: boolean; key: string | null }) =>
      `${item.name}\u0000${item.memo}\u0000${item.key}`;
    rec.last.places.forEach((place, index) => {
      byProps.set(place.props, index);
      const name = nameOf(place);
      // Twice the same name and key: no longer certain.
      byName.set(name, byName.has(name) ? null : index);
    });
    const found = new Map<Rec, number>();
    for (const kid of rec.kids) {
      // A box that memo skipped still has its old props, so its name and key
      // have to do.
      const index = (kid.last && byProps.get(kid.last.props)) ?? byName.get(nameOf(kid));
      if (index === undefined || index === null) {
        break;
      }
      found.set(kid, index);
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
      keptRenders -= old.renders.length;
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
    const reasons = reasonsFor(call, rec.last);
    openRenders.push({ rec, call, reasons, writer: writers.get(call.props) ?? null });
    rec.rendered += 1;
    rec.turn = 0;
    rec.last = call;
    endTurnLater();
  }

  function remove(rec: Rec): void {
    if (rec.session === session && rec.removedIn === null) {
      openRemoved.push(rec);
      endTurnLater();
    }
  }

  function reasonsFor(call: Call, last: Call | null): MapReason[] {
    if (!last) {
      return [{ kind: 'first' }];
    }
    const reasons: MapReason[] = [];
    if (last.hooks.length === call.hooks.length) {
      call.hooks.forEach((entry, index) => {
        const before = last.hooks[index];
        if (before.kind !== entry.kind || Object.is(before.value, entry.value)) {
          return;
        }
        if (entry.kind === 'context') {
          reasons.push({ kind: 'context', hook: entry.hook, name: entry.name });
          return;
        }
        const from = simpleText(before.value);
        const to = simpleText(entry.value);
        const both = from !== null && to !== null;
        reasons.push({
          kind: 'state',
          hook: entry.hook,
          from: both ? from : null,
          to: both ? to : null,
        });
      });
    }
    if (call.props !== last.props) {
      const different = changedProps(last.props, call.props);
      const { memo, custom } = call.rec;
      const passedMemo = custom ? verdicts.get(call.props) === false : different.length > 0;
      if (!memo || passedMemo) {
        reasons.push({ kind: 'props', by: null, changed: different.slice(0, MAX_CHANGED) });
      }
    }
    return reasons;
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
        turn: 0,
        last: null,
      };
      nextId += 1;
    }
    const rec = recRef.current;
    // StrictMode calls a component twice in the same turn.
    if (rec.turn !== turn) {
      rec.turn = turn;
      rec.calls += 1;
      endTurnLater();
      if (rec.rendered > 0) {
        touch();
      }
    }
    const call: Call = { rec, props, hooks: [], hookCount: 0, places: [], committed: false };
    React.useInsertionEffect(() => commit(call));
    React.useInsertionEffect(() => () => remove(rec), [rec]);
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
    const todo: unknown[] = [content];
    let seen = 0;
    while (todo.length > 0 && seen < MAX_OUTPUT) {
      const item = todo.pop();
      if (typeof item !== 'object' || item === null) {
        continue;
      }
      seen += 1;
      if (Array.isArray(item)) {
        for (let index = item.length - 1; index >= 0; index -= 1) {
          todo.push(item[index]);
        }
        continue;
      }
      if (!React.isValidElement(item)) {
        // A portal. Its fields are not public: if they change, the parts in
        // portals get "place not known" and the test of this file fails.
        if ('containerInfo' in item && 'children' in item) {
          todo.push(item.children);
        }
        continue;
      }
      const props = item.props as Props;
      const type = item.type as unknown;
      if (typeof type === 'string') {
        todo.push(props.children);
        continue;
      }
      const drawn =
        typeof type === 'function' || typeof type === 'object'
          ? drawnTypes.get(type as object)
          : undefined;
      if (drawn) {
        place(call, props, drawn, item.key);
        continue;
      }
      noteNotDrawn(type);
      for (const value of Object.values(props).reverse()) {
        todo.push(value);
      }
    }
  }

  function place(
    call: Call,
    props: object,
    drawn: { name: string; memo: boolean },
    rawKey: string | null,
  ): void {
    const key = rawKey === null ? null : cut(String(rawKey));
    call.places.push({ props, key, ...drawn });
    const known = placers.get(props);
    if (!known) {
      placers.set(props, { recs: [call.rec], key });
    } else if (!known.recs.includes(call.rec)) {
      known.recs.push(call.rec);
    }
    if (known && known.key !== key) {
      known.key = null;
    }
  }

  function noteNotDrawn(type: unknown): void {
    if (typeof type === 'symbol' || type === null || type === undefined) {
      return;
    }
    const tag = (type as { $$typeof?: unknown }).$$typeof;
    if (typeof type === 'object' && tag !== undefined && (tag === providerTag || tag === consumerTag)) {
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
      writers.set(props, current.rec);
    }
  }

  // ----- wrappers -----

  function draws(type: object, name: string, memo: boolean): void {
    drawnTypes.set(type, { name, memo });
  }

  // A wrapper that reports to the map and to nothing else.
  function quiet(Component: FunctionLike, name: string, memo: boolean, custom: boolean): AnyComponent {
    const Quiet: AnyComponent = (props) => {
      const call = useRender(name, memo, custom, props);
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
    Quiet.displayName = name;
    return Quiet;
  }

  // `memo` of the traced React: React's own object, and a note of its parts.
  function rememberMemo(memoType: object, inner: unknown, compare: unknown): void {
    if (isPlainFunctionComponent(inner) && !('defaultProps' in inner)) {
      memoParts.set(memoType, {
        inner,
        compare: typeof compare === 'function' ? (compare as Compare) : null,
      });
    }
  }

  // The stand-in for a remembered memo type: a memo with the same rule around
  // a quiet wrapper. Other types come back as null.
  function memoStandIn(type: unknown): object | null {
    if (typeof type !== 'object' || type === null) {
      return null;
    }
    const existing = memoStandIns.get(type);
    if (existing) {
      return existing;
    }
    const parts = memoParts.get(type);
    if (!parts) {
      return null;
    }
    const own = componentName(type);
    const name = own === 'Anonymous' ? componentName(parts.inner) : own;
    const { compare } = parts;
    const standIn = React.memo(
      quiet(parts.inner, name, true, compare !== null),
      compare
        ? (previous: Props, next: Props) => {
            const same = compare(previous, next);
            verdicts.set(next, Boolean(same));
            return same;
          }
        : undefined,
    );
    memoStandIns.set(type, standIn);
    draws(standIn, name, true);
    return standIn;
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
    rememberMemo,
    memoStandIn,
    getSnapshot,
    subscribe,
    clear,
  };
}
