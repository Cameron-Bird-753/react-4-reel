// Text for one trace-bus event (docs/architecture/engine-spec.md section 9).
//
// The Timeline panel shows exactly these lines, in event order. A `devRerun`
// event (React's StrictMode extra call, engine-spec section 7) ends with the
// dev-only suffix, so text is never the only clue: the panel says "dev-only
// re-run" in words.

import type { TraceEvent } from '../lab/bus';

export function instanceLabel(comp: string, instance: number): string {
  return instance === 1 ? comp : `${comp} (${instance})`;
}

function whoLabel(event: { comp: string; instance: number }): string {
  return instanceLabel(event.comp, event.instance);
}

// JSON-like previews for state values and actions: strings are quoted, objects
// are compact JSON. A function updater is already the marker `'updater fn'`
// (`lab/react.ts`), so it is printed as the words without quotes.
function formatValue(value: unknown): string {
  if (value === 'updater fn') {
    return 'updater fn';
  }
  if (typeof value === 'string') {
    return JSON.stringify(value);
  }
  if (typeof value === 'function') {
    return 'function';
  }
  if (typeof value === 'bigint') {
    return `${value}n`;
  }
  if (typeof value === 'undefined') {
    return 'undefined';
  }
  try {
    const json = JSON.stringify(value);
    return json === undefined ? String(value) : json;
  } catch {
    return String(value);
  }
}

function depsText(deps: 'mount' | 'none' | number[]): string {
  if (deps === 'mount') {
    return 'first run';
  }
  if (deps === 'none') {
    return 'no deps array';
  }
  return `deps changed: ${deps.length === 0 ? 'none' : deps.join(', ')}`;
}

function lineFor(event: TraceEvent, events: readonly TraceEvent[]): string {
  switch (event.kind) {
    case 'render':
      return `render ${whoLabel(event)}`;
    case 'commit':
      return `commit (${event.phase})`;
    case 'effect-run':
      return `${event.layout ? 'layout ' : ''}effect run ${whoLabel(event)}#${event.effect} (${depsText(event.deps)})`;
    case 'cleanup':
      return `${event.layout ? 'layout ' : ''}cleanup ${whoLabel(event)}#${event.effect}`;
    case 'unmount':
      return `unmount ${whoLabel(event)}`;
    case 'set-state':
      return `setState ${whoLabel(event)} hook ${event.hook} (${formatValue(event.from)} -> ${formatValue(event.to)})`;
    case 'dispatch':
      return `dispatch ${whoLabel(event)} hook ${event.hook} (${formatValue(event.action)})`;
    case 'resource-start':
      // Owner-less resources come from events inside the demo container
      // (engine-spec section 8), so there is no component to name.
      return `start ${event.type} "${event.label}"${event.owner ? ` by ${whoLabel(event.owner)}` : ''}`;
    case 'resource-stop': {
      // The stop event only carries the id; the matching start line in the
      // list names the resource (engine-spec section 9).
      const start = findStart(event.id, events);
      return start
        ? `stop ${start.type} "${start.label}" (resource ${event.id})`
        : `stop resource ${event.id}`;
    }
  }
}

function findStart(id: number, events: readonly TraceEvent[]) {
  for (let index = events.length - 1; index >= 0; index -= 1) {
    const event = events[index];
    if (event.kind === 'resource-start' && event.id === id) {
      return event;
    }
  }
  return undefined;
}

export function eventText(event: TraceEvent, events: readonly TraceEvent[] = []): string {
  const line = lineFor(event, events);
  return event.devRerun ? `${line} (dev-only re-run)` : line;
}
