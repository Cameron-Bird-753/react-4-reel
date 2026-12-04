// Live values store (docs/architecture/engine-spec.md section 4).
//
// Each traced component instance keeps the hooks its last render reported.
// `getSnapshot` returns a stable object between changes so the panels can use
// it with `useSyncExternalStore`; subscribers hear about changes once per
// microtask, never during a render.

import type { Who } from './bus';

export type HookKind = 'state' | 'reducer' | 'ref' | 'memo' | 'callback' | 'context';

export type HookValue = { hook: number; kind: HookKind; value: unknown };

export type InstanceValues = {
  comp: string;
  instance: number;
  mounted: boolean;
  hooks: HookValue[];
};

export type LabValuesSnapshot = {
  instances: InstanceValues[];
  demoMounted: boolean;
};

type Listener = () => void;

const records = new Map<string, InstanceValues>();
const instanceCounters = new Map<string, number>();
// 1-based call numbers of the traced hooks in the current render. They restart
// in `beginRender`, so a hook's number is its call order in that render.
const hookCounters = new Map<string, number>();
// 1-based number of the traced effect call in the current render, shared by
// useEffect and useLayoutEffect.
const effectCounters = new Map<string, number>();
// How many times this instance's render function has been called. StrictMode's
// simulated effect re-run happens without a new render; a real update always
// renders first (engine-spec section 7).
const renderCounts = new Map<string, number>();
const listeners = new Set<Listener>();

let demoMounted = false;
let snapshot: LabValuesSnapshot = { instances: [], demoMounted: false };
let notificationScheduled = false;

function keyOf(who: Who): string {
  return `${who.comp}\u0000${who.instance}`;
}

function notify(): void {
  if (notificationScheduled) {
    return;
  }
  notificationScheduled = true;
  queueMicrotask(() => {
    notificationScheduled = false;
    for (const listener of Array.from(listeners)) {
      listener();
    }
  });
}

function rebuild(): void {
  snapshot = {
    instances: Array.from(records.values(), (record) => ({
      ...record,
      hooks: record.hooks.map((hook) => ({ ...hook })),
    })),
    demoMounted,
  };
}

function requireRecord(who: Who): InstanceValues | undefined {
  return records.get(keyOf(who));
}

// The wrapper calls this once per instance (first render) and keeps the result
// in its `useRef`. Numbers are per component name, in mount order, and start
// again after `clear()` (a new demo session).
function registerInstance(comp: string): Who {
  const instance = (instanceCounters.get(comp) ?? 0) + 1;
  instanceCounters.set(comp, instance);
  const who = { comp, instance };
  records.set(keyOf(who), { comp, instance, mounted: false, hooks: [] });
  rebuild();
  notify();
  return who;
}

// A render starts with an empty hook list; traced hooks fill it in call order.
function beginRender(who: Who): void {
  const record = requireRecord(who);
  if (!record) {
    return;
  }
  const key = keyOf(who);
  hookCounters.delete(key);
  effectCounters.delete(key);
  renderCounts.set(key, (renderCounts.get(key) ?? 0) + 1);
  record.mounted = true;
  record.hooks = [];
  rebuild();
  notify();
}

// The traced hooks ask for their number in the current render. Only traced
// hooks call this, so React's own untraced hooks never shift the numbers.
function nextHook(who: Who): number {
  const key = keyOf(who);
  const hook = (hookCounters.get(key) ?? 0) + 1;
  hookCounters.set(key, hook);
  return hook;
}

function nextEffect(who: Who): number {
  const key = keyOf(who);
  const effect = (effectCounters.get(key) ?? 0) + 1;
  effectCounters.set(key, effect);
  return effect;
}

function getRenderCount(who: Who): number {
  return renderCounts.get(keyOf(who)) ?? 0;
}

function setHook(who: Who, hook: number, kind: HookKind, value: unknown): void {
  const record = requireRecord(who);
  if (!record) {
    return;
  }
  const existing = record.hooks.find((candidate) => candidate.hook === hook);
  if (existing) {
    existing.kind = kind;
    existing.value = value;
  } else {
    record.hooks.push({ hook, kind, value });
    record.hooks.sort((left, right) => left.hook - right.hook);
  }
  rebuild();
  notify();
}

function setMounted(who: Who, mounted: boolean): void {
  const record = requireRecord(who);
  if (!record || record.mounted === mounted) {
    return;
  }
  record.mounted = mounted;
  rebuild();
  notify();
}

function isMounted(who: Who): boolean {
  return requireRecord(who)?.mounted ?? false;
}

function getSnapshot(): LabValuesSnapshot {
  return snapshot;
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function setDemoMounted(mounted: boolean): void {
  if (demoMounted === mounted) {
    return;
  }
  demoMounted = mounted;
  rebuild();
  notify();
}

function isDemoMounted(): boolean {
  return demoMounted;
}

function clear(): void {
  records.clear();
  instanceCounters.clear();
  hookCounters.clear();
  effectCounters.clear();
  renderCounts.clear();
  demoMounted = false;
  rebuild();
  notify();
}

export const labValues = {
  registerInstance,
  beginRender,
  nextHook,
  nextEffect,
  getRenderCount,
  setHook,
  setMounted,
  isMounted,
  getSnapshot,
  subscribe,
  setDemoMounted,
  isDemoMounted,
  clear,
};
