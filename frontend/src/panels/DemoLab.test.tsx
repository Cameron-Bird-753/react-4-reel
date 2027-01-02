import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import * as React from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { UI_PREFS_KEY, getUiPrefs, resetUiPrefs, setUiPrefs } from '../app/uiPrefs';
import { labBus } from '../lab/bus';
import { labResources } from '../lab/resources';
import { DEFAULT_NETWORK_DELAY_MS, labSettings } from '../lab/settings';
import { labValues } from '../lab/values';
import { useEffect } from '@lab/react';
import { fakeSocket } from '../lab/services';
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
  // There is no global test setup: this file renders DemoLabs and reads or
  // writes the StrictMode preference, so reset the store and storage here.
  resetUiPrefs();
  window.localStorage.clear();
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

it('StrictMode starts off, and toggling it writes the store and restarts the session', async () => {
  render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');
  const off = screen.getByRole('button', { name: 'StrictMode off' });
  expect(off.getAttribute('aria-pressed')).toBe('false');
  expect(getUiPrefs().strictMode).toBe(false);
  // StrictMode off: one render per mount.
  await waitFor(() =>
    expect(labBus.getEvents().filter((event) => event.kind === 'render')).toHaveLength(1),
  );

  fireEvent.click(off);

  expect(await screen.findByRole('button', { name: 'StrictMode on' })).toBeTruthy();
  expect(getUiPrefs().strictMode).toBe(true);
  expect(JSON.parse(window.localStorage.getItem(UI_PREFS_KEY) ?? 'null')).toEqual({
    strictMode: true,
  });
  // React 19's StrictMode calls the demo twice per render (React's extra call).
  await waitFor(() => {
    const renders = labBus.getEvents().filter((event) => event.kind === 'render');
    expect(renders).toHaveLength(2);
    expect(renders[1].devRerun).toBe(true);
  });
});

it('remembers the StrictMode choice in a new DemoLab', async () => {
  const first = render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');
  fireEvent.click(screen.getByRole('button', { name: 'StrictMode off' }));
  await screen.findByRole('button', { name: 'StrictMode on' });
  expect(getUiPrefs().strictMode).toBe(true);

  first.unmount();
  await waitFor(() => expect(globalThis.setTimeout).toBe(originalSetTimeout));

  render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');
  expect(screen.getByRole('button', { name: 'StrictMode on' }).getAttribute('aria-pressed')).toBe(
    'true',
  );
  await waitFor(() =>
    expect(labBus.getEvents().filter((event) => event.kind === 'render')).toHaveLength(2),
  );
});

it('shows the StrictMode hint only while StrictMode is on', async () => {
  render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');
  expect(screen.queryByText(/StrictMode is on: lines marked/)).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'StrictMode off' }));
  expect(await screen.findByText(/StrictMode is on: lines marked/)).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'StrictMode on' }));
  await waitFor(() => expect(screen.queryByText(/StrictMode is on: lines marked/)).toBeNull());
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

it('shows the listed controls, plus Reset and always StrictMode', async () => {
  render(<DemoLab Demo={Counter} controls={['mount', 'step']} />);
  await screen.findByText('Count: 0');

  expect(screen.getByRole('button', { name: 'Reset' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Unmount' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Step' })).toBeTruthy();
  // StrictMode is shown even though `strict` is not listed (usability-spec
  // section 2).
  expect(screen.getByRole('button', { name: 'StrictMode off' })).toBeTruthy();
  expect(screen.queryByRole('slider')).toBeNull();
  const bar = screen.getByRole('group', { name: 'Demo controls' });
  expect(within(bar).getAllByRole('button')).toHaveLength(4);
});

it('shows Reset and StrictMode when the lesson lists no controls', async () => {
  render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');

  expect(screen.getByRole('button', { name: 'Reset' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'StrictMode off' })).toBeTruthy();
  const bar = screen.getByRole('group', { name: 'Demo controls' });
  expect(within(bar).getAllByRole('button')).toHaveLength(2);
});

it('uses an aria tablist and moves between tabs with the arrow keys', async () => {
  render(<DemoLab Demo={Counter} />);
  await screen.findByText('Count: 0');

  expect(screen.getByRole('tablist')).toBeTruthy();
  expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
    'DOM',
    'Timeline',
    'Render map',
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

it('shows the mount events in React order with StrictMode off by default', async () => {
  render(<DemoLab Demo={StateAndEffect} />);
  await screen.findByText('Count: 0');

  expect(getUiPrefs().strictMode).toBe(false);
  await waitFor(() =>
    expect(timelineLines()).toEqual([
      'render StateAndEffect',
      'commit (mount)',
      'effect run StateAndEffect#1 (first run)',
    ]),
  );
});

it('shows StrictMode extra events with the dev-only suffix', async () => {
  setUiPrefs({ strictMode: true });
  render(<DemoLab Demo={StateAndEffect} />);
  await screen.findByText('Count: 0');

  await waitFor(() =>
    expect(timelineLines()).toContain('render StateAndEffect (dev-only re-run)'),
  );
});

// DemoLab puts StrictMode outside the Profiler, so React 19 runs the dev effect
// cycle (setup -> cleanup -> setup), not only the extra render (engine-spec
// sections 7 and 9). Lesson a11's Bad demo needs the two effect runs.
it('runs one effect when StrictMode is off and the StrictMode effect cycle when on', async () => {
  render(<DemoLab Demo={StateAndEffect} />);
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
    ]),
  );
  expect(labValues.getSnapshot().instances).toHaveLength(1);
  expect(labBus.getEvents().some((event) => event.kind === 'unmount')).toBe(false);

  fireEvent.click(screen.getByRole('button', { name: 'StrictMode off' }));
  expect(await screen.findByRole('button', { name: 'StrictMode on' })).toBeTruthy();

  await waitFor(() =>
    expect(effectEvents()).toEqual([
      { kind: 'effect-run', effect: 1, deps: 'mount', devRerun: undefined },
      { kind: 'cleanup', effect: 1, deps: undefined, devRerun: true },
      { kind: 'effect-run', effect: 1, deps: [], devRerun: true },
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

// Leaks one interval, one listener and one socket per mount and counts what
// still arrives, like the b18 and i09 Bad demos.
const leakCalls = { tick: 0, resize: 0, message: 0 };

function LeakyDemo() {
  useEffect(() => {
    setInterval(() => {
      leakCalls.tick += 1;
    }, 10);
    window.addEventListener('resize', () => {
      leakCalls.resize += 1;
    });
    fakeSocket('general', { intervalMs: 10 }).subscribe(() => {
      leakCalls.message += 1;
    });
  }, []);

  return <p>leaky demo</p>;
}

function OtherDemo() {
  return <p>other demo</p>;
}

function resetLeakCalls() {
  Object.assign(leakCalls, { tick: 0, resize: 0, message: 0 });
}

const waitMs = (ms: number) => act(() => new Promise((resolve) => originalSetTimeout(resolve, ms)));

it('keeps a leak running through Unmount and Mount, and Reset ends it', async () => {
  render(<DemoLab Demo={LeakyDemo} controls={['mount']} />);
  await screen.findByText('leaky demo');

  fireEvent.click(screen.getByRole('button', { name: 'Unmount' }));
  await waitFor(() => expect(labValues.getSnapshot().demoMounted).toBe(false));
  resetLeakCalls();
  await waitMs(60);
  expect(leakCalls.tick).toBeGreaterThan(0);
  expect(leakCalls.message).toBeGreaterThan(0);

  fireEvent.click(screen.getByRole('button', { name: 'Mount' }));
  await screen.findByText('leaky demo');
  resetLeakCalls();
  window.dispatchEvent(new Event('resize'));
  expect(leakCalls.resize).toBe(2);

  const oldRoot = document.querySelector('.demo-root');
  fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
  await waitFor(() => {
    expect(document.querySelector('.demo-root')).not.toBeNull();
    expect(document.querySelector('.demo-root')).not.toBe(oldRoot);
  });
  await screen.findByText('leaky demo');
  await waitMs(0);
  resetLeakCalls();
  window.dispatchEvent(new Event('resize'));
  expect(leakCalls.resize).toBe(1);
});

it('ends the leaks of a variant when another one is selected', async () => {
  const view = render(<DemoLab key="leaky" Demo={LeakyDemo} />);
  await screen.findByText('leaky demo');

  view.rerender(<DemoLab key="other" Demo={OtherDemo} />);
  await screen.findByText('other demo');
  await waitMs(0);
  resetLeakCalls();
  window.dispatchEvent(new Event('resize'));
  await waitMs(60);
  expect(leakCalls).toEqual({ tick: 0, resize: 0, message: 0 });
});
