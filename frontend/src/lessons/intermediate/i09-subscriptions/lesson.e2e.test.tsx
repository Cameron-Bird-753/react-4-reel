// End-to-end test for lesson i09 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m14-spec.md section
// i09): the lesson page shows the title, the three variants, the summary box
// and the seven sections; the no-unsubscribe variant shows three copies of the
// same message after two room switches (the section's "E2E wrong result"); and
// a Field Guide search finds the new performance/memory-grows entry. Only the
// timers are faked; the router, the bus and DemoLab work in microtasks.
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '../../../app/App';
import { labBus } from '../../../lab/bus';
import { labResources } from '../../../lab/resources';
import { labValues } from '../../../lab/values';
import { NO_UNSUBSCRIBE_INTERVAL_MS } from './no-unsubscribe.bad';

// Goes through the hash router without jsdom's own asynchronous hashchange.
function goTo(hash: string) {
  act(() => {
    window.history.pushState(null, '', hash);
    window.dispatchEvent(new Event('hashchange'));
  });
}

async function flushMicrotasks(): Promise<void> {
  await act(async () => {
    for (let turn = 0; turn < 12; turn += 1) {
      await Promise.resolve();
    }
  });
}

async function tick(ms: number): Promise<void> {
  await act(async () => {
    vi.advanceTimersByTime(ms);
  });
}

function demoRoot(): HTMLElement {
  return document.querySelector('.demo-root') as HTMLElement;
}

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'],
  });
  window.localStorage.clear();
  window.history.replaceState(null, '', '#/');
  labBus.clear();
  labValues.clear();
  labResources.clear();
});

afterEach(async () => {
  cleanup();
  // A lesson page mounts DemoLab; finish its teardown microtask while the fake
  // timers are still installed so the tracker restores what it captured.
  await flushMicrotasks();
  vi.clearAllTimers();
  vi.useRealTimers();
  labBus.clear();
  labValues.clear();
  labResources.clear();
});

it('shows the title, three variants, the summary box and the seven sections at #/lesson/i09', async () => {
  render(<App />);
  goTo('#/lesson/i09');
  await flushMicrotasks();

  expect(
    screen.getByRole('heading', { level: 1, name: 'Subscriptions' }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(3);
  expect(
    screen.getByRole('radio', { name: 'Good: one socket, cleanup on every switch' }),
  ).toHaveProperty('checked', true);
  expect(
    screen.getByRole('radio', { name: 'Bad: no cleanup: sockets pile up' }),
  ).toBeDefined();
  expect(
    screen.getByRole('radio', { name: 'Bad: subscribing during render' }),
  ).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(
    screen.getByText(/The effect opens the chosen room through fakeSocket/),
  ).toBeDefined();

  for (const section of [
    'Plain',
    'Technical',
    'What breaks & why',
    'How to spot it',
    'React 18 vs 19',
    'Code review',
    'Want to know more?',
  ]) {
    expect(screen.getByRole('heading', { level: 2, name: section })).toBeDefined();
  }

  // spotIt steps are plain strings rendered as text, so an HTML entity would
  // show literally. Check the real text.
  expect(
    screen.getByText(
      'Open the demo tab "State & leaks" and read the Alive resources list under the component.',
    ),
  ).toBeDefined();
  expect(screen.queryByText(/&quot;|&gt;|&apos;/)).toBeNull();

  // The Good demo mounts and shows its one open subscription.
  const root = demoRoot();
  expect(root).not.toBeNull();
  expect(
    within(root).getByRole('heading', {
      name: 'One socket, cleaned up on every switch',
    }),
  ).toBeDefined();
  expect(within(root).getByText('Messages received: 0')).toBeDefined();
});

it('the no-unsubscribe variant shows a message three times after two switches (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/i09');
  await flushMicrotasks();
  expect(
    within(demoRoot()).getByRole('heading', {
      name: 'One socket, cleaned up on every switch',
    }),
  ).toBeDefined();

  const firstRoot = demoRoot();
  fireEvent.click(
    screen.getByRole('radio', { name: 'Bad: no cleanup: sockets pile up' }),
  );
  await flushMicrotasks();

  // A variant switch starts a new DemoLab session; read the new root only.
  const badRoot = demoRoot();
  expect(badRoot).not.toBe(firstRoot);
  expect(
    within(badRoot).getByRole('heading', { name: 'Three rooms, three sockets' }),
  ).toBeDefined();

  // StrictMode runs the mount effect setup, cleanup and setup once, which would
  // add a second subscription; turn it off so the count matches the section.
  fireEvent.click(screen.getByRole('button', { name: 'StrictMode on' }));
  await flushMicrotasks();

  const root = demoRoot();
  expect(within(root).getByRole('heading', { name: 'Three rooms, three sockets' })).toBeDefined();
  expect(within(root).getByText('Subscriptions started: 1')).toBeDefined();

  fireEvent.change(within(root).getByLabelText('Room'), {
    target: { value: 'the gatehouse' },
  });
  fireEvent.change(within(root).getByLabelText('Room'), {
    target: { value: 'the kitchens' },
  });
  await flushMicrotasks();
  expect(within(root).getByText('Subscriptions started: 3')).toBeDefined();

  // One tick reaches every open socket: the same message arrives three times.
  await tick(NO_UNSUBSCRIBE_INTERVAL_MS);
  expect(within(root).getByText('Messages received: 3')).toBeDefined();
  expect(
    within(root).getByRole('list', { name: 'Leaked messages' }).querySelectorAll('li'),
  ).toHaveLength(3);
});

it('finds the performance/memory-grows entry from a Field Guide search', async () => {
  render(<App />);
  goTo('#/field-guide');
  await flushMicrotasks();

  fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
    target: { value: 'Memory grows' },
  });

  const link = screen.getByRole('link', { name: 'Memory grows over time' });
  expect(link.getAttribute('href')).toBe('#/field-guide/memory-grows');

  goTo('#/field-guide/memory-grows');
  await flushMicrotasks();
  expect(screen.getByRole('link', { name: 'i09: Subscriptions' })).toBeDefined();
});
