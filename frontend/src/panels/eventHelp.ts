// Plain-words help for Timeline lines (docs/architecture/engine-spec.md
// section 9). The table below is typed against the bus event union, so adding a
// new `TraceEvent` kind fails the type check until its plain sentence is here.
import type { ResourceType, TraceEvent } from '../lab/bus';

export const EVENT_KIND_HELP: Record<TraceEvent['kind'], string> = {
  render: "The component's function ran to build its part of the page.",
  commit:
    'React wrote a finished render to the page: a mount is the first time, an update is a later change.',
  'effect-run':
    'An effect ran after the page was drawn: for the first time, after its dependencies changed, or after every render when it has no dependency array.',
  cleanup:
    'The function an effect returned ran, before the effect runs again or the component goes away.',
  unmount: 'React removed the component from the page.',
  'set-state':
    'A state setter asked React to change a hook value; "updater fn" means the new value is calculated from the old one, and the State tab shows the result.',
  dispatch: 'A reducer dispatch sent an action, and the reducer will calculate the next state.',
  'resource-start':
    'A timer, event listener, network request or socket subscription started; the line names its type and label.',
  'resource-stop':
    'The timer, event listener, network request or socket subscription named by its matching start line stopped.',
};

// Display order and short labels for the help list. Every kind has a row.
export const EVENT_KIND_ORDER: readonly TraceEvent['kind'][] = [
  'render',
  'commit',
  'effect-run',
  'cleanup',
  'unmount',
  'set-state',
  'dispatch',
  'resource-start',
  'resource-stop',
];

export const EVENT_KIND_LABELS: Record<TraceEvent['kind'], string> = {
  render: 'render',
  commit: 'commit (mount / update)',
  'effect-run': 'effect run (first run / deps changed / no deps array)',
  cleanup: 'cleanup',
  unmount: 'unmount',
  'set-state': 'setState (from -> to)',
  dispatch: 'dispatch',
  'resource-start': 'start (timer / listener / request / socket)',
  'resource-stop': 'stop (timer / listener / request / socket)',
};

// The StrictMode extra call is a flag on any event, not a kind of its own.
export const DEV_RERUN_HELP =
  "This line is React's extra development-only call; it does not happen in production.";

const RESOURCE_WORDS: Record<ResourceType, string> = {
  interval: 'repeating timer',
  timeout: 'one-off timer',
  listener: 'event listener',
  request: 'network request',
  subscription: 'socket subscription',
};

// The sentence for one line: the kind's sentence, made specific where the event
// carries the detail (commit phase, effect dependencies, updater function,
// resource type).
export function eventHelp(event: TraceEvent): string {
  const layout =
    'layout' in event && event.layout ? 'A layout effect runs before the browser paints. ' : '';
  switch (event.kind) {
    case 'render':
      return EVENT_KIND_HELP.render;
    case 'commit':
      return event.phase === 'mount'
        ? 'React put the component on the page for the first time.'
        : 'React wrote an updated render to the page.';
    case 'effect-run':
      if (event.deps === 'mount') {
        return `${layout}The effect ran for the first time, just after the component appeared.`;
      }
      if (event.deps === 'none') {
        return `${layout}The effect ran after every render because it has no dependency array.`;
      }
      return `${layout}The effect ran again because one of its dependencies changed.`;
    case 'cleanup':
      return `${layout}${EVENT_KIND_HELP.cleanup}`;
    case 'unmount':
      return EVENT_KIND_HELP.unmount;
    case 'set-state':
      return event.to === 'updater fn'
        ? '"updater fn" means the new value is calculated from the old one; the State tab shows the result.'
        : EVENT_KIND_HELP['set-state'];
    case 'dispatch':
      return EVENT_KIND_HELP.dispatch;
    case 'resource-start':
      return `A ${RESOURCE_WORDS[event.type]} started${event.owner ? ` for ${event.owner.comp}` : ''}.`;
    case 'resource-stop':
      return 'The timer, listener, request or socket named by its matching start line stopped.';
  }
}

// The sentence shown for a selected line, plus the dev-only note when it applies.
export function lineHelp(event: TraceEvent): string {
  const help = eventHelp(event);
  return event.devRerun ? `${help} ${DEV_RERUN_HELP}` : help;
}
