import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import * as React from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { labBus } from '../lab/bus';
import { labResources } from '../lab/resources';
import { DEFAULT_NETWORK_DELAY_MS, labSettings } from '../lab/settings';
import { labValues } from '../lab/values';
import { CleanClock } from '../lessons/__fixtures__/clock';
import { Counter } from '../lessons/__fixtures__/counter';
import { StateAndEffect } from '../lessons/__fixtures__/trace-order';
import { DemoLab } from './DemoLab';

// Captured before any session patches the globals, so the restore test can
// compare identities.
const originalSetTimeout = globalThis.setTimeout;
const originalAddEventListener = document.addEventListener;

beforeEach(() => {
  labBus.clear();
  labValues.clear();
  labResources.clear();
});

afterEach(async () => {
  cleanup();
  // The teardown is a microtask; wait until it restored the patched globals so
  // one test cannot leak a tracking session into the next.
  await waitFor(() => expect(globalThis.setTimeout).toBe(originalSetTimeout));
  labBus.clear();
  labValues.clear();
  labResources.clear();
  labSettings.set({ networkDelayMs: DEFAULT_NETWORK_DELAY_MS });
  vi.restoreAllMocks();
});

it('renders the demo inside a fresh child div of its own container', async () => {
  render(<DemoLab Demo={Counter} />);

  expect(await screen.findByText('Count: 0')).toBeTruthy();
  const canvas = document.querySelector('.demo-canvas');
  expect(canvas).not.toBeNull();
  const root = canvas?.querySelector('.demo-root');
  expect(root).not.toBeNull();
  expect(root?.textContent).toContain('Count: 0');
});

it('emits a commit from the Profiler above the demo', async () => {
  render(<DemoLab Demo={Counter} />);

  await screen.findByText('Count: 0');
  await waitFor(() =>
    expect(
      labBus.getEvents().some((event) => event.kind === 'commit' && event.phase === 'mount'),
    ).toBe(true),
  );
  expect(labBus.getEvents()[0]).toMatchObject({ kind: 'render', comp: 'Counter', instance: 1 });
});

it('keeps exactly one demo root when the app StrictMode remounts it by key', async () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

  const view = render(
    <React.StrictMode>
      <DemoLab key="first" Demo={Counter} />
    </React.StrictMode>,
  );
  await screen.findByText('Count: 0');

  view.rerender(
    <React.StrictMode>
      <DemoLab key="second" Demo={Counter} />
    </React.StrictMode>,
  );

  // The old root's teardown and the new root's start are queued in order;
  // waiting for the single root settles the queue. The bus check makes sure we
  // are looking at the second session and not a leftover first one.
  await waitFor(() => expect(document.querySelectorAll('.demo-root')).toHaveLength(1));
  await waitFor(() => expect(screen.getAllByText('Count: 0')).toHaveLength(1));
  await waitFor(() =>
    expect(labBus.getEvents().some((event) => event.kind === 'commit')).toBe(true),
  );
  expect(consoleError).not.toHaveBeenCalled();
});

it('restores the timer and listener functions after DemoLab unmounts', async () => {
  const view = render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');

  expect(globalThis.setTimeout).not.toBe(originalSetTimeout);
  expect(document.addEventListener).not.toBe(originalAddEventListener);

  view.unmount();

  await waitFor(() => expect(globalThis.setTimeout).toBe(originalSetTimeout));
  expect(document.addEventListener).toBe(originalAddEventListener);
  expect(labValues.getSnapshot().demoMounted).toBe(false);
});

it('tracks from mount until the root it owns has unmounted', async () => {
  render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');

  expect(labValues.getSnapshot().demoMounted).toBe(true);
  expect(labValues.getSnapshot().instances).toHaveLength(1);

  cleanup();

  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  expect(globalThis.setTimeout).toBe(originalSetTimeout);
});

it('Reset clears the trace and remounts the demo in a fresh root', async () => {
  render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');
  const firstRoot = document.querySelector('.demo-root');
  const firstEvent = labBus.getEvents()[0];

  fireEvent.click(screen.getByRole('button', { name: 'Add one' }));
  expect(await screen.findByText('Count: 1')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Reset' }));

  await waitFor(() => {
    const events = labBus.getEvents();
    expect(events.length).toBeGreaterThan(0);
    expect(events[0]).not.toBe(firstEvent);
  });
  expect(await screen.findByText('Count: 0')).toBeTruthy();
  await waitFor(() => expect(document.querySelectorAll('.demo-root')).toHaveLength(1));
  expect(document.querySelector('.demo-root')).not.toBe(firstRoot);
  expect(labBus.getEvents().some((event) => event.kind === 'commit')).toBe(true);
});

it('Unmount removes the demo but keeps the logs, and Mount starts it again', async () => {
  render(<DemoLab Demo={Counter} controls={['mount']} />);
  await screen.findByText('Count: 0');
  const before = labBus.getEvents();
  expect(before.length).toBeGreaterThan(0);

  fireEvent.click(screen.getByRole('button', { name: 'Unmount' }));

  await waitFor(() => expect(screen.queryByText('Count: 0')).toBeNull());
  expect(screen.getByText(/demo is unmounted/i)).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Mount' })).toBeTruthy();
  expect(labValues.getSnapshot().demoMounted).toBe(false);
  // The old events are still there (same objects, same seq numbers).
  expect(labBus.getEvents()[0]).toBe(before[0]);
  await waitFor(() => expect(labBus.getEvents().some((event) => event.kind === 'unmount')).toBe(true));

  fireEvent.click(screen.getByRole('button', { name: 'Mount' }));

  // Mounting starts a new session: fresh demo, fresh trace, demoMounted true.
  expect(await screen.findByText('Count: 0')).toBeTruthy();
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(true));
  expect(labBus.getEvents()[0]).toMatchObject({ kind: 'render', seq: 1 });
});

it('StrictMode toggles the demo mode and restarts the session', async () => {
  render(<DemoLab Demo={Counter} controls={['strict']} />);
  await screen.findByText('Count: 0');
  const on = screen.getByRole('button', { name: 'StrictMode on' });
  expect(on.getAttribute('aria-pressed')).toBe('true');
  // React 19's StrictMode calls the demo twice per render (React's extra call).
  await waitFor(() =>
    expect(labBus.getEvents().filter((event) => event.kind === 'render')).toHaveLength(2),
  );

  fireEvent.click(on);

  expect(await screen.findByRole('button', { name: 'StrictMode off' })).toBeTruthy();
  await waitFor(() => {
    const renders = labBus.getEvents().filter((event) => event.kind === 'render');
    expect(renders).toHaveLength(1);
    expect(renders[0].devRerun).toBeUndefined();
  });
});

it('the slow network slider sets labSettings.networkDelayMs', async () => {
  render(<DemoLab Demo={Counter} controls={['slowNetwork']} />);
  await screen.findByText('Count: 0');

  const slider = screen.getByRole('slider', { name: /slow network/i });
  fireEvent.change(slider, { target: { value: '1200' } });

  expect(labSettings.get().networkDelayMs).toBe(1200);
  // The store notifies in a microtask, so the label follows.
  expect(await screen.findByText('1200 ms')).toBeTruthy();
});

it('shows only the controls the lesson lists, plus Reset', async () => {
  render(<DemoLab Demo={Counter} controls={['mount', 'step']} />);
  await screen.findByText('Count: 0');

  expect(screen.getByRole('button', { name: 'Reset' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Unmount' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Step' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /StrictMode/ })).toBeNull();
  expect(screen.queryByRole('slider')).toBeNull();
  const bar = screen.getByRole('group', { name: 'Demo controls' });
  expect(within(bar).getAllByRole('button')).toHaveLength(3);
});

it('shows only Reset when the lesson lists no controls', async () => {
  render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');

  expect(screen.getByRole('button', { name: 'Reset' })).toBeTruthy();
  const bar = screen.getByRole('group', { name: 'Demo controls' });
  expect(within(bar).getAllByRole('button')).toHaveLength(1);
});

it('uses an aria tablist and moves between tabs with the arrow keys', async () => {
  render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');

  expect(screen.getByRole('tablist')).toBeTruthy();
  expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
    'DOM',
    'Timeline',
    'State & leaks',
  ]);

  const dom = screen.getByRole('tab', { name: 'DOM' });
  dom.focus();
  fireEvent.keyDown(dom, { key: 'ArrowRight' });

  const timeline = screen.getByRole('tab', { name: 'Timeline' });
  expect(timeline.getAttribute('aria-selected')).toBe('true');
  expect(document.activeElement).toBe(timeline);

  fireEvent.keyDown(timeline, { key: 'ArrowLeft' });
  expect(dom.getAttribute('aria-selected')).toBe('true');

  fireEvent.keyDown(dom, { key: 'End' });
  expect(screen.getByRole('tab', { name: 'State & leaks' }).getAttribute('aria-selected')).toBe(
    'true',
  );
});

it('shows the DOM panel and the State & leaks panel in their tabs', async () => {
  render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');

  fireEvent.click(screen.getByRole('tab', { name: 'DOM' }));
  expect(await screen.findByRole('heading', { name: 'Current DOM' })).toBeTruthy();

  fireEvent.click(screen.getByRole('tab', { name: 'State & leaks' }));
  expect(await screen.findByRole('heading', { name: 'Hook values' })).toBeTruthy();
  expect(screen.getByText('Alive resources')).toBeTruthy();
});


function timelineLines(): string[] {
  return Array.from(
    document.querySelectorAll('.timeline-lines li'),
    (item) => item.textContent ?? '',
  );
}

it('shows the mount events in React order in the Timeline', async () => {
  render(<DemoLab Demo={StateAndEffect} controls={['strict']} />);
  await screen.findByText('Count: 0');

  // Start from a fresh, non-StrictMode session so the lines are the plain
  // order of engine-spec section 7.
  fireEvent.click(screen.getByRole('button', { name: 'StrictMode on' }));
  await screen.findByRole('button', { name: 'StrictMode off' });

  await waitFor(() =>
    expect(timelineLines()).toEqual([
      'render StateAndEffect',
      'commit (mount)',
      'effect run StateAndEffect#1 (first run)',
    ]),
  );
});

it('shows StrictMode extra events with the dev-only suffix', async () => {
  render(<DemoLab Demo={StateAndEffect} />);
  await screen.findByText('Count: 0');

  await waitFor(() =>
    expect(timelineLines()).toContain('render StateAndEffect (dev-only re-run)'),
  );
});

// DemoLab puts StrictMode outside the Profiler, so React 19 runs the dev effect
// cycle (setup -> cleanup -> setup), not only the extra render (engine-spec
// sections 7 and 9). Lesson a11's Bad demo needs the two effect runs.
it('runs the StrictMode effect cycle when StrictMode is on and one run when off', async () => {
  render(<DemoLab Demo={StateAndEffect} controls={['strict']} />);
  await screen.findByText('Count: 0');

  type EffectEvent = {
    kind: 'effect-run' | 'cleanup';
    effect: number;
    deps: 'mount' | 'none' | number[] | undefined;
    devRerun: boolean | undefined;
  };
  const effectEvents = (): EffectEvent[] =>
    labBus.getEvents().flatMap((event): EffectEvent[] => {
      if (event.kind === 'effect-run') {
        return [
          { kind: event.kind, effect: event.effect, deps: event.deps, devRerun: event.devRerun },
        ];
      }
      if (event.kind === 'cleanup') {
        return [
          { kind: event.kind, effect: event.effect, deps: undefined, devRerun: event.devRerun },
        ];
      }
      return [];
    });

  await waitFor(() =>
    expect(effectEvents()).toEqual([
      { kind: 'effect-run', effect: 1, deps: 'mount', devRerun: undefined },
      { kind: 'cleanup', effect: 1, deps: undefined, devRerun: true },
      { kind: 'effect-run', effect: 1, deps: [], devRerun: true },
    ]),
  );
  expect(labValues.getSnapshot().instances).toHaveLength(1);
  expect(labBus.getEvents().some((event) => event.kind === 'unmount')).toBe(false);

  fireEvent.click(screen.getByRole('button', { name: 'StrictMode on' }));
  expect(await screen.findByRole('button', { name: 'StrictMode off' })).toBeTruthy();

  await waitFor(() =>
    expect(effectEvents()).toEqual([
      { kind: 'effect-run', effect: 1, deps: 'mount', devRerun: undefined },
    ]),
  );
});

it('step mode queues new events and Next event reveals one at a time', async () => {
  render(<DemoLab Demo={StateAndEffect} controls={['step']} />);
  await screen.findByText('Count: 0');
  fireEvent.click(screen.getByRole('button', { name: 'Step' }));
  await screen.findByText('0 waiting');

  const list = screen.getByRole('list', { name: 'Timeline events' });
  const shownAtStart = within(list).getAllByRole('listitem').length;
  expect(shownAtStart).toBe(labBus.getEvents().length);

  fireEvent.click(screen.getByRole('button', { name: 'Count: 0' }));

  await waitFor(() => {
    const total = labBus.getEvents().length;
    const shown = within(list).getAllByRole('listitem').length;
    expect(total).toBeGreaterThan(shownAtStart);
    expect(shown).toBe(shownAtStart);
    expect(screen.getByText(/^\d+ waiting$/).textContent).toBe(`${total - shown} waiting`);
  });

  const waitingBefore = Number(
    (screen.getByText(/^\d+ waiting$/).textContent ?? '').replace(' waiting', ''),
  );
  fireEvent.click(screen.getByRole('button', { name: 'Next event' }));

  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(shownAtStart + 1));
  expect(screen.getByText(/^\d+ waiting$/).textContent).toBe(`${waitingBefore - 1} waiting`);

  // Turning step mode off shows every queued event.
  fireEvent.click(screen.getByRole('button', { name: 'Step' }));
  await waitFor(() =>
    expect(within(list).getAllByRole('listitem')).toHaveLength(labBus.getEvents().length),
  );
});

it('Clear empties the Timeline', async () => {
  render(<DemoLab Demo={StateAndEffect} />);
  await screen.findByText('Count: 0');
  await waitFor(() => expect(timelineLines().length).toBeGreaterThan(0));

  fireEvent.click(screen.getByRole('button', { name: 'Clear' }));

  await waitFor(() => expect(timelineLines()).toHaveLength(0));
  expect(await screen.findByText('No events yet.')).toBeTruthy();
});

it('shows Pause timeline without the step control and queues a ticking clock', async () => {
  // Only the timers are faked: the bus and DemoLab start their work in
  // microtasks, which stay real.
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'],
  });
  const view = render(<DemoLab Demo={CleanClock} />);

  try {
    await act(async () => {
      for (let turn = 0; turn < 8; turn += 1) {
        await Promise.resolve();
      }
    });
    expect(screen.getByText('Tick: 0')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Pause timeline' }));
    const pause = screen.getByRole('button', { name: 'Pause timeline' });
    expect(pause.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText('Timeline paused: the demo keeps running')).toBeTruthy();
    expect(screen.getByText('0 waiting')).toBeTruthy();

    const before = labBus.getEvents().length;
    await act(async () => {
      vi.advanceTimersByTime(2000);
    });
    await act(async () => {
      await Promise.resolve();
    });

    const total = labBus.getEvents().length;
    expect(total).toBeGreaterThan(before);
    expect(screen.getByText(`${total - before} waiting`)).toBeTruthy();
    expect(screen.getByText('Tick: 2')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Pause timeline' }));
    expect(screen.getByText('0 waiting')).toBeTruthy();
    const list = screen.getByRole('list', { name: 'Timeline events' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(total);
  } finally {
    // Unmount while the fake timers are still installed so the tracker restores
    // the functions it captured, then put the real timers back for afterEach.
    view.unmount();
    await act(async () => {
      for (let turn = 0; turn < 8; turn += 1) {
        await Promise.resolve();
      }
    });
    vi.useRealTimers();
  }
});

it('keeps pause and the revealed count across a tab switch', async () => {
  render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');

  const pause = screen.getByRole('button', { name: 'Pause timeline' });
  expect(pause.getAttribute('aria-pressed')).toBe('false');
  fireEvent.click(pause);
  expect(await screen.findByText('Timeline paused: the demo keeps running')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Pause timeline' }).getAttribute('aria-pressed')).toBe(
    'true',
  );
  // Paused, the count names both the total and the frozen shown lines.
  expect(screen.getByText(/^\d+ events \(\d+ shown\)$/)).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Add one' }));
  await waitFor(() =>
    expect(screen.getByText(/^\d+ waiting$/).textContent).not.toBe('0 waiting'),
  );
  const waitingBefore = screen.getByText(/^\d+ waiting$/).textContent;

  fireEvent.click(screen.getByRole('button', { name: 'Next event' }));
  await waitFor(() =>
    expect(screen.getByText(/^\d+ waiting$/).textContent).not.toBe(waitingBefore),
  );
  const waitingAfter = screen.getByText(/^\d+ waiting$/).textContent;

  fireEvent.click(screen.getByRole('tab', { name: 'DOM' }));
  expect(await screen.findByRole('heading', { name: 'Current DOM' })).toBeTruthy();
  fireEvent.click(screen.getByRole('tab', { name: 'Timeline' }));
  expect(await screen.findByText('Timeline paused: the demo keeps running')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Pause timeline' }).getAttribute('aria-pressed')).toBe(
    'true',
  );
  expect(screen.getByText(/^\d+ waiting$/).textContent).toBe(waitingAfter);

  // Turning pause off shows every queued line.
  fireEvent.click(screen.getByRole('button', { name: 'Pause timeline' }));
  await waitFor(() => expect(screen.getByText('0 waiting')).toBeTruthy());
  const list = screen.getByRole('list', { name: 'Timeline events' });
  await waitFor(() =>
    expect(within(list).getAllByRole('listitem')).toHaveLength(labBus.getEvents().length),
  );
});

it('Clear empties the pause queue as well as the list', async () => {
  render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');

  fireEvent.click(screen.getByRole('button', { name: 'Pause timeline' }));
  fireEvent.click(screen.getByRole('button', { name: 'Add one' }));
  await waitFor(() =>
    expect(screen.getByText(/^\d+ waiting$/).textContent).not.toBe('0 waiting'),
  );

  fireEvent.click(screen.getByRole('button', { name: 'Clear' }));

  expect(await screen.findByText('No events yet.')).toBeTruthy();
  expect(screen.getByText('0 waiting')).toBeTruthy();
  expect(screen.getByText('Timeline paused: the demo keeps running')).toBeTruthy();
});
