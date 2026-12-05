// End-to-end test for lesson i12 through the app shell
// (docs/architecture/lesson-spec.md section 1 and lessons-m14-spec.md section
// i12): the lesson page shows the title, the two variants, the summary box, the
// seven sections and the six Bug hunt answers; with the Bad six-seeded-bugs
// variant, one room switch leaves two sockets, so the next tick delivers the
// message twice (the section's "E2E wrong result"); and the Field Guide links
// the capstone from an existing entry. Only the timers are faked; the router,
// the bus and DemoLab work in microtasks.
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '../../../app/App';
import { labBus } from '../../../lab/bus';
import { labResources } from '../../../lab/resources';
import { labValues } from '../../../lab/values';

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
  const root = document.querySelector<HTMLElement>('.demo-root');
  if (root === null) {
    throw new Error('the demo root is missing');
  }
  return root;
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
  // A lesson or entry page mounts DemoLab; finish its teardown microtask while
  // the fake timers are still installed so the tracker restores what it
  // captured.
  await flushMicrotasks();
  vi.clearAllTimers();
  vi.useRealTimers();
  labBus.clear();
  labValues.clear();
  labResources.clear();
});

it('shows the title, two variants, the summary box, the seven sections and the Bug hunt at #/lesson/i12', async () => {
  render(<App />);
  goTo('#/lesson/i12');
  await flushMicrotasks();

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Debug kit 3 and intermediate capstone',
    }),
  ).toBeDefined();
  expect(
    within(screen.getByRole('group', { name: 'Variant' })).getAllByRole('radio'),
  ).toHaveLength(2);
  expect(screen.getByRole('radio', { name: 'Good: one room, one socket' })).toHaveProperty(
    'checked',
    true,
  );
  expect(screen.getByRole('radio', { name: 'Bad: six seeded bugs' })).toBeDefined();

  expect(
    screen.getByRole('heading', { level: 3, name: 'What you are looking at' }),
  ).toBeDefined();
  expect(screen.getByText(/Team Chat with every rule in place/)).toBeDefined();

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

  // The Bug hunt list hides the six answers.
  expect(screen.getByText('1. The room list re-renders while typing (i07)')).toBeDefined();
  expect(screen.getByText('6. Hiding the draft box stops the composer (i08)')).toBeDefined();

  // The Good demo has mounted and shows its room select, people and feed.
  const root = demoRoot();
  expect(
    within(root).getByRole('heading', { name: 'Team Chat: one room, one socket' }),
  ).toBeDefined();
  expect(within(root).getByLabelText('Room')).toBeDefined();
  expect(within(root).getByText('People online: 2')).toBeDefined();
  expect(within(root).getByText('Messages received: 0')).toBeDefined();
});

it('the Bad variant shows a message twice after a room switch (E2E wrong result)', async () => {
  render(<App />);
  goTo('#/lesson/i12');
  await flushMicrotasks();
  expect(
    within(demoRoot()).getByRole('heading', {
      name: 'Team Chat: one room, one socket',
    }),
  ).toBeDefined();

  const firstRoot = demoRoot();
  fireEvent.click(screen.getByRole('radio', { name: 'Bad: six seeded bugs' }));
  await flushMicrotasks();

  // A variant switch starts a new DemoLab session; read the new root only.
  const badRoot = demoRoot();
  expect(badRoot).not.toBe(firstRoot);
  expect(
    within(badRoot).getByRole('heading', { name: 'Team Chat with six seeded bugs' }),
  ).toBeDefined();

  // StrictMode runs the mount effect setup, cleanup and setup once, which would
  // add a subscription on mount; turn it off so one switch starts one more.
  fireEvent.click(screen.getByRole('button', { name: 'StrictMode on' }));
  await flushMicrotasks();

  const root = demoRoot();
  expect(within(root).getByText('Subscriptions started: 1')).toBeDefined();

  fireEvent.change(within(root).getByLabelText('Room'), {
    target: { value: 'the gatehouse' },
  });
  await flushMicrotasks();
  expect(within(root).getByText('Subscriptions started: 2')).toBeDefined();

  // One tick reaches both open sockets: the same message arrives twice.
  await tick(1000);
  expect(within(root).getByText('Messages received: 2')).toBeDefined();
  expect(
    within(root)
      .getByRole('list', { name: 'Leaked messages' })
      .querySelectorAll('li'),
  ).toHaveLength(2);
});

it('links i12 from an existing Field Guide entry', async () => {
  render(<App />);
  goTo('#/field-guide');
  await flushMicrotasks();

  const search = screen.getByRole('searchbox', { name: 'Search' });
  fireEvent.change(search, {
    target: { value: 'Everything re-renders when I type' },
  });
  const link = screen.getByRole('link', { name: 'Everything re-renders when I type' });
  expect(link.getAttribute('href')).toBe(
    '#/field-guide/everything-rerenders-when-typing',
  );

  goTo('#/field-guide/everything-rerenders-when-typing');
  await flushMicrotasks();
  expect(
    screen.getByRole('link', { name: 'i12: Debug kit 3 and intermediate capstone' }),
  ).toBeDefined();
});
