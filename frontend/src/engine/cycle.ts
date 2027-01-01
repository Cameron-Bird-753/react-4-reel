// The React update cycle: one shared model of what happens between a state
// update and the next paint (docs/architecture/usability-spec.md section 5.1).
// The Timeline strip (order r4r-1107), the guide page and the lessons all read
// this module, so the ids, wording and mappings live in one place.
//
// `stepForEvent` is typed against the bus event union: adding a `TraceEvent`
// kind fails the type check here until its mapping is written, the same guard
// `panels/eventHelp.ts` uses for the help table.
import type { TraceEvent } from '../lab/bus';

export type CycleStepId = 'trigger' | 'render' | 'commit' | 'paint' | 'effects';

export type CycleStep = {
  id: CycleStepId;
  title: string;
  // Plain words, then the correct terms the learner will meet in the docs.
  plain: string;
  technical: string;
  // What the Timeline shows for this step, and what the DOM panel shows.
  timeline: string;
  dom: string;
  // One short sentence: what usually comes next in the cycle.
  next: string;
};

// In cycle order: the guide's diagram walks this array.
export const CYCLE_STEPS: readonly CycleStep[] = [
  {
    id: 'trigger',
    title: 'Trigger',
    plain:
      'Something asks React to update: the first mount, or a state setter or dispatch called from an event handler, an effect or a timer. Nothing on the page changes yet.',
    technical:
      'A state update is queued on the component\'s hook and React schedules a render. Updates queued together (in one event, timeout or promise callback) are batched into one render (automatic batching, React 18 and later). If the new value equals the old one (Object.is), React can skip the render: the Timeline then shows a setState line with no render after it.',
    timeline: 'setState ... or dispatch ... lines. The first mount has no trigger line.',
    dom: 'Nothing changes yet.',
    next: 'React renders the components that need it.',
  },
  {
    id: 'render',
    title: 'Render',
    plain:
      'React calls your component function, and by default the functions of the components inside it. The function reads props and state and returns a description of what the page should look like. It only calculates: nothing is put on the page.',
    technical:
      'React calls the component and builds a new element tree, then compares it with the previous one (reconciliation) to find the smallest set of DOM changes. Render must be pure: same inputs, same output, no side effects. In development, StrictMode calls it twice to expose impure renders.',
    timeline: 'render <Component> lines.',
    dom: 'Nothing changes yet.',
    next: 'React commits the differences to the page.',
  },
  {
    id: 'commit',
    title: 'Commit',
    plain:
      'React applies the changes it worked out to the real page: it adds, changes or removes elements. Only what differs is touched.',
    technical:
      'In the commit phase React updates the DOM, attaches refs, and runs layout effects (useLayoutEffect) and their cleanups, all before the browser paints. A component that leaves the tree is unmounted here.',
    timeline:
      'commit (mount), commit (update) or commit (nested-update) (a layout effect set state), layout effect run, layout cleanup, unmount lines. Layout effect lines come just before the commit line; unmount lines are written after the cleanups.',
    dom: 'Lines say added, changed or removed, and those elements flash.',
    next: 'The browser paints the new page.',
  },
  {
    id: 'paint',
    title: 'Paint',
    plain:
      'The browser draws the updated page on screen. This is the moment the user sees the change. React writes no line here.',
    technical:
      'After the commit the browser recalculates layout and paints. Layout effects always run before this point, so they can measure without flicker. Normal effects usually run after it; after a click or key press React may run them before the paint, so never rely on that order.',
    timeline: 'No line: it is the gap between the commit lines and the effect lines.',
    dom: 'No new lines; the change is now visible in the demo.',
    next: 'React runs the effects whose dependencies changed.',
  },
  {
    id: 'effects',
    title: 'Effects',
    plain:
      'After the commit, usually once the page is shown, React runs your effects: code that keeps something outside React in step (timers, subscriptions, requests). Before an effect runs again, its previous cleanup runs.',
    technical:
      'useEffect callbacks run after the commit (usually after paint) when their dependencies changed (or after every commit without a dependency array). The previous run\'s cleanup runs first; on unmount only cleanups run. An effect that sets state starts a new cycle at Trigger. In development StrictMode runs setup, cleanup, setup once on mount.',
    timeline: 'cleanup <Component>#n and effect run <Component>#n (...) lines.',
    dom: 'Nothing, unless an effect sets state: then a new cycle starts.',
    next: 'Nothing, unless an effect or a later event sets state: then the cycle starts again at Trigger.',
  },
];

export function isCycleStepId(value: string): value is CycleStepId {
  return CYCLE_STEPS.some((step) => step.id === value);
}

export function cycleStep(id: CycleStepId): CycleStep {
  const step = CYCLE_STEPS.find((candidate) => candidate.id === id);
  // CYCLE_STEPS is a total list of the id union; this is only a type guard.
  if (!step) {
    throw new Error(`Unknown cycle step: ${id}`);
  }
  return step;
}

// A timer, listener, request or subscription is not a step of its own: it is
// started or stopped from an effect or an event handler.
export const OUTSIDE_CYCLE_TEXT =
  'Outside the cycle: a timer, listener, request or subscription started or stopped, usually from an effect or an event handler.';

// The step a Timeline line belongs to, or null for lines outside the cycle
// (usability-spec section 5.1).
export function stepForEvent(event: TraceEvent): CycleStepId | null {
  switch (event.kind) {
    case 'set-state':
    case 'dispatch':
      return 'trigger';
    case 'render':
      return 'render';
    case 'commit':
    case 'unmount':
      return 'commit';
    case 'effect-run':
    case 'cleanup':
      return event.layout ? 'commit' : 'effects';
    case 'resource-start':
    case 'resource-stop':
      return null;
    default: {
      // Exhaustiveness: a new `TraceEvent` kind cannot be added without a
      // mapping above, because `event` would no longer be `never` here.
      const unhandled: never = event;
      return unhandled;
    }
  }
}

// Lesson id -> the steps the lesson is about; lessons not listed have none
// (usability-spec section 5.1).
export const LESSON_CYCLE: Record<string, CycleStepId[]> = {
  b05: ['commit', 'paint'],
  b06: ['render', 'commit'],
  b07: ['render', 'commit'],
  b08: ['render'],
  b09: ['trigger', 'render'],
  b10: ['trigger', 'render', 'commit', 'paint'],
  b11: ['commit'],
  b12: ['trigger', 'render'],
  b13: ['trigger', 'render'],
  b15: ['render', 'commit'],
  b16: ['commit'],
  b17: ['effects'],
  b18: ['effects'],
  b19: ['trigger', 'effects'],
  b20: ['render', 'commit', 'effects'],
  i01: ['trigger', 'render'],
  i02: ['render', 'effects'],
  i03: ['trigger', 'effects'],
  i04: ['render', 'commit'],
  i05: ['trigger', 'render'],
  i06: ['render'],
  i07: ['trigger', 'render'],
  i08: ['render', 'effects'],
  i09: ['trigger', 'effects'],
  i10: ['render', 'commit'],
  i11: ['commit', 'paint', 'effects'],
  i12: ['render', 'commit', 'effects'],
  a01: ['render', 'commit'],
  a02: ['render'],
  a03: ['render'],
  a04: ['trigger', 'render', 'commit'],
  a05: ['trigger', 'render'],
  a06: ['render', 'commit'],
  a07: ['trigger', 'render', 'commit'],
  a08: ['trigger', 'render'],
  a09: ['commit'],
  a10: ['render', 'commit'],
  a11: ['render', 'effects'],
  a12: ['render', 'commit', 'effects'],
  o01: ['render'],
  o02: ['render'],
  o03: ['trigger', 'render'],
  o04: ['render'],
  o05: ['trigger', 'render'],
  o06: ['render', 'commit'],
  r11: ['render', 'commit'],
};

// Concept id -> the steps the concept is about (usability-spec section 5.1).
export const CONCEPT_CYCLE: Record<string, CycleStepId[]> = {
  'pure-render': ['render'],
  snapshot: ['trigger', 'render'],
  identity: ['render', 'commit'],
  'effects-sync': ['effects'],
};
