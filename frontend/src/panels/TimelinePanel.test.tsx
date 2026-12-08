import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import type { TraceEvent } from '../lab/bus';
import { labBus } from '../lab/bus';
import { MAX_LINES, TimelinePanel } from './TimelinePanel';

function emitRender(comp = 'Clock', instance = 1) {
  labBus.emit({ kind: 'render', comp, instance });
}

function panel(paused = false, revealed = 0) {
  return (
    <TimelinePanel
      paused={paused}
      revealed={revealed}
      onTogglePause={() => {}}
      onNext={() => {}}
      onClear={() => labBus.clear()}
    />
  );
}

function renderPanel(overrides: { paused?: boolean; revealed?: number } = {}) {
  return render(panel(overrides.paused, overrides.revealed));
}

function markedStep(): HTMLElement | null {
  const row = screen.getByRole('group', {
    name: 'Where this line sits in the update cycle',
  });
  return row.querySelector('a[aria-current="step"]');
}

// jsdom has no layout, so scrollHeight/clientHeight are 0 and scrollTop has no
// effect. These tests simulate a scroll box with data properties on the list.
function mockScrollBox(list: HTMLElement, scrollHeight: number, clientHeight = 200) {
  const box = { scrollTop: 0, scrollHeight, clientHeight };
  Object.defineProperty(list, 'scrollHeight', {
    configurable: true,
    get: () => box.scrollHeight,
  });
  Object.defineProperty(list, 'clientHeight', {
    configurable: true,
    get: () => box.clientHeight,
  });
  Object.defineProperty(list, 'scrollTop', {
    configurable: true,
    get: () => box.scrollTop,
    set: (value: number) => {
      box.scrollTop = value;
    },
  });
  return box;
}

beforeEach(() => {
  labBus.clear();
});

afterEach(() => {
  cleanup();
  labBus.clear();
});

it('follows the newest line by default and jumps back after a scroll-up', async () => {
  emitRender();
  renderPanel();
  const list = screen.getByRole('list', { name: 'Timeline events' });
  const box = mockScrollBox(list, 1000);

  await act(async () => {
    emitRender();
  });
  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(2));
  // Following is on by default, so the list is scrolled to its bottom.
  await waitFor(() => expect(box.scrollTop).toBe(1000));
  expect(screen.queryByRole('button', { name: 'Jump to newest' })).toBeNull();
  expect(screen.getByText('2 events')).toBeTruthy();

  // Scrolling away from the bottom keeps the view where the reader left it.
  box.scrollTop = 200;
  fireEvent.scroll(list);
  expect(await screen.findByRole('button', { name: 'Jump to newest' })).toBeTruthy();

  await act(async () => {
    emitRender();
  });
  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(3));
  expect(box.scrollTop).toBe(200);

  // Jump to newest follows again.
  fireEvent.click(screen.getByRole('button', { name: 'Jump to newest' }));
  await waitFor(() => expect(box.scrollTop).toBe(1000));
  expect(screen.queryByRole('button', { name: 'Jump to newest' })).toBeNull();
});

it('keeps at most the last 300 lines and says how many older lines it hides', async () => {
  for (let value = 1; value <= MAX_LINES + 5; value += 1) {
    labBus.emit({
      kind: 'set-state',
      hook: 1,
      from: value,
      to: value + 1,
      comp: 'Clock',
      instance: 1,
    });
  }

  renderPanel();

  const list = screen.getByRole('list', { name: 'Timeline events' });
  const items = within(list).getAllByRole('listitem');
  expect(items).toHaveLength(MAX_LINES);
  expect(items[0].textContent).toBe('setState Clock hook 1 (6 -> 7)');
  expect(screen.getByText('5 older lines hidden')).toBeTruthy();

  // "Line N" counts the visible list, not the event's seq (this line is seq 6).
  fireEvent.click(screen.getByRole('button', { name: 'setState Clock hook 1 (6 -> 7)' }));
  expect(screen.getByText(/^Line 1: setState Clock hook 1 \(6 -> 7\) - means:/)).toBeTruthy();
});

it('lists plain-words help for every event kind', () => {
  emitRender();
  renderPanel();

  fireEvent.click(screen.getByText('What do these lines mean?'));

  const listed = Array.from(
    document.querySelectorAll('dt[data-event-kind]'),
    (term) => term.getAttribute('data-event-kind'),
  );
  // The table in eventHelp is a Record over TraceEvent['kind'], so a new bus
  // kind fails tsc until it gets a plain sentence; this checks the display too.
  const expectedKinds: TraceEvent['kind'][] = [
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
  expect(listed).toEqual(expectedKinds);
  expect(screen.getByText('dev-only re-run')).toBeTruthy();
  expect(screen.getByText(/extra development-only call/)).toBeTruthy();
});

it('shows the plain-words help for a selected line', () => {
  labBus.emit({ kind: 'set-state', hook: 1, from: 1, to: 2, comp: 'Clock', instance: 1 });
  renderPanel();

  const line = screen.getByRole('button', { name: 'setState Clock hook 1 (1 -> 2)' });
  expect(line.getAttribute('aria-pressed')).toBe('false');

  fireEvent.click(line);

  expect(line.getAttribute('aria-pressed')).toBe('true');
  expect(
    screen.getByText(
      /^Line 1: setState Clock hook 1 \(1 -> 2\) - means: A state setter asked React to change/,
    ),
  ).toBeTruthy();
});

it('moves the marked step with the line Next event reveals while paused', () => {
  labBus.emit({ kind: 'set-state', hook: 1, from: 0, to: 1, comp: 'Clock', instance: 1 });
  labBus.emit({ kind: 'render', comp: 'Clock', instance: 1 });
  const { rerender } = renderPanel({ paused: true, revealed: 1 });

  expect(markedStep()?.textContent).toBe('Trigger (now) (opens the guide)');

  // DemoLab's "Next event" raises the revealed count by one.
  rerender(panel(true, 2));
  expect(markedStep()?.textContent).toBe('Render (now) (opens the guide)');
});

it("marks the selected line's step and names it in the help", () => {
  labBus.emit({ kind: 'set-state', hook: 1, from: 1, to: 2, comp: 'Clock', instance: 1 });
  labBus.emit({ kind: 'render', comp: 'Clock', instance: 1 });
  renderPanel();

  // With no selection, the strip follows the newest shown line.
  expect(markedStep()?.textContent).toBe('Render (now) (opens the guide)');

  fireEvent.click(screen.getByRole('button', { name: 'setState Clock hook 1 (1 -> 2)' }));

  expect(markedStep()?.textContent).toBe('Trigger (now) (opens the guide)');
  expect(
    screen.getByText(
      (text) =>
        text.startsWith('Line 1: setState Clock hook 1 (1 -> 2) - means:') &&
        text.endsWith('Step: Trigger.'),
    ),
  ).toBeTruthy();
});

it('adds no step to the help for a line outside the cycle', () => {
  labBus.emit({ kind: 'render', comp: 'Clock', instance: 1 });
  labBus.emit({
    kind: 'resource-start',
    id: 1,
    type: 'timeout',
    label: 'setTimeout 1000 ms',
    owner: { comp: 'Clock', instance: 1 },
  });
  renderPanel();

  fireEvent.click(
    screen.getByRole('button', { name: 'start timeout "setTimeout 1000 ms" by Clock' }),
  );

  const help = screen.getByText(
    (text) => text.startsWith('Line 2:') && text.includes('- means:'),
  );
  expect(help.textContent).not.toContain('Step:');
});
