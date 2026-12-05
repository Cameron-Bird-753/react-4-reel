import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { labBus } from '../lab/bus';
import { MAX_LINES, TimelinePanel } from './TimelinePanel';

function emitRender(comp = 'Clock', instance = 1) {
  labBus.emit({ kind: 'render', comp, instance });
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
  render(
    <TimelinePanel
      paused={false}
      revealed={0}
      onTogglePause={() => {}}
      onNext={() => {}}
      onClear={() => labBus.clear()}
    />,
  );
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

  render(
    <TimelinePanel
      paused={false}
      revealed={0}
      onTogglePause={() => {}}
      onNext={() => {}}
      onClear={() => labBus.clear()}
    />,
  );

  const list = screen.getByRole('list', { name: 'Timeline events' });
  const items = within(list).getAllByRole('listitem');
  expect(items).toHaveLength(MAX_LINES);
  expect(items[0].textContent).toBe('setState Clock hook 1 (6 -> 7)');
  expect(screen.getByText('5 older lines hidden')).toBeTruthy();
});
